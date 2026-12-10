import { cva, type VariantProps } from 'class-variance-authority';
import { buttonFocusStyles, controlDisabledStyles } from '@/components/ui/utils/control-styles';

/** Cómo se ve el botón (spec 4, «Variante y tono»). El color va en `tone`. */
export type MimiButtonVariant = 'solid' | 'soft' | 'outline' | 'ghost' | 'link';

/** De qué color es. `danger` usa los tokens `destructive`. */
export type MimiButtonTone = 'primary' | 'secondary' | 'success' | 'warning' | 'info' | 'danger';

/**
 * Colores de cada tono en cada variante: una fila por tono, una entrada por variante. Todas las
 * clases van completas y literales para que Tailwind las detecte. El diseño traía solid, soft y
 * outline con tono; las celdas de secondary, ghost y link con tono son las de Mimi (spec 13).
 */
const TONE_CLASSES = {
  primary: {
    solid:
      'bg-primary text-primary-foreground shadow-primary hover:not-disabled:not-aria-busy:bg-primary-hover hover:not-disabled:not-aria-busy:shadow-primary-hover active:not-aria-busy:ring-[length:var(--mimi-focus-ring-width,3px)] active:not-aria-busy:ring-ring-soft',
    soft: 'bg-secondary text-secondary-foreground hover:not-disabled:not-aria-busy:bg-primary-soft-hover',
    outline:
      'border-primary-border bg-transparent text-secondary-foreground hover:not-disabled:not-aria-busy:bg-primary-subtle',
    ghost:
      'bg-transparent text-foreground hover:not-disabled:not-aria-busy:bg-accent hover:not-disabled:not-aria-busy:text-accent-foreground',
    link: 'bg-transparent text-primary',
  },
  secondary: {
    solid:
      'bg-secondary text-secondary-foreground shadow-neutral hover:not-disabled:not-aria-busy:bg-secondary-hover hover:not-disabled:not-aria-busy:shadow-neutral-hover active:not-aria-busy:ring-[length:var(--mimi-focus-ring-width,3px)] active:not-aria-busy:ring-ring-soft',
    soft: 'bg-muted text-foreground hover:not-disabled:not-aria-busy:bg-accent hover:not-disabled:not-aria-busy:text-accent-foreground',
    outline:
      'border-border bg-card text-foreground shadow-neutral hover:not-disabled:not-aria-busy:bg-accent hover:not-disabled:not-aria-busy:text-accent-foreground hover:not-disabled:not-aria-busy:shadow-neutral-hover active:not-aria-busy:ring-[length:var(--mimi-focus-ring-width,3px)] active:not-aria-busy:ring-ring-soft',
    ghost:
      'bg-transparent text-foreground hover:not-disabled:not-aria-busy:bg-accent hover:not-disabled:not-aria-busy:text-accent-foreground',
    link: 'bg-transparent text-foreground',
  },
  success: {
    solid:
      'bg-success text-success-foreground shadow-success hover:not-disabled:not-aria-busy:bg-success-hover hover:not-disabled:not-aria-busy:shadow-success-hover active:not-aria-busy:ring-[length:var(--mimi-focus-ring-width,3px)] active:not-aria-busy:ring-success-ring',
    soft: 'bg-success-soft text-success-soft-foreground hover:not-disabled:not-aria-busy:bg-success-soft-hover',
    outline:
      'border-success-border bg-transparent text-success-soft-foreground hover:not-disabled:not-aria-busy:bg-success-subtle',
    ghost:
      'bg-transparent text-success-soft-foreground hover:not-disabled:not-aria-busy:bg-success-soft',
    link: 'bg-transparent text-success-soft-foreground',
  },
  warning: {
    solid:
      'bg-warning text-warning-foreground shadow-warning hover:not-disabled:not-aria-busy:bg-warning-hover hover:not-disabled:not-aria-busy:shadow-warning-hover active:not-aria-busy:ring-[length:var(--mimi-focus-ring-width,3px)] active:not-aria-busy:ring-warning-ring',
    soft: 'bg-warning-soft text-warning-soft-foreground hover:not-disabled:not-aria-busy:bg-warning-soft-hover',
    outline:
      'border-warning-border bg-transparent text-warning-soft-foreground hover:not-disabled:not-aria-busy:bg-warning-subtle',
    ghost:
      'bg-transparent text-warning-soft-foreground hover:not-disabled:not-aria-busy:bg-warning-soft',
    link: 'bg-transparent text-warning-soft-foreground',
  },
  info: {
    solid:
      'bg-info text-info-foreground shadow-info hover:not-disabled:not-aria-busy:bg-info-hover hover:not-disabled:not-aria-busy:shadow-info-hover active:not-aria-busy:ring-[length:var(--mimi-focus-ring-width,3px)] active:not-aria-busy:ring-info-ring',
    soft: 'bg-info-soft text-info-soft-foreground hover:not-disabled:not-aria-busy:bg-info-soft-hover',
    outline:
      'border-info-border bg-transparent text-info-soft-foreground hover:not-disabled:not-aria-busy:bg-info-subtle',
    ghost: 'bg-transparent text-info-soft-foreground hover:not-disabled:not-aria-busy:bg-info-soft',
    link: 'bg-transparent text-info-soft-foreground',
  },
  danger: {
    solid:
      'bg-destructive text-destructive-foreground shadow-destructive hover:not-disabled:not-aria-busy:bg-destructive-hover hover:not-disabled:not-aria-busy:shadow-destructive-hover active:not-aria-busy:ring-[length:var(--mimi-focus-ring-width,3px)] active:not-aria-busy:ring-destructive-ring',
    soft: 'bg-destructive-soft text-destructive-soft-foreground hover:not-disabled:not-aria-busy:bg-destructive-soft-hover',
    outline:
      'border-destructive-border bg-transparent text-destructive-soft-foreground hover:not-disabled:not-aria-busy:bg-destructive-subtle',
    ghost:
      'bg-transparent text-destructive-soft-foreground hover:not-disabled:not-aria-busy:bg-destructive-soft',
    link: 'bg-transparent text-destructive-soft-foreground',
  },
} as const satisfies Record<MimiButtonTone, Record<MimiButtonVariant, string>>;

/**
 * Clases de mimiBtn. Todas literales para
 * que Tailwind las detecte. Las medidas siguen la cascada de la spec 6.2:
 * --mimi-button-* → --mimi-control-* / --mimi-radius → valor del diseño. La variante da la forma
 * y el tono, los colores (TONE_CLASSES).
 */
/** Alto, hueco, relleno y texto de un botón con texto: salen de la escala de tamaños del tema. */
const SIZE_SCALE =
  'h-[var(--mimi-button-h,var(--mimi-button-height,var(--mimi-control-height,2.5rem)))] gap-[var(--mimi-button-gap-s,var(--mimi-button-gap,0.5rem))] px-[var(--mimi-button-px-s,var(--mimi-button-px,1rem))] text-[length:var(--mimi-button-text,var(--mimi-button-font-size,0.875rem))]';

export const mimiButtonVariants = cva(
  [
    'relative inline-flex shrink-0 cursor-pointer items-center justify-center whitespace-nowrap select-none',
    'rounded-[var(--mimi-button-radius,var(--mimi-radius,0.75rem))]',
    'border-[length:var(--mimi-button-border-width,var(--mimi-border-width,1px))] border-transparent',
    'font-sans leading-none font-[weight:var(--mimi-button-font-weight,500)] tracking-[var(--mimi-button-letter-spacing,normal)]',
    '[&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
    buttonFocusStyles,
    'focus-visible:outline-[length:var(--mimi-button-focus-ring-width,calc(var(--mimi-focus-ring-width,3px)_-_1px))]',
    controlDisabledStyles,
    // Escala al presionar: --mimi-button-press-scale → --mimi-press-scale (spec 6.6).
    'mimi-transition active:not-aria-busy:scale-[var(--mimi-button-press-scale,var(--mimi-press-scale))]',
    // Sube con el ratón encima, para temas (--mimi-button-hover-lift): sin respaldo, así que sin la
    // variable no hace nada (`translate: none`); nunca con movimiento reducido.
    'motion-safe:not-disabled:not-aria-disabled:not-aria-busy:hover:[translate:0_calc(var(--mimi-button-hover-lift)*-1)]',
    // Cargando: opacidad 85% y cursor de progreso (gana a disabled:). Un <button> que carga lleva
    // aria-disabled, cuyo pointer-events-none quitaría el cursor: en ese caso el puntero
    // vuelve (solo con data-loading, que pone Button cuando bloquea los clics) y el hover y el
    // clic no cambian el aspecto (`not-aria-busy:` en los hover y active de los tonos).
    'aria-busy:disabled:cursor-progress aria-busy:disabled:opacity-85 aria-busy:aria-disabled:opacity-85',
    '[button&]:aria-busy:cursor-progress [button&]:aria-busy:data-loading:pointer-events-auto',
  ],
  {
    variants: {
      variant: {
        solid: '',
        soft: '',
        outline: '',
        ghost: '',
        link: 'underline-offset-4 hover:not-disabled:not-aria-busy:underline',
      },
      tone: {
        primary: '',
        secondary: '',
        success: '',
        warning: '',
        info: '',
        danger: '',
      },
      size: {
        // La escala vive en el tema (`[data-size]`, theme-base.css): los tres tamaños llevan las
        // mismas clases y cambian solo las variables. Los respaldos son para un tema anterior.
        md: SIZE_SCALE,
        sm: SIZE_SCALE,
        lg: SIZE_SCALE,
        icon: 'size-[var(--mimi-button-h,var(--mimi-button-height,var(--mimi-control-height,2.5rem)))] p-0',
      },
    },
    compoundVariants: [
      // Los colores: una combinación por cada tono y variante de TONE_CLASSES.
      ...Object.entries(TONE_CLASSES).flatMap(([tone, byVariant]) =>
        Object.entries(byVariant).map(([variant, cls]) => ({
          tone: tone as MimiButtonTone,
          variant: variant as MimiButtonVariant,
          class: cls,
        })),
      ),
      // El enlace del diseño solo tiene 4px de padding horizontal.
      { variant: 'link', size: ['md', 'sm', 'lg'], class: 'px-1' },
    ],
    defaultVariants: { variant: 'solid', tone: 'primary', size: 'md' },
  },
);

type ButtonVariantProps = VariantProps<typeof mimiButtonVariants>;
export type MimiButtonSize = NonNullable<ButtonVariantProps['size']>;

/** Sin `tone`, cada variante usa su tono natural: outline y ghost son neutros (secondary). */
const NATURAL_TONE: Record<MimiButtonVariant, MimiButtonTone> = {
  solid: 'primary',
  soft: 'primary',
  outline: 'secondary',
  ghost: 'secondary',
  link: 'primary',
};

/** El tono de verdad: el que se pasó o el natural de la variante. */
export function mimiResolveButtonTone(
  variant: MimiButtonVariant,
  tone: MimiButtonTone | undefined,
): MimiButtonTone {
  return tone ?? NATURAL_TONE[variant];
}
