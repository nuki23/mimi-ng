import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  input,
  isDevMode,
} from '@angular/core';
import { DocText } from '../doc-page/doc-text';
import { guideMarkdown } from '../page-v2/markdown';
import { PageHead } from '../page-v2/page-head';
import { PagePager } from '../page-v2/page-pager';
import { GuideBlocks } from './guide-blocks';
import { validateGuidePage } from './guide-page.rules';
import type { GuidePage } from './guide-page.types';

/**
 * Una guía (`guide-page.types.ts`): pinta la configuración `GuidePage` con los encabezados, los
 * `id` y los estilos de las demás páginas. Con `layout: 'v2'`, la plantilla nueva (1.0-20;
 * diseño, «Plantilla de guía»): la cabecera con la etiqueta del grupo, «Copiar como Markdown» y
 * las flechas, los pasos numerados y anterior/siguiente. En desarrollo, avisa en la consola de lo
 * que no cumple (`validateGuidePage`).
 */
@Component({
  selector: 'app-guide-page',
  imports: [DocText, GuideBlocks, PageHead, PagePager],
  template: `
    @let p = page();
    @if (p.layout === 'v2') {
      <article class="flex flex-col gap-14" data-slot="guide-page" data-layout="v2">
        <app-page-head
          [group]="p.group ?? ''"
          [title]="p.name"
          [lead]="p.lead"
          [markdown]="markdown()"
        />
        @if (p.intro?.length) {
          <app-guide-blocks [blocks]="p.intro!" [v2]="true" />
        }
        @for (section of p.sections; track section.id) {
          <section class="flex scroll-mt-18 flex-col gap-3.5" [attr.aria-labelledby]="section.id">
            <h2
              [id]="section.id"
              [attr.data-toc]="section.title"
              class="text-[1.25rem] font-semibold tracking-[-0.015em]"
            >
              @if (section.step) {
                <span
                  aria-hidden="true"
                  class="me-2.5 inline-grid size-6 place-items-center rounded-full bg-muted align-[2px] font-mono text-[0.75rem] font-normal"
                  >{{ section.step }}</span
                ><span class="sr-only">Paso {{ section.step }}: </span>
              }
              {{ section.title }}
            </h2>
            <app-guide-blocks [blocks]="section.blocks" [v2]="true" />
          </section>
        }
        <app-page-pager />
      </article>
    } @else {
      <article class="flex flex-col gap-5" data-slot="guide-page">
        <h1 class="text-[2.375rem] leading-[1.15] font-extrabold tracking-[-0.03em]">
          {{ p.name }}
        </h1>
        <p data-slot="lead" class="text-lg text-pretty text-muted-foreground">
          <app-doc-text [text]="p.lead" />
        </p>
        @for (section of p.sections; track section.id) {
          <h2 [id]="section.id" [class]="h2">{{ section.title }}</h2>
          <app-guide-blocks [blocks]="section.blocks" />
        }
      </article>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GuidePageView {
  readonly page = input.required<GuidePage>();

  protected readonly h2 = 'mt-7 border-b pb-2.5 text-2xl font-bold tracking-[-0.02em]';
  protected readonly markdown = computed(() => guideMarkdown(this.page()));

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
