import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MimiTabsImports } from '@/components/ui/tabs';
import { GuideLive } from './guide-live';
import { CodeBlock } from '../code/code-block';
import { ScrollRegion } from '../core/scroll-region';
import { CatalogGrid } from '../doc-page/catalog-grid';
import { DocText } from '../doc-page/doc-text';
import { SITE_LOCALE } from '../i18n/locale';
import { injectSiteText } from '../i18n/site-text';
import { injectUiText } from '../i18n/ui-text';
import type { GuideBlock } from './guide-page.types';

type DetailsBlock = Extract<GuideBlock, { kind: 'details' }>;

/** Lo que se pinta: un bloque, o varios «Más detalles» seguidos en un mismo marco. */
type Item = { kind: 'block'; block: GuideBlock } | { kind: 'details'; items: DetailsBlock[] };

/** Agrupa los «Más detalles» seguidos (diseño: un marco con separadores). */
export function groupDetails(blocks: readonly GuideBlock[]): Item[] {
  const items: Item[] = [];
  for (const block of blocks) {
    const last = items.at(-1);
    if (block.kind === 'details') {
      if (last?.kind === 'details') last.items.push(block);
      else items.push({ kind: 'details', items: [block] });
    } else {
      items.push({ kind: 'block', block });
    }
  }
  return items;
}

/**
 * Los bloques de una guía (`guide-page.types.ts`), con el aspecto de la plantilla nueva (1.0-20):
 * texto de apoyo en gris, notas en fondo muted, tablas planas, «Más detalles» y tarjetas. Se usa
 * a sí mismo dentro de «Más detalles».
 */
@Component({
  selector: 'app-guide-blocks',
  imports: [CatalogGrid, CodeBlock, DocText, GuideLive, MimiTabsImports, RouterLink, ScrollRegion],
  template: `
    @for (item of items(); track $index) {
      @if (item.kind === 'details') {
        <div class="overflow-hidden rounded-card border" data-slot="details-group">
          @for (details of item.items; track $index; let first = $first) {
            <details class="group" [class.border-t]="!first">
              <summary
                class="flex min-h-12 cursor-pointer list-none items-center gap-2 px-4 text-[0.875rem] font-medium mimi-transition group-open:text-[color:var(--mimi-primary-text,var(--mimi-selected-fg,inherit))] hover:bg-[color:var(--mimi-highlight-bg,var(--mimi-muted))] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden"
              >
                {{ details.summary }}
                <svg
                  class="ms-auto size-4 shrink-0 text-muted-foreground transition-[rotate] group-open:rotate-180 motion-reduce:transition-none"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  aria-hidden="true"
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </summary>
              <div class="flex flex-col gap-3 px-4 pb-4">
                <app-guide-blocks [blocks]="details.blocks" />
              </div>
            </details>
          }
        </div>
      } @else {
        @let block = item.block;
        @switch (block.kind) {
          @case ('text') {
            <p [class]="paragraph"><app-doc-text [text]="block.text" /></p>
          }
          @case ('note') {
            <p
              data-slot="note"
              class="rounded-card bg-muted px-4.5 py-4 text-[0.875rem] leading-relaxed text-pretty text-muted-foreground"
            >
              <app-doc-text [text]="block.text" />
            </p>
          }
          @case ('list') {
            @if (block.ordered) {
              <ol [class]="'flex list-decimal flex-col gap-1.5 ps-5 ' + paragraph">
                @for (entry of block.items; track $index) {
                  <li><app-doc-text [text]="entry" /></li>
                }
              </ol>
            } @else {
              <ul [class]="'flex list-disc flex-col gap-1.5 ps-5 ' + paragraph">
                @for (entry of block.items; track $index) {
                  <li><app-doc-text [text]="entry" /></li>
                }
              </ul>
            }
          }
          @case ('code') {
            <app-code-block
              [code]="block.code"
              [lang]="block.lang"
              [prompt]="block.lang === 'bash' && isCommand(block.code) ? '$' : null"
              [label]="block.label ?? ui.code"
            />
          }
          @case ('subtitle') {
            <h3 [id]="block.id" class="mt-2 text-[0.9375rem] font-semibold">
              {{ block.title }}
            </h3>
          }
          @case ('table') {
            <div
              class="overflow-x-auto rounded-card border focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              appScrollRegion
              role="region"
              [attr.aria-label]="block.table.label"
            >
              <table class="w-full text-start text-[0.8125rem]">
                <thead class="bg-muted text-[0.75rem] text-muted-foreground">
                  <tr>
                    @for (column of block.table.columns; track $index) {
                      <th scope="col" class="px-4 py-2.5 text-start font-medium">
                        {{ column }}
                      </th>
                    }
                  </tr>
                </thead>
                <tbody>
                  @for (row of block.table.rows; track $index) {
                    <tr class="border-t align-top">
                      @for (cell of row; track $index) {
                        @if ($first) {
                          <!-- El código de la primera columna, sin caja; una opción, en violeta. -->
                          <th
                            scope="row"
                            class="px-4 py-2.5 text-start leading-normal font-medium [&_code]:bg-transparent [&_code]:p-0 [&_code]:text-[0.75rem]"
                            [class]="
                              cell.startsWith('\`--') ? 'whitespace-nowrap text-brand-text' : ''
                            "
                          >
                            <app-doc-text [text]="cell" />
                          </th>
                        } @else {
                          <td class="px-4 py-2.5 leading-normal"><app-doc-text [text]="cell" /></td>
                        }
                      }
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          }
          @case ('cards') {
            <ul class="grid grid-cols-1 gap-3 sm:grid-cols-2" data-slot="cards">
              @for (card of block.cards; track card.title) {
                <li class="flex">
                  @if (card.path) {
                    <a
                      [routerLink]="card.path"
                      class="flex w-full flex-col gap-1 rounded-card border bg-card px-4.5 py-4 mimi-transition hover:border-input focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                    >
                      <span class="text-[0.9375rem] font-semibold">{{ card.title }}</span>
                      <span class="text-[0.8125rem] leading-normal text-muted-foreground">
                        <app-doc-text [text]="card.text" />
                      </span>
                    </a>
                  } @else {
                    <div class="flex w-full flex-col gap-1 rounded-card border bg-card px-4.5 py-4">
                      <span class="text-[0.9375rem] font-semibold">{{ card.title }}</span>
                      <span class="text-[0.8125rem] leading-normal text-muted-foreground">
                        <app-doc-text [text]="card.text" />
                      </span>
                    </div>
                  }
                </li>
              }
            </ul>
          }
          @case ('steps') {
            <ol class="flex flex-col gap-4" data-slot="steps">
              @for (step of block.steps; track step.title; let i = $index) {
                <li class="flex gap-3">
                  <span
                    aria-hidden="true"
                    class="inline-grid size-6 shrink-0 place-items-center rounded-full bg-muted font-mono text-[0.75rem]"
                    >{{ i + 1 }}</span
                  >
                  <div class="flex flex-col gap-0.5">
                    <span class="text-[0.9375rem] font-semibold">{{ step.title }}</span>
                    <span class="text-[0.875rem] leading-relaxed text-muted-foreground">
                      <app-doc-text [text]="step.text" />
                    </span>
                  </div>
                </li>
              }
            </ol>
          }
          @case ('links') {
            <ul class="flex flex-wrap gap-2" data-slot="links" [attr.aria-label]="block.label">
              @for (link of block.links; track link.label) {
                <li>
                  @if (link.path) {
                    <a
                      [routerLink]="link.path"
                      class="mimi-shape inline-flex h-[var(--mimi-button-h,2rem)] items-center rounded-[var(--mimi-field-radius,var(--mimi-radius))] border border-input bg-[color:var(--mimi-soft-bg,transparent)] px-3.5 text-[0.8125rem] font-medium mimi-transition hover:bg-[color:var(--mimi-highlight-bg,var(--mimi-muted))] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                      >{{ link.label }}</a
                    >
                  } @else {
                    <span
                      class="mimi-shape inline-flex h-[var(--mimi-button-h,2rem)] items-center rounded-[var(--mimi-field-radius,var(--mimi-radius))] border border-dashed px-3.5 text-[0.8125rem] text-muted-foreground"
                      >{{ link.label }}</span
                    >
                  }
                </li>
              }
            </ul>
          }
          @case ('catalog') {
            <app-catalog-grid [items]="block.items" [wide]="block.wide" />
          }
          @case ('live') {
            <div data-slot="live" class="contents">
              <ng-container [appGuideLive]="block.component" />
            </div>
          }
          @case ('example') {
            <div data-slot="guide-example" class="overflow-hidden rounded-card border bg-card">
              <!-- Las demos están en español (su código no separa los textos): en /en lo declaran. -->
              <div
                data-slot="guide-example-preview"
                class="flex justify-center bg-card px-6 py-9 [:where(&>*,&>*>*)]:max-w-full"
                [attr.lang]="demoLang"
              >
                <ng-container [appGuideLive]="block.component" />
              </div>
              <div class="border-t">
                <mimi-tabs
                  preserveContent
                  variant="pill"
                  [aria-label]="site.forms.kind"
                  class="m-2.5 w-[calc(100%-1.25rem)] max-w-md"
                  panelClass="border-t p-0 focus-visible:-outline-offset-2"
                  style="gap: 0"
                >
                  @for (tab of block.tabs; track tab.name) {
                    <mimi-tab [value]="tab.name" [label]="tab.name">
                      <app-code-block
                        [code]="tab.code"
                        lang="angular-ts"
                        [bordered]="false"
                        [label]="site.forms.code"
                      />
                    </mimi-tab>
                  }
                </mimi-tabs>
              </div>
            </div>
          }
        }
      }
    }
  `,
  host: { class: 'contents' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GuideBlocks {
  readonly blocks = input.required<readonly GuideBlock[]>();

  protected readonly ui = injectUiText();
  protected readonly site = injectSiteText();
  protected readonly demoLang = inject(SITE_LOCALE) === 'es' ? null : 'es';
  protected readonly items = computed(() => groupDetails(this.blocks()));
  protected readonly paragraph =
    'text-[0.90625rem] leading-[1.7] text-pretty text-muted-foreground';

  /** Un comando de una línea (lleva `$` delante); un registro de varias líneas, no. */
  protected isCommand(code: string): boolean {
    return !code.trim().includes('\n') && !code.startsWith('ERR_');
  }
}
