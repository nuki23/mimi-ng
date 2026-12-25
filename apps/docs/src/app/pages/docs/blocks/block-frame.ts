import {
  ChangeDetectionStrategy,
  Component,
  type ElementRef,
  computed,
  effect,
  inject,
  input,
  linkedSignal,
  signal,
  viewChild,
} from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { MimiToggleGroupImports } from '@/components/ui/toggle-group';
import { ThemeService } from '../../../core/theme.service';
import { injectSiteText } from '../../../i18n/site-text';

export interface BlockState {
  id: string;
  label: string;
}

/** Ancho del marco móvil (el del diseño de los Blocks, `F6 Blocks`). */
export const MOBILE_WIDTH = 375;

/**
 * Vista previa de un Block (B.1-g): un `iframe` con la ruta `/preview/blocks/<nombre>`, para que
 * el Block responda al ancho del marco (`md:`, `lg:`) y no al de la ventana. Ancho escritorio o
 * móvil, el estado (`?state=`) y claro u oscuro: por defecto el del sitio; se aplica en el
 * `<html>` del documento del iframe (es del mismo origen).
 */
@Component({
  selector: 'app-block-frame',
  imports: [MimiToggleGroupImports],
  // Una sola tarjeta (diseño del 24/12/2026, `BlockLogin.dc.html`): los controles arriba y el
  // Block debajo, en su marco. En el teléfono, sin margen: el Block usa todo el ancho.
  template: `
    <div class="flex flex-wrap items-center gap-3 border-b px-3 py-2.5" data-slot="frame-toolbar">
      <mimi-toggle-group [aria-label]="t.width" [(value)]="width">
        <button mimiToggleGroupItem="desktop">{{ t.desktop }}</button>
        <button mimiToggleGroupItem="mobile">{{ t.mobile }} ({{ mobileWidth }} px)</button>
      </mimi-toggle-group>
      <mimi-toggle-group [aria-label]="t.mode" [(value)]="mode">
        <button mimiToggleGroupItem="light">{{ t.light }}</button>
        <button mimiToggleGroupItem="dark">{{ t.dark }}</button>
      </mimi-toggle-group>
      @if (states().length > 0) {
        <!-- Con su ancho propio (w-max) y, si no cabe, con scroll horizontal: en 360 px, un
             estado largo se salía de su botón (revisor de la puerta de la 0.8.0, H1). -->
        <div data-slot="states" class="max-w-full overflow-x-auto">
          <mimi-toggle-group [aria-label]="t.state" class="w-max" [(value)]="state">
            <button mimiToggleGroupItem="">{{ t.normal }}</button>
            @for (option of states(); track option.id) {
              <button [mimiToggleGroupItem]="option.id">{{ option.label }}</button>
            }
          </mimi-toggle-group>
        </div>
      }
      <a
        class="ms-auto rounded-[var(--mimi-radius)] px-1 text-[0.8125rem] font-medium text-brand-text underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
        [href]="path()"
        target="_blank"
        rel="noopener"
        >{{ t.open }}</a
      >
    </div>
    <div class="bg-muted sm:p-4" [attr.data-width]="width()">
      <div
        class="mx-auto max-w-full overflow-hidden sm:rounded-[var(--mimi-radius)] sm:border"
        [class.w-fit]="width() === 'mobile'"
      >
        <iframe
          #frame
          class="mx-auto block h-[760px] max-w-full border-0 bg-background"
          [class.w-full]="width() !== 'mobile'"
          [style.width.px]="width() === 'mobile' ? mobileWidth : null"
          [src]="src()"
          [title]="t.preview(name())"
          (load)="applyMode()"
        ></iframe>
      </div>
    </div>
  `,
  host: { class: 'block overflow-hidden rounded-card border bg-card' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BlockFrame {
  private readonly sanitizer = inject(DomSanitizer);
  private readonly theme = inject(ThemeService);
  protected readonly t = injectSiteText().blockFrame;

  /** Nombre del Block en el registro, p. ej. `login-01`. */
  readonly name = input.required<string>();
  /** Estados que se pueden elegir (entradas del Block en `BLOCK_PREVIEWS`). */
  readonly states = input<readonly BlockState[]>([]);

  protected readonly mobileWidth = MOBILE_WIDTH;
  protected readonly width = signal<string | null>('desktop');
  protected readonly state = signal<string | null>('');
  /** Sigue al sitio hasta que se elige otro en el marco. */
  protected readonly mode = linkedSignal<string | null>(() =>
    this.theme.isDark() ? 'dark' : 'light',
  );

  private readonly frame = viewChild<ElementRef<HTMLIFrameElement>>('frame');

  protected readonly path = computed(() => {
    const state = this.state();
    return `/preview/blocks/${this.name()}${state ? `?state=${encodeURIComponent(state)}` : ''}`;
  });
  // Ruta propia del sitio, del mismo origen: no viene del usuario.
  protected readonly src = computed(() =>
    this.sanitizer.bypassSecurityTrustResourceUrl(this.path()),
  );

  constructor() {
    effect(() => this.applyMode());
  }

  /** La clase `.dark` va en el `<html>` del iframe, no en el del sitio. */
  protected applyMode(): void {
    const dark = this.mode() === 'dark';
    const html = this.frame()?.nativeElement.contentDocument?.documentElement;
    html?.classList.toggle('dark', dark);
  }
}
