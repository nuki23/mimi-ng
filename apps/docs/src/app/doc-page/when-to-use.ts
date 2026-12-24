import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { SITE_LOCALE } from '../i18n/locale';
import { injectSiteText } from '../i18n/site-text';
import { DOCS_NAV } from '../layout/docs-nav';
import { DocText } from './doc-text';
import { type PieceGuide, type WhenNotToUse, pieceName, piecesOf } from './piece-guide';

const PIECES = piecesOf(DOCS_NAV);

/**
 * «Una opción entre pocas» + `['radio-group', 'toggle-group']` → «Una opción entre pocas:
 * [Radio Group](…) o [Toggle Group](…).», con la conjunción del idioma.
 */
export function whenNotSentence({ when, use }: WhenNotToUse, locale: string): string {
  const links = use.map((id) => {
    const item = PIECES.get(id);
    return item ? `[${pieceName(item)}](${item.path})` : id;
  });
  return `${when}: ${new Intl.ListFormat(locale, { type: 'disjunction' }).format(links)}.`;
}

/**
 * «Cuándo usarlo» y «Cuándo no», justo debajo de la descripción de un componente (diseño «Estilo
 * Mimi», Button). Salen de los campos del manifiesto (`piece-guide.ts`); cada «cuándo no» enlaza a
 * la pieza que sí conviene. Sus títulos no llevan `id`: no entran en «En esta página», que empieza
 * en «Uso», como en el diseño.
 */
@Component({
  selector: 'app-when-to-use',
  imports: [DocText],
  template: `
    <div
      role="group"
      data-slot="when-to-use"
      class="grid grid-cols-[repeat(auto-fit,minmax(min(16.25rem,100%),1fr))] gap-2.5"
      [attr.aria-label]="t.when.use"
    >
      @for (column of columns(); track column.kind) {
        <div
          [attr.data-kind]="column.kind"
          class="rounded-card border border-[color:var(--mimi-rim,var(--mimi-border))] bg-card px-4.5 py-3.5 shadow-[shadow:var(--mimi-top-light,0_0_transparent)]"
        >
          <h2
            class="mb-2 flex items-center gap-1.5 text-[0.8125rem] font-semibold"
            [class.text-success-soft-foreground]="column.kind === 'use'"
            [class.text-muted-foreground]="column.kind === 'not'"
          >
            <!-- Lucide «check» y «x» (ISC). -->
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2.4"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
              class="size-3.5 shrink-0"
            >
              @if (column.kind === 'use') {
                <path d="M20 6 9 17l-5-5" />
              } @else {
                <path d="M18 6 6 18M6 6l12 12" />
              }
            </svg>
            {{ column.title }}
          </h2>
          <ul
            class="flex list-disc flex-col gap-1 ps-4.5 text-[0.84375rem] leading-[1.55] text-pretty [&_a]:text-brand-text [&_a]:underline-offset-2"
          >
            @for (item of column.items; track $index) {
              <li><app-doc-text [text]="item" /></li>
            }
          </ul>
        </div>
      }
    </div>
  `,
  host: { class: 'block' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WhenToUse {
  readonly guide = input.required<Pick<PieceGuide, 'whenToUse' | 'whenNotToUse'>>();

  protected readonly t = injectSiteText();
  private readonly locale = inject(SITE_LOCALE);
  protected readonly columns = computed(() => [
    {
      kind: 'use',
      title: this.t.when.use,
      items: this.guide().whenToUse.map((item) => `${item}.`),
    },
    {
      kind: 'not',
      title: this.t.when.not,
      items: this.guide().whenNotToUse.map((item) => whenNotSentence(item, this.locale)),
    },
  ]);
}
