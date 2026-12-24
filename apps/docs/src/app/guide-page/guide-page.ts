import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  input,
  isDevMode,
} from '@angular/core';
import { MimiBadge } from '@/components/ui/badge';
import { injectSiteText } from '../i18n/site-text';
import { guideMarkdown } from '../page-v2/markdown';
import { PageHead } from '../page-v2/page-head';
import { PagePager } from '../page-v2/page-pager';
import { GuideBlocks } from './guide-blocks';
import { validateGuidePage } from './guide-page.rules';
import type { GuidePage } from './guide-page.types';

/**
 * Una guía (`guide-page.types.ts`): pinta la configuración `GuidePage` con la plantilla de guía
 * (1.0-20; diseño, «Plantilla de guía»): la cabecera con la etiqueta del grupo, «Copiar como
 * Markdown» y las flechas, los pasos numerados y anterior/siguiente. En desarrollo, avisa en la
 * consola de lo que no cumple (`validateGuidePage`).
 */
@Component({
  selector: 'app-guide-page',
  imports: [GuideBlocks, MimiBadge, PageHead, PagePager],
  template: `
    @let p = page();
    <article class="flex flex-col gap-14" data-slot="guide-page">
      <app-page-head
        [group]="p.group ?? ''"
        [title]="p.name"
        [lead]="p.lead"
        [markdown]="markdown()"
      />
      @if (p.intro?.length) {
        <app-guide-blocks [blocks]="p.intro!" />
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
              ><span class="sr-only">{{ text.step(section.step) }}: </span>
            }
            {{ section.title }}
            @if (section.count; as count) {
              <span
                data-slot="count"
                class="ms-1 inline-grid h-5 min-w-5 place-items-center rounded-full border bg-muted px-1.5 align-[2px] text-[0.75rem] font-medium tracking-normal text-muted-foreground tabular-nums"
                >{{ count }}</span
              >
            }
            @if (section.status; as status) {
              <span
                mimiBadge
                variant="soft"
                class="ms-1.5 align-[3px] tracking-normal"
                [tone]="status === 'available' ? 'success' : 'secondary'"
                >{{ text.nav[status] }}</span
              >
            }
          </h2>
          <app-guide-blocks [blocks]="section.blocks" />
        </section>
      }
      <app-page-pager />
    </article>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GuidePageView {
  readonly page = input.required<GuidePage>();

  protected readonly text = injectSiteText();
  protected readonly markdown = computed(() => guideMarkdown(this.page(), this.text));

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
