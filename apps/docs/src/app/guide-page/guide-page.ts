import { ChangeDetectionStrategy, Component, effect, input, isDevMode } from '@angular/core';
import { CodeBlock } from '../code/code-block';
import { ScrollRegion } from '../core/scroll-region';
import { DocText } from '../doc-page/doc-text';
import { validateGuidePage } from './guide-page.rules';
import type { GuidePage } from './guide-page.types';

/**
 * Una guía de «Primeros pasos» (`guide-page.types.ts`): pinta la configuración `GuidePage` con
 * los encabezados, los `id` y los estilos de las demás páginas. En desarrollo, avisa en la
 * consola de lo que no cumple (`validateGuidePage`).
 */
@Component({
  selector: 'app-guide-page',
  imports: [CodeBlock, DocText, ScrollRegion],
  template: `
    @let p = page();
    <article class="flex flex-col gap-5" data-slot="guide-page">
      <h1 class="text-[2.375rem] leading-[1.15] font-extrabold tracking-[-0.03em]">{{ p.name }}</h1>
      <p data-slot="lead" class="text-lg text-pretty text-muted-foreground">
        <app-doc-text [text]="p.lead" />
      </p>
      @for (section of p.sections; track section.id) {
        <h2 [id]="section.id" [class]="h2">{{ section.title }}</h2>
        @for (block of section.blocks; track $index) {
          @switch (block.kind) {
            @case ('text') {
              <p class="text-pretty"><app-doc-text [text]="block.text" /></p>
            }
            @case ('note') {
              <p
                data-slot="note"
                class="rounded-card border bg-muted/50 px-4 py-3 text-sm text-pretty"
              >
                <app-doc-text [text]="block.text" />
              </p>
            }
            @case ('list') {
              @if (block.ordered) {
                <ol class="flex list-decimal flex-col gap-1.5 ps-5 text-pretty">
                  @for (item of block.items; track $index) {
                    <li><app-doc-text [text]="item" /></li>
                  }
                </ol>
              } @else {
                <ul class="flex list-disc flex-col gap-1.5 ps-5 text-pretty">
                  @for (item of block.items; track $index) {
                    <li><app-doc-text [text]="item" /></li>
                  }
                </ul>
              }
            }
            @case ('code') {
              <app-code-block
                [code]="block.code"
                [lang]="block.lang"
                [label]="block.label ?? 'Código'"
              />
            }
            @case ('subtitle') {
              <h3 [id]="block.id" [class]="h3">{{ block.title }}</h3>
            }
            @case ('table') {
              <div
                class="overflow-x-auto rounded-card border focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                appScrollRegion
                role="region"
                [attr.aria-label]="block.table.label"
              >
                <table class="w-full text-start text-sm">
                  <thead class="bg-muted text-[0.78125rem] text-muted-foreground">
                    <tr>
                      @for (column of block.table.columns; track $index) {
                        <th scope="col" class="px-3 py-2 text-start font-semibold">{{ column }}</th>
                      }
                    </tr>
                  </thead>
                  <tbody>
                    @for (row of block.table.rows; track $index) {
                      <tr class="border-t align-top">
                        @for (cell of row; track $index) {
                          @if ($first) {
                            <th scope="row" class="px-3 py-2 text-start font-medium">
                              <app-doc-text [text]="cell" />
                            </th>
                          } @else {
                            <td class="px-3 py-2"><app-doc-text [text]="cell" /></td>
                          }
                        }
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            }
          }
        }
      }
    </article>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GuidePageView {
  readonly page = input.required<GuidePage>();

  protected readonly h2 = 'mt-7 border-b pb-2.5 text-2xl font-bold tracking-[-0.02em]';
  protected readonly h3 = 'mt-2 text-lg font-semibold tracking-[-0.01em]';

  constructor() {
    if (isDevMode()) {
      effect(() => {
        const page = this.page();
        for (const error of validateGuidePage(page))
          console.warn(`[Mimi docs] ${page.name}: ${error}`);
      });
    }
  }
}
