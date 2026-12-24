import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SITE_LOCALE } from '../i18n/locale';

/**
 * Relleno y borde de cada figura de una miniatura, con las variables del tema. Las `-solid` no
 * existen en el tema «Simple»: sin su respaldo, la figura quedaba en negro.
 */
const PAINTS = {
  card: { fill: 'var(--mimi-card)', stroke: 'var(--mimi-border)' },
  field: { fill: 'var(--mimi-card)', stroke: 'var(--mimi-input)' },
  focus: { fill: 'var(--mimi-card)', stroke: 'var(--mimi-primary)' },
  muted: { fill: 'var(--mimi-muted)', stroke: 'none' },
  soft: { fill: 'color-mix(in srgb, var(--mimi-primary) 16%, transparent)', stroke: 'none' },
  primary: { fill: 'var(--mimi-primary-solid, var(--mimi-primary))', stroke: 'none' },
  track: { fill: 'color-mix(in srgb, var(--mimi-foreground) 16%, transparent)', stroke: 'none' },
  strong: { fill: 'color-mix(in srgb, var(--mimi-foreground) 65%, transparent)', stroke: 'none' },
  success: { fill: 'var(--mimi-success)', stroke: 'none' },
  warning: { fill: 'var(--mimi-warning)', stroke: 'none' },
  danger: { fill: 'var(--mimi-destructive)', stroke: 'none' },
  info: { fill: 'var(--mimi-info)', stroke: 'none' },
  /** Los tres de texto. */
  text: { fill: 'var(--mimi-foreground)', stroke: 'none' },
  hint: { fill: 'var(--mimi-muted-foreground)', stroke: 'none' },
  on: {
    fill: 'var(--mimi-primary-solid-foreground, var(--mimi-primary-foreground))',
    stroke: 'none',
  },
} as const;

export type Paint = keyof typeof PAINTS;

/** Un rectángulo (un círculo es un rectángulo con la mitad del lado de radio). */
export interface Box {
  paint: Paint;
  x: number;
  y: number;
  w: number;
  h: number;
  r: number;
}

/** Un texto corto, con su línea base en `y`. `text` va por idioma si no es el mismo. */
export interface Label {
  paint: Paint;
  x: number;
  y: number;
  text: string | { es: string; en: string };
  size: number;
  middle: boolean;
}

export type Shape = Box | Label;

/** Una miniatura (`catalog-thumbs.ts`): un dibujo sencillo, decorativo. */
export interface Thumb {
  /** Ancho y alto del dibujo. */
  size: readonly [number, number];
  shapes: readonly Shape[];
}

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
  imports: [RouterLink],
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
                [attr.viewBox]="'0 0 ' + item.thumb.size[0] + ' ' + item.thumb.size[1]"
                focusable="false"
              >
                @for (shape of item.thumb.shapes; track $index) {
                  @if (isLabel(shape)) {
                    <text
                      [attr.x]="shape.x"
                      [attr.y]="shape.y"
                      [attr.font-size]="shape.size"
                      [attr.text-anchor]="shape.middle ? 'middle' : null"
                      font-weight="600"
                      [style.fill]="paints[shape.paint].fill"
                    >
                      {{ sample(shape) }}
                    </text>
                  } @else {
                    <rect
                      [attr.x]="shape.x"
                      [attr.y]="shape.y"
                      [attr.width]="shape.w"
                      [attr.height]="shape.h"
                      [attr.rx]="shape.r"
                      [style.fill]="paints[shape.paint].fill"
                      [style.stroke]="paints[shape.paint].stroke"
                    />
                  }
                }
              </svg>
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

  protected readonly paints = PAINTS;
  private readonly locale = inject(SITE_LOCALE);

  protected isLabel(shape: Shape): shape is Label {
    return 'text' in shape;
  }

  protected sample({ text }: Label): string {
    return typeof text === 'string' ? text : text[this.locale];
  }
}
