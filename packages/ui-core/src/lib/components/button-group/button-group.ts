import { Directive, computed, input } from '@angular/core';
import { cn } from '@/components/ui/utils/cn';
import { MimiSized } from '@/components/ui/utils/size';

/**
 * Grupo de botones: junta los Buttons de Mimi que pongas dentro en una fila o una
 * columna, con los bordes y las esquinas pegados. Va en **tu** elemento:
 *
 * ```html
 * <div mimiButtonGroup aria-label="Texto">
 *   <button mimiBtn variant="outline">Negrita</button>
 *   <button mimiBtn variant="outline">Cursiva</button>
 * </div>
 * ```
 *
 * Es para acciones: para elegir una o varias opciones, Toggle Group. `role="group"`; el nombre,
 * tu `aria-label`. Cada botón sigue siendo una parada de Tab.
 *
 * El disparador de un menú (`mimi-dropdown-menu`, que no dibuja nada propio) cuenta como un botón
 * más: el grupo pega también el `[aria-haspopup]` que hay dentro de un hijo.
 */
export type MimiButtonGroupOrientation = 'horizontal' | 'vertical';

/** Sin escala al pulsar ni subida con el ratón: los botones pegados se moverían por separado. */
const STILL = '[--mimi-button-press-scale:1] [--mimi-button-hover-lift:0px]';

/** El botón con foco, por encima de sus vecinos (el contorno no queda tapado). */
const FOCUS = '[&_:focus-visible]:z-10';

const ORIENTATION = {
  horizontal: cn(
    'inline-flex flex-row items-stretch',
    // Los hijos directos…
    '[&>:not(:first-child)]:rounded-s-none [&>:not(:last-child)]:rounded-e-none [&>:not(:first-child)]:-ms-[var(--mimi-border-width,1px)]',
    // …y el disparador de un menú que va dentro de un hijo (display: contents).
    '[&>:not(:first-child)>[aria-haspopup]]:rounded-s-none [&>:not(:last-child)>[aria-haspopup]]:rounded-e-none [&>:not(:first-child)>[aria-haspopup]]:-ms-[var(--mimi-border-width,1px)]',
    // Entre dos sólidos, una línea del color del texto: sin ella serían un solo bloque.
    '[&>[data-variant=solid]:not(:first-child)]:border-s-[color:color-mix(in_oklab,currentColor_35%,transparent)] [&>:not(:first-child)>[data-variant=solid][aria-haspopup]]:border-s-[color:color-mix(in_oklab,currentColor_35%,transparent)]',
  ),
  vertical: cn(
    'inline-flex flex-col items-stretch',
    '[&>:not(:first-child)]:rounded-t-none [&>:not(:last-child)]:rounded-b-none [&>:not(:first-child)]:-mt-[var(--mimi-border-width,1px)]',
    '[&>:not(:first-child)>[aria-haspopup]]:rounded-t-none [&>:not(:last-child)>[aria-haspopup]]:rounded-b-none [&>:not(:first-child)>[aria-haspopup]]:-mt-[var(--mimi-border-width,1px)]',
    '[&>[data-variant=solid]:not(:first-child)]:border-t-[color:color-mix(in_oklab,currentColor_35%,transparent)] [&>:not(:first-child)>[data-variant=solid][aria-haspopup]]:border-t-[color:color-mix(in_oklab,currentColor_35%,transparent)]',
  ),
} as const satisfies Record<MimiButtonGroupOrientation, string>;

/**
 * `<div mimiButtonGroup aria-label="…">`. `orientation` (`horizontal` por defecto o `vertical`) y
 * `size`, que reciben los botones de dentro (como `mimiSize`; el de un botón gana).
 */
@Directive({
  selector: '[mimiButtonGroup]',
  hostDirectives: [{ directive: MimiSized, inputs: ['size'] }],
  exportAs: 'mimiButtonGroup',
  host: {
    role: 'group',
    '[class]': 'classes()',
    '[attr.data-orientation]': 'orientation()',
  },
})
export class MimiButtonGroup {
  readonly orientation = input<MimiButtonGroupOrientation>('horizontal');
  readonly userClass = input('', { alias: 'class' });

  protected readonly classes = computed(() =>
    cn('w-fit', STILL, FOCUS, ORIENTATION[this.orientation()], this.userClass()),
  );
}
