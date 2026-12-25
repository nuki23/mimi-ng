import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ThumbDrawing, type Thumb } from './thumb';

/** Una tarjeta de la lista de componentes o de la de Blocks. */
export interface CatalogItem {
  /** El id de la pieza (`date-picker`, `login-01`). */
  id: string;
  title: string;
  /** Una frase: para qué sirve. */
  text: string;
  path: string;
  thumb: Thumb;
}

/**
 * Las tarjetas de las listas de componentes y de Blocks (bloque `catalog` de una guía; diseño del
 * 24/12/2026, `Componentes.dc.html` y `Blocks.dc.html`): la miniatura, el nombre y una frase. Son
 * tarjetas del sitio: sin la luz de los componentes. En los Blocks, además, el id en mono.
 */
@Component({
  selector: 'app-catalog-grid',
  imports: [RouterLink, ThumbDrawing],
  template: `
    <ul
      data-slot="catalog"
      class="grid gap-2.5 sm:gap-4"
      [class]="
        wide()
          ? 'sm:grid-cols-[repeat(auto-fill,minmax(280px,1fr))]'
          : 'sm:grid-cols-[repeat(auto-fill,minmax(210px,1fr))]'
      "
    >
      @for (item of items(); track item.id) {
        <li class="flex">
          <a
            [routerLink]="item.path"
            class="flex w-full flex-col overflow-hidden rounded-card border bg-card mimi-transition hover:border-input focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
          >
            <span aria-hidden="true" class="block border-b bg-muted">
              <svg
                class="mx-auto block"
                [class]="wide() ? 'w-full' : 'h-32 max-sm:h-26'"
                [appThumb]="item.thumb"
              ></svg>
            </span>
            <span class="flex flex-col gap-1 px-4 py-3">
              <span class="flex items-baseline justify-between gap-2">
                <span class="text-[0.9375rem] font-semibold">{{ item.title }}</span>
                @if (wide()) {
                  <span class="font-mono text-[0.75rem] text-muted-foreground">{{ item.id }}</span>
                }
              </span>
              <span class="text-[0.8125rem] leading-normal text-pretty text-muted-foreground">{{
                item.text
              }}</span>
            </span>
          </a>
        </li>
      }
    </ul>
  `,
  host: { class: 'block' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CatalogGrid {
  readonly items = input.required<readonly CatalogItem[]>();
  /** La lista de Blocks: tarjetas más anchas y el id junto al nombre. */
  readonly wide = input(false);
}
