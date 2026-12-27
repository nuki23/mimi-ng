import { Directive, booleanAttribute, computed, input } from '@angular/core';
import { cn } from '@/components/ui/utils/cn';
import { MimiLight, lightStyles } from '@/components/ui/utils/light';
import { MimiSized } from '@/components/ui/utils/size';

/*
 * Card como superficie (decidida por el usuario el 09/11/2026): una directiva
 * `mimiCard` que da fondo, texto, radio, borde y sombra a **cualquier elemento** (`<section>`,
 * `<a>`, `<button>`, `<li>`…) y piezas opcionales, también directivas, sobre **tus** elementos
 * (`<h3 mimiCardTitle>`). Un solo relleno, `--mimi-card-p`, que sigue al `size`: cada pieza
 * lleva el relleno a los lados, la primera arriba y la última abajo; entre dos piezas seguidas, el
 * hueco `--mimi-card-gap` (sin reglas de «primer hijo» que dependan de qué pieza va antes).
 *
 * Los elementos de la 0.6.0 (`<mimi-card>`, `<mimi-card-header>`…) se quitaron en la 0.7.0, sin
 * alias (política de rupturas antes de la 1.0, 16/11/2026; cómo migrar, en el CHANGELOG).
 */

/** Cómo se ve la superficie. */
export type MimiCardVariant = 'outline' | 'elevated' | 'flat' | 'ghost';

/** Las piezas se reconocen por `data-card-part` (para el hueco entre dos seguidas). */
const PART = 'data-card-part';

/** Relleno de cada pieza: a los lados siempre; arriba si es la primera; abajo si es la última. */
const PART_PADDING = cn(
  'px-[var(--mimi-card-p,var(--mimi-card-padding,1.5rem))]',
  'pt-[var(--mimi-card-p,var(--mimi-card-padding,1.5rem))] [[data-card-part]+&]:pt-[var(--mimi-card-gap-s,var(--mimi-card-gap,1rem))]',
  'pb-[var(--mimi-card-p,var(--mimi-card-padding,1.5rem))] has-[+[data-card-part]]:pb-0',
);

const SURFACE = {
  outline:
    'border-[length:var(--mimi-card-border-width,var(--mimi-border-width,1px))] border-[color:var(--mimi-card-border,var(--mimi-border))] shadow-[shadow:var(--mimi-card-shadow,var(--mimi-shadow-card))]',
  elevated:
    'border-[length:var(--mimi-card-border-width,var(--mimi-border-width,1px))] border-transparent shadow-[shadow:var(--mimi-card-shadow-elevated,var(--mimi-shadow-popover))]',
  flat: 'border-[length:var(--mimi-card-border-width,var(--mimi-border-width,1px))] border-transparent bg-[color:var(--mimi-card-flat-bg,var(--mimi-muted))] shadow-none',
  ghost:
    'border-[length:var(--mimi-card-border-width,var(--mimi-border-width,1px))] border-transparent bg-transparent shadow-none',
} as const;

/** La luz de una pieza grande: un foco amplio y más suave que el de un botón. */
const CARD_LIGHT =
  '[--mimi-light-spot:150px] [--mimi-light-spot-edge:120px] [--mimi-light-end:70%] [--mimi-light-opacity:0.5] [--mimi-light-edge-opacity:0.9]';

/** Tarjeta interactiva (un `<a>` o un `<button>` entero): hover, foco visible y clic. */
const INTERACTIVE = cn(
  'cursor-pointer text-start no-underline mimi-transition',
  'hover:border-[color:var(--mimi-card-border-hover,var(--mimi-input-hover))] hover:shadow-[shadow:var(--mimi-card-shadow-hover,var(--mimi-shadow-neutral-hover))]',
  'focus-visible:outline-[length:calc(var(--mimi-focus-ring-width,3px)_-_1px)] focus-visible:outline-offset-[var(--mimi-focus-offset,2px)] focus-visible:outline-ring',
  'active:scale-(--mimi-press-scale-sm)',
  'disabled:cursor-not-allowed disabled:opacity-[var(--mimi-disabled-opacity,0.5)] aria-disabled:pointer-events-none aria-disabled:opacity-[var(--mimi-disabled-opacity,0.5)]',
);

/**
 * La superficie: `<section mimiCard>`, `<a mimiCard interactive href>`, `<button mimiCard
 * interactive>`. `variant` (`outline` por defecto, `elevated`, `flat`, `ghost`), `interactive` y
 * `size` (el relleno de las piezas, y el tamaño de los controles de dentro, como `mimiSize`).
 */
@Directive({
  selector: '[mimiCard]',
  hostDirectives: [{ directive: MimiSized, inputs: ['size'] }, MimiLight],
  host: {
    '[class]': 'classes()',
    '[attr.data-variant]': 'variant()',
    '[attr.data-interactive]': 'interactive() ? "" : null',
  },
})
export class MimiCard {
  readonly variant = input<MimiCardVariant>('outline');
  readonly interactive = input(false, { transform: booleanAttribute });
  readonly userClass = input('', { alias: 'class' });

  protected readonly classes = computed(() =>
    cn(
      'bg-[color:var(--mimi-card-bg,var(--mimi-card))] text-[color:var(--mimi-card-fg,var(--mimi-card-foreground))]',
      'rounded-[var(--mimi-card-radius,var(--mimi-radius-card))]',
      // La luz del puntero; `ghost` no tiene caja que iluminar.
      this.variant() !== 'ghost' && [lightStyles, CARD_LIGHT],
      SURFACE[this.variant()],
      this.interactive() && INTERACTIVE,
      this.userClass(),
    ),
  );
}

/** Encabezado: título y descripción, en columna. `<header mimiCardHeader>`. */
@Directive({
  selector: '[mimiCardHeader]',
  host: { [PART]: 'header', '[class]': 'classes()' },
})
export class MimiCardHeader {
  readonly userClass = input('', { alias: 'class' });
  protected readonly classes = computed(() =>
    cn('flex flex-col gap-1.5', PART_PADDING, this.userClass()),
  );
}

/** Título: **tu** encabezado (`<h3 mimiCardTitle>`, con su nivel), con el aspecto de Mimi. */
@Directive({
  selector: '[mimiCardTitle]',
  host: { '[class]': 'classes()' },
})
export class MimiCardTitle {
  readonly userClass = input('', { alias: 'class' });
  protected readonly classes = computed(() =>
    cn(
      'block font-[family-name:var(--mimi-font-heading,revert-layer)] text-lg leading-tight font-[weight:var(--mimi-heading-weight,600)] tracking-[-0.01em]',
      this.userClass(),
    ),
  );
}

/** Descripción bajo el título. `<p mimiCardDescription>`. */
@Directive({
  selector: '[mimiCardDescription]',
  host: { '[class]': 'classes()' },
})
export class MimiCardDescription {
  readonly userClass = input('', { alias: 'class' });
  protected readonly classes = computed(() =>
    cn('block text-sm text-muted-foreground', this.userClass()),
  );
}

/** Contenido. `<div mimiCardContent>`. */
@Directive({
  selector: '[mimiCardContent]',
  host: { [PART]: 'content', '[class]': 'classes()' },
})
export class MimiCardContent {
  readonly userClass = input('', { alias: 'class' });
  protected readonly classes = computed(() => cn('block', PART_PADDING, this.userClass()));
}

/** Pie con acciones, alineadas al final. `<footer mimiCardFooter>`. */
@Directive({
  selector: '[mimiCardFooter]',
  host: { [PART]: 'footer', '[class]': 'classes()' },
})
export class MimiCardFooter {
  readonly userClass = input('', { alias: 'class' });
  protected readonly classes = computed(() =>
    cn('flex items-center justify-end gap-2', PART_PADDING, this.userClass()),
  );
}

/** Todas las piezas de Card, para importarlas juntas. */
export const MimiCardImports = [
  MimiCard,
  MimiCardHeader,
  MimiCardTitle,
  MimiCardDescription,
  MimiCardContent,
  MimiCardFooter,
] as const;
