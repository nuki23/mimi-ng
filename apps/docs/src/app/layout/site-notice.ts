import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  ElementRef,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import { MimiButton } from '@/components/ui/button';
import { NEXT_VERSION } from '../next-version';
import { SITE } from '../site';
import { SiteIconButton } from './icon-button';
import { injectShellText } from './shell-text';

/** Clave de localStorage: las dos versiones del aviso que se cerró. */
export const NOTICE_STORAGE_KEY = 'mimi-docs-notice';

/**
 * El aviso de versión (0.13.0, decidido por el usuario el 28/12/2026): una línea arriba de la
 * cabecera, en todas las páginas, mientras el sitio va por delante de npm. Se va con la página al
 * desplazarla; la cabecera se queda. Al cerrarlo se recuerda para esas dos versiones: si cambia
 * una, vuelve a salir. Sin próxima versión no pinta nada.
 *
 * Va en `main` y sale con la cabecera, para no mover la página después. El botón es el de Mimi, en
 * diferido como los demás de la cabecera (M.25); mientras carga, uno igual que también cierra.
 */
@Component({
  selector: 'app-site-notice',
  imports: [MimiButton, SiteIconButton],
  template: `
    @if (visible()) {
      <aside
        data-slot="site-notice"
        [attr.aria-label]="t.notice"
        class="border-b bg-muted text-foreground"
      >
        <div class="mx-auto flex max-w-[1320px] items-center pl-3.5 sm:gap-2 sm:px-6 lg:min-h-10">
          <!-- En el teléfono, dos líneas con margen: letras algo más juntas, y el texto entra 8 px
               en el aire del botón (44 px con una X de 16). En Linux, Poppins sale más ancha. -->
          <p
            class="min-w-0 flex-1 py-1 text-xs leading-normal max-sm:-mr-2 max-sm:tracking-tight lg:text-[0.8125rem]"
          >
            {{ t.noticeText(next(), published()) }}
          </p>
          @defer (on idle) {
            <button
              mimiBtn
              type="button"
              variant="ghost"
              size="icon"
              class="size-11 lg:size-8 [&_svg]:size-4"
              [attr.aria-label]="t.closeNotice"
              (click)="close()"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </svg>
            </button>
          } @placeholder {
            <button
              type="button"
              appIconBtn
              class="max-lg:size-11 lg:size-8 [&_svg]:size-4!"
              [attr.aria-label]="t.closeNotice"
              (click)="close()"
            >
              <!-- Lucide x (ISC), en línea para que @lucide/angular no entre en el bundle inicial -->
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </svg>
            </button>
          }
        </div>
      </aside>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SiteNotice {
  readonly next = input(NEXT_VERSION);
  readonly published = input<string>(SITE.version);

  protected readonly t = injectShellText();
  private readonly window = inject(DOCUMENT).defaultView;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  private readonly versions = computed(() => `${this.published()} → ${this.next()}`);
  private readonly closed = signal(this.readStored());
  protected readonly visible = computed(() => !!this.next() && this.closed() !== this.versions());

  protected close(): void {
    this.closed.set(this.versions());
    try {
      this.window?.localStorage.setItem(NOTICE_STORAGE_KEY, this.versions());
    } catch {
      // Sin acceso a localStorage: queda cerrado hasta recargar.
    }
    // El botón desaparece: el foco pasa a lo que sigue, el primer enlace de la cabecera.
    this.host.nextElementSibling?.querySelector('a')?.focus({ preventScroll: true });
  }

  private readStored(): string | null {
    try {
      return this.window?.localStorage.getItem(NOTICE_STORAGE_KEY) ?? null;
    } catch {
      return null;
    }
  }
}
