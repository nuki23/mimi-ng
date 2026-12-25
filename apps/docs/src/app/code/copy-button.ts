import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  input,
  signal,
} from '@angular/core';
import { MimiButton } from '@/components/ui/button';
import { injectUiText } from '../i18n/ui-text';

/** Tiempo que se muestra el estado «Copiado». */
export const COPIED_DURATION = 2000;

/**
 * Botón para copiar texto. Al copiar muestra un check durante 2 segundos y anuncia «Copiado»
 * a los lectores de pantalla (aria-live). Dos variantes del diseño: solo ícono (32px) o
 * ícono + texto (CodePreview).
 */
@Component({
  selector: 'app-copy-button',
  imports: [MimiButton],
  template: `
    <button
      type="button"
      mimiBtn
      [variant]="withLabel() ? 'outline' : 'ghost'"
      [size]="withLabel() ? 'sm' : 'icon'"
      [class]="
        withLabel()
          ? 'mimi-shape h-[30px] rounded-[var(--mimi-field-radius,var(--mimi-radius))] bg-[color:var(--mimi-soft-bg,transparent)] px-2.5 font-medium shadow-none [&_svg]:size-3.5'
          : 'mimi-shape size-8 rounded-[var(--mimi-field-radius,8px)] bg-[color:var(--mimi-soft-bg,transparent)] text-muted-foreground'
      "
      [attr.aria-label]="withLabel() ? null : label()"
      [attr.aria-describedby]="describedBy()"
      (click)="copy()"
    >
      <!-- Lucide «check» y «copy» (ISC), en línea: este botón está en la portada y en casi todas
           las páginas, y @lucide/angular pesa 312 kB en un solo archivo (1.0-16). -->
      <svg
        viewBox="0 0 24 24"
        [attr.width]="withLabel() ? 14 : 16"
        [attr.height]="withLabel() ? 14 : 16"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
        [attr.data-icon]="copied() ? 'check' : 'copy'"
      >
        @if (copied()) {
          <path d="M20 6 9 17l-5-5" />
        } @else {
          <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
          <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
        }
      </svg>
      @if (withLabel()) {
        {{ copied() ? ui.copied : ui.copy }}
      }
    </button>
    <span class="sr-only" aria-live="polite">{{ copied() ? ui.copied : '' }}</span>
  `,
  host: { class: 'inline-flex' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CopyButton {
  /** Texto que se copia. */
  readonly text = input.required<string>();
  /** Muestra «Copiar»/«Copiado» junto al ícono. */
  readonly withLabel = input(false);
  protected readonly ui = injectUiText();
  /** aria-label de la variante solo ícono (por defecto, «Copiar» en el idioma de la página). */
  readonly label = input(this.ui.copy);

  protected readonly copied = signal(false);
  /**
   * id del encabezado de su sección (el h2 o h3 con id anterior en la página): los botones
   * se llaman igual («Copiar código») y la descripción dice de qué sección es cada uno.
   */
  protected readonly describedBy = signal<string | null>(null);

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly window = inject(DOCUMENT).defaultView;

  constructor() {
    afterNextRender(() => {
      const before = Array.from(
        this.host.ownerDocument.querySelectorAll<HTMLElement>('h2[id], h3[id]'),
      ).filter((h) => h.compareDocumentPosition(this.host) & Node.DOCUMENT_POSITION_FOLLOWING);
      this.describedBy.set(before.at(-1)?.id ?? null);
    });
  }
  private timer: ReturnType<typeof setTimeout> | undefined;
  private readonly clearTimer = inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));

  protected async copy(): Promise<void> {
    const clipboard = this.window?.navigator.clipboard;
    if (!clipboard) return;
    try {
      await clipboard.writeText(this.text());
    } catch {
      // Sin permiso o sin portapapeles (http, iframe): no se muestra el estado de copiado.
      return;
    }
    this.copied.set(true);
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.copied.set(false), COPIED_DURATION);
  }
}
