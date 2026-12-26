import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  DestroyRef,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { MimiButton } from '@/components/ui/button';
import { DocText } from '../doc-page/doc-text';
import { SITE_LOCALE, localizedPath } from '../i18n/locale';
import { injectSiteText } from '../i18n/site-text';
import { docsNavNeighbors } from '../layout/docs-nav';
import { SectionMenu } from './section-menu';

/**
 * Cabecera de una página nueva (1.0-20; diseño, «Plantilla de componente» y «de guía»): la
 * etiqueta del grupo (en las guías), el h1, «Copiar como Markdown» y las flechas redondas a la
 * página anterior y la siguiente del menú; debajo, la descripción.
 */
@Component({
  selector: 'app-page-head',
  imports: [DocText, MimiButton, RouterLink, SectionMenu],
  template: `
    <div class="flex flex-col gap-2.5" data-slot="page-head">
      <!-- Por debajo de lg: «Componentes · Button», la lista de la sección (ButtonMovil). -->
      <app-section-menu [path]="path" class="mb-1.5" />
      @if (group()) {
        <span class="text-[0.8125rem] font-medium text-muted-foreground">{{ group() }}</span>
      }
      <div class="flex flex-wrap items-center justify-between gap-3">
        <h1
          class="min-w-0 text-[1.75rem] leading-[1.15] font-semibold tracking-[-0.025em] wrap-anywhere sm:text-[2rem]"
        >
          {{ title() }}
          @if (id()) {
            <!-- El id de un Block junto al nombre (diseño, BlockLogin; D-4, 08/12/2026). -->
            <span
              data-slot="page-id"
              class="ml-2 align-baseline font-mono text-sm font-normal tracking-normal text-muted-foreground"
              >{{ id() }}</span
            >
          }
        </h1>
        <div class="flex max-w-full flex-wrap items-center gap-1.5">
          <button
            type="button"
            mimiBtn
            variant="soft"
            tone="secondary"
            size="sm"
            data-slot="copy-markdown"
            class="h-auto min-h-[var(--mimi-button-h,2rem)] max-w-full shrink border-transparent bg-muted whitespace-normal shadow-none"
            (click)="copy()"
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
              <rect x="9" y="9" width="11" height="11" rx="2" />
              <path d="M5 15V5a2 2 0 0 1 2-2h10" />
            </svg>
            {{ copied() ? text.copiedMarkdown : text.copyMarkdown }}
          </button>
          @if (neighbors().prev; as prev) {
            <a
              mimiBtn
              variant="soft"
              tone="secondary"
              size="icon"
              [routerLink]="prev.path"
              [attr.aria-label]="text.previousLabel(prev.title)"
              [title]="prev.title"
              [class]="arrow"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                aria-hidden="true"
              >
                <path d="M19 12H5m6 6-6-6 6-6" />
              </svg>
            </a>
          }
          @if (neighbors().next; as next) {
            <a
              mimiBtn
              variant="soft"
              tone="secondary"
              size="icon"
              [routerLink]="next.path"
              [attr.aria-label]="text.nextLabel(next.title)"
              [title]="next.title"
              [class]="arrow"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                aria-hidden="true"
              >
                <path d="M5 12h14m-6-6 6 6-6 6" />
              </svg>
            </a>
          }
        </div>
      </div>
      <p
        data-slot="lead"
        class="text-[0.9375rem] leading-relaxed text-pretty text-muted-foreground"
      >
        <app-doc-text [text]="lead()" />
      </p>
      <span role="status" class="sr-only">{{ status() }}</span>
    </div>
  `,
  host: { class: 'contents' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PageHead {
  /** La etiqueta de grupo de las guías («Empezar»). */
  readonly group = input<string>('');
  readonly title = input.required<string>();
  /** El id que va junto al título, en mono (el de un Block: `login-01`). */
  readonly id = input<string>('');
  /** La descripción, con la marca de `<app-doc-text>`. */
  readonly lead = input.required<string>();
  /** Lo que copia «Copiar como Markdown». */
  readonly markdown = input.required<string>();

  protected readonly text = injectSiteText();
  protected readonly arrow =
    'rounded-full border-transparent bg-muted shadow-none size-[var(--mimi-button-h,2rem)]';

  private readonly document = inject(DOCUMENT);
  private readonly window = this.document.defaultView;
  private readonly url = inject(Router).url;
  protected readonly path = this.url.split(/[?#]/)[0];
  protected readonly neighbors = computed(() => docsNavNeighbors(this.url));

  constructor() {
    // El .md de la página (1.0-18; lo genera el build): `alternate` para quien busque otra versión
    // y `describedby` para los agentes. Se quitan al salir; la página siguiente pone los suyos.
    const locale = inject(SITE_LOCALE);
    const links = (['alternate', 'describedby'] as const).map((rel) => {
      const link = this.document.createElement('link');
      link.rel = rel;
      link.type = 'text/markdown';
      link.href = `${localizedPath(this.path, locale)}.md`;
      return this.document.head.appendChild(link);
    });
    inject(DestroyRef).onDestroy(() => links.forEach((link) => link.remove()));
  }

  protected readonly copied = signal(false);
  protected readonly status = signal('');

  protected async copy(): Promise<void> {
    try {
      await this.window?.navigator.clipboard.writeText(this.markdown());
      this.copied.set(true);
      this.status.set(this.text.copiedMarkdownStatus);
      this.window?.setTimeout(() => this.copied.set(false), 2000);
    } catch {
      this.status.set(this.text.copyFailed);
    }
  }
}
