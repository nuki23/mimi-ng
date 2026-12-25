import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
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

/** Una miniatura (`component-thumbs.ts`, `block-thumbs.ts`): un dibujo sencillo, decorativo. */
export interface Thumb {
  /** Ancho y alto del dibujo. */
  size: readonly [number, number];
  shapes: readonly Shape[];
}

export const box = (paint: Paint, x: number, y: number, w: number, h: number, r = 4): Box => ({
  paint,
  x,
  y,
  w,
  h,
  r,
});
export const dot = (paint: Paint, x: number, y: number, d: number) => box(paint, x, y, d, d, d / 2);
export const label = (
  paint: Paint,
  x: number,
  y: number,
  text: Label['text'],
  size = 12,
  middle = false,
): Label => ({ paint, x, y, text, size, middle });
export const times = <T>(n: number, make: (i: number) => T): T[] =>
  Array.from({ length: n }, (_, i) => make(i));

/**
 * El dibujo de una miniatura, en un `<svg>`: lo usan las listas de componentes y de Blocks y la
 * portada. El tamaño lo pone quien la usa.
 */
@Component({
  selector: 'svg[appThumb]',
  template: `
    @for (shape of thumb().shapes; track $index) {
      @if (isLabel(shape)) {
        <svg:text
          [attr.x]="shape.x"
          [attr.y]="shape.y"
          [attr.font-size]="shape.size"
          [attr.text-anchor]="shape.middle ? 'middle' : null"
          font-weight="600"
          [style.fill]="paints[shape.paint].fill"
        >
          {{ sample(shape) }}
        </svg:text>
      } @else {
        <svg:rect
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
  `,
  host: {
    '[attr.viewBox]': "'0 0 ' + thumb().size[0] + ' ' + thumb().size[1]",
    'aria-hidden': 'true',
    focusable: 'false',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ThumbDrawing {
  readonly thumb = input.required<Thumb>({ alias: 'appThumb' });

  protected readonly paints = PAINTS;
  private readonly locale = inject(SITE_LOCALE);

  protected isLabel(shape: Shape): shape is Label {
    return 'text' in shape;
  }

  protected sample({ text }: Label): string {
    return typeof text === 'string' ? text : text[this.locale];
  }
}
