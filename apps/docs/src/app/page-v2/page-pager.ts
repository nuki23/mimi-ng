import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { injectSiteText } from '../i18n/site-text';
import { docsNavNeighbors } from '../layout/docs-nav';

/** Anterior y siguiente al final de una página nueva (1.0-20), en el orden del menú. */
@Component({
  selector: 'app-page-pager',
  imports: [RouterLink],
  template: `
    @let n = neighbors();
    <nav
      [attr.aria-label]="text.pager"
      data-slot="page-pager"
      class="mt-2 grid grid-cols-2 gap-3 border-t pt-6"
    >
      @if (n.prev; as prev) {
        <a [routerLink]="prev.path" [class]="link">
          <span class="text-[0.75rem] text-muted-foreground">← {{ text.previous }}</span>
          <span class="text-[0.875rem] font-semibold">{{ prev.title }}</span>
        </a>
      } @else {
        <span></span>
      }
      @if (n.next; as next) {
        <a [routerLink]="next.path" [class]="link + ' text-end'">
          <span class="text-[0.75rem] text-muted-foreground">{{ text.next }} →</span>
          <span class="text-[0.875rem] font-semibold">{{ next.title }}</span>
        </a>
      }
    </nav>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PagePager {
  protected readonly text = injectSiteText();
  protected readonly link =
    'flex min-w-0 flex-col gap-0.5 rounded-md p-1 mimi-transition hover:text-brand-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring';
  private readonly url = inject(Router).url;
  protected readonly neighbors = computed(() => docsNavNeighbors(this.url));
}
