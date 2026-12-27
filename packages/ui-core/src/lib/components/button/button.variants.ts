import { cva, type VariantProps } from 'class-variance-authority';
import { buttonFocusStyles, controlDisabledStyles } from '@/components/ui/utils/control-styles';
import { lightOffStyles, lightSolidStyles, lightStyles } from '@/components/ui/utils/light';

/** Cómo se ve el botón (spec 4, «Variante y tono»). El color va en `tone`. */
export type MimiButtonVariant = 'solid' | 'soft' | 'outline' | 'ghost' | 'link';

/** De qué color es. `danger` usa los tokens `destructive`. */
export type MimiButtonTone = 'primary' | 'secondary' | 'success' | 'warning' | 'info' | 'danger';

/**
 * Colores de cada tono en cada variante: una fila por tono, una entrada por variante. Todas las
 * clases van completas y literales para que Tailwind las detecte.
 *
 * Sólidos: `<tono>-solid` (con texto claro y un borde un poco más claro). El secundario y los suaves
 * llevan el fondo de los campos, borde fino y una línea de luz. El contorno es transparente. Lo que
 * va después de la coma en cada `var()` es lo que se ve con el tema «Simple» o con uno anterior.
 */
const TONE_CLASSES = {
  primary: {
    solid:
      '[--mimi-light-tint:var(--mimi-primary-solid-glow)] border-[color:var(--mimi-primary-solid-border,transparent)] bg-[color:var(--mimi-primary-solid,var(--mimi-primary))] text-[color:var(--mimi-primary-solid-foreground,var(--mimi-primary-foreground))] [--mimi-button-lit:var(--mimi-button-solid-shadow,var(--mimi-shadow-primary))] hover:not-disabled:not-aria-busy:bg-[color:var(--mimi-primary-solid-hover,var(--mimi-primary-hover))] hover:not-disabled:not-aria-busy:[--mimi-button-lit:var(--mimi-button-solid-shadow,var(--mimi-shadow-primary-hover))] active:not-aria-busy:ring-ring-soft',
    soft: 'bg-[color:var(--mimi-soft-bg,var(--mimi-secondary))] text-secondary-foreground hover:not-disabled:not-aria-busy:bg-[color:var(--mimi-soft-hover,var(--mimi-primary-soft-hover))]',
    outline:
      'border-[color:var(--mimi-rim,var(--mimi-primary-border))] bg-transparent text-secondary-foreground hover:not-disabled:not-aria-busy:border-[color:var(--mimi-rim-hover,var(--mimi-primary-border))] hover:not-disabled:not-aria-busy:bg-[color:var(--mimi-highlight-bg,var(--mimi-primary-subtle))]',
    ghost:
      'bg-transparent text-foreground hover:not-disabled:not-aria-busy:bg-[color:var(--mimi-highlight-bg,var(--mimi-accent))] hover:not-disabled:not-aria-busy:text-accent-foreground',
    link: 'bg-transparent text-[color:var(--mimi-primary-text,var(--mimi-selected-fg,var(--mimi-primary)))]',
  },
  secondary: {
    solid:
      'border-[color:var(--mimi-rim,transparent)] bg-[color:var(--mimi-soft-bg,var(--mimi-secondary))] text-secondary-foreground [--mimi-button-lit:var(--mimi-top-light,var(--mimi-shadow-neutral))] hover:not-disabled:not-aria-busy:border-[color:var(--mimi-rim-hover,transparent)] hover:not-disabled:not-aria-busy:bg-[color:var(--mimi-soft-hover,var(--mimi-secondary-hover))] hover:not-disabled:not-aria-busy:[--mimi-button-lit:var(--mimi-top-light,var(--mimi-shadow-neutral-hover))] active:not-aria-busy:ring-ring-soft',
    soft: 'bg-[color:var(--mimi-soft-bg,var(--mimi-muted))] text-foreground hover:not-disabled:not-aria-busy:bg-[color:var(--mimi-soft-hover,var(--mimi-accent))] hover:not-disabled:not-aria-busy:text-accent-foreground',
    outline:
      'border-[color:var(--mimi-rim,var(--mimi-border))] bg-[color:var(--mimi-button-outline-bg,var(--mimi-card))] text-foreground [--mimi-button-lit:var(--mimi-button-outline-shadow,var(--mimi-shadow-neutral))] hover:not-disabled:not-aria-busy:border-[color:var(--mimi-rim-hover,var(--mimi-border))] hover:not-disabled:not-aria-busy:bg-[color:var(--mimi-highlight-bg,var(--mimi-accent))] hover:not-disabled:not-aria-busy:text-accent-foreground hover:not-disabled:not-aria-busy:[--mimi-button-lit:var(--mimi-button-outline-shadow,var(--mimi-shadow-neutral-hover))] active:not-aria-busy:ring-ring-soft',
    ghost:
      'bg-transparent text-foreground hover:not-disabled:not-aria-busy:bg-[color:var(--mimi-highlight-bg,var(--mimi-accent))] hover:not-disabled:not-aria-busy:text-accent-foreground',
    link: 'bg-transparent text-foreground',
  },
  success: {
    solid:
      'border-[color:var(--mimi-success-solid-border,transparent)] bg-[color:var(--mimi-success-solid,var(--mimi-success))] text-[color:var(--mimi-success-solid-foreground,var(--mimi-success-foreground))] [--mimi-button-lit:var(--mimi-button-solid-shadow,var(--mimi-shadow-success))] hover:not-disabled:not-aria-busy:bg-[color:var(--mimi-success-solid-hover,var(--mimi-success-hover))] hover:not-disabled:not-aria-busy:[--mimi-button-lit:var(--mimi-button-solid-shadow,var(--mimi-shadow-success-hover))] active:not-aria-busy:ring-success-ring',
    soft: 'bg-[color:var(--mimi-soft-bg,var(--mimi-success-soft))] text-success-soft-foreground hover:not-disabled:not-aria-busy:bg-[color:var(--mimi-soft-hover,var(--mimi-success-soft-hover))]',
    outline:
      'border-success-border bg-transparent text-success-soft-foreground hover:not-disabled:not-aria-busy:bg-success-subtle',
    ghost:
      'bg-transparent text-success-soft-foreground hover:not-disabled:not-aria-busy:bg-success-soft',
    link: 'bg-transparent text-success-soft-foreground',
  },
  warning: {
    solid:
      'border-[color:var(--mimi-warning-solid-border,transparent)] bg-[color:var(--mimi-warning-solid,var(--mimi-warning))] text-[color:var(--mimi-warning-solid-foreground,var(--mimi-warning-foreground))] [--mimi-button-lit:var(--mimi-button-solid-shadow,var(--mimi-shadow-warning))] hover:not-disabled:not-aria-busy:bg-[color:var(--mimi-warning-solid-hover,var(--mimi-warning-hover))] hover:not-disabled:not-aria-busy:[--mimi-button-lit:var(--mimi-button-solid-shadow,var(--mimi-shadow-warning-hover))] active:not-aria-busy:ring-warning-ring',
    soft: 'bg-[color:var(--mimi-soft-bg,var(--mimi-warning-soft))] text-warning-soft-foreground hover:not-disabled:not-aria-busy:bg-[color:var(--mimi-soft-hover,var(--mimi-warning-soft-hover))]',
    outline:
      'border-warning-border bg-transparent text-warning-soft-foreground hover:not-disabled:not-aria-busy:bg-warning-subtle',
    ghost:
      'bg-transparent text-warning-soft-foreground hover:not-disabled:not-aria-busy:bg-warning-soft',
    link: 'bg-transparent text-warning-soft-foreground',
  },
  info: {
    solid:
      'border-[color:var(--mimi-info-solid-border,transparent)] bg-[color:var(--mimi-info-solid,var(--mimi-info))] text-[color:var(--mimi-info-solid-foreground,var(--mimi-info-foreground))] [--mimi-button-lit:var(--mimi-button-solid-shadow,var(--mimi-shadow-info))] hover:not-disabled:not-aria-busy:bg-[color:var(--mimi-info-solid-hover,var(--mimi-info-hover))] hover:not-disabled:not-aria-busy:[--mimi-button-lit:var(--mimi-button-solid-shadow,var(--mimi-shadow-info-hover))] active:not-aria-busy:ring-info-ring',
    soft: 'bg-[color:var(--mimi-soft-bg,var(--mimi-info-soft))] text-info-soft-foreground hover:not-disabled:not-aria-busy:bg-[color:var(--mimi-soft-hover,var(--mimi-info-soft-hover))]',
    outline:
      'border-info-border bg-transparent text-info-soft-foreground hover:not-disabled:not-aria-busy:bg-info-subtle',
    ghost: 'bg-transparent text-info-soft-foreground hover:not-disabled:not-aria-busy:bg-info-soft',
    link: 'bg-transparent text-info-soft-foreground',
  },
  danger: {
    solid:
      'border-[color:var(--mimi-destructive-solid-border,transparent)] bg-[color:var(--mimi-destructive-solid,var(--mimi-destructive))] text-[color:var(--mimi-destructive-solid-foreground,var(--mimi-destructive-foreground))] [--mimi-button-lit:var(--mimi-button-solid-shadow,var(--mimi-shadow-destructive))] hover:not-disabled:not-aria-busy:bg-[color:var(--mimi-destructive-solid-hover,var(--mimi-destructive-hover))] hover:not-disabled:not-aria-busy:[--mimi-button-lit:var(--mimi-button-solid-shadow,var(--mimi-shadow-destructive-hover))] active:not-aria-busy:ring-destructive-ring',
    soft: 'bg-[color:var(--mimi-soft-bg,var(--mimi-destructive-soft))] text-destructive-soft-foreground hover:not-disabled:not-aria-busy:bg-[color:var(--mimi-soft-hover,var(--mimi-destructive-soft-hover))]',
    outline:
      'border-destructive-border bg-transparent text-destructive-soft-foreground hover:not-disabled:not-aria-busy:bg-destructive-subtle',
    ghost:
      'bg-transparent text-destructive-soft-foreground hover:not-disabled:not-aria-busy:bg-destructive-soft',
    link: 'bg-transparent text-destructive-soft-foreground',
  },
} as const satisfies Record<MimiButtonTone, Record<MimiButtonVariant, string>>;

/** El halo al presionar de los botones con relieve; el estilo Mimi lo pone en 0. */
const PRESS_RING =
  'active:not-aria-busy:ring-[length:var(--mimi-button-press-ring,var(--mimi-focus-ring-width,3px))]';

/**
 * La sombra del botón (`--mimi-button-lit`, interna: la escribe cada tono, en reposo y con el
 * puntero encima) y lo que le pasa al presionarlo, para temas: `--mimi-button-press-shadow` la
 * cambia y `--mimi-button-press-shift` mueve el botón (`3px, 3px`; nunca con movimiento reducido).
 * Lo mueve la clase `mimi-press-shift`, en la capa base del tema: así gana cualquier `transform` tuyo.
 */
const RAISED =
  'mimi-press-shift shadow-[shadow:var(--mimi-button-pressed,var(--mimi-button-lit))] active:not-aria-busy:[--mimi-button-pressed:var(--mimi-button-press-shadow)]';

/**
 * Con el puntero encima, la trama del tema (`--mimi-hover-pattern`, una imagen; `-on` en 1 la
 * enciende). Va en la capa de la luz, debajo del texto y sin tocar el fondo del usuario.
 */
const HOVER_PATTERN =
  'hover:not-disabled:not-aria-busy:[--mimi-light-pattern:var(--mimi-hover-pattern)] hover:not-disabled:not-aria-busy:[--mimi-light-pattern-on:var(--mimi-hover-pattern-on,0)]';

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
    'inline-flex shrink-0 cursor-pointer items-center justify-center whitespace-nowrap select-none',
    lightStyles,
    // Radio: la mitad del alto, sin pasar de 1,6 × el radio del tema (0 da esquinas rectas). Sin
    // esas dos variables, el radio del tema.
    'rounded-[var(--mimi-button-radius,max(min(calc(var(--mimi-button-h,2.5rem)*var(--mimi-button-radius-ratio,1)),calc(var(--mimi-radius,0.75rem)*var(--mimi-button-radius-max,1))),calc(var(--mimi-radius,0.75rem)_-_0.5rem)))]',
    'border-[length:var(--mimi-button-border-width,var(--mimi-border-width,1px))] border-transparent',
    'font-[family-name:var(--mimi-font-button,--theme(--font-sans))] leading-none font-[weight:var(--mimi-button-font-weight,500)] tracking-[var(--mimi-button-letter-spacing,normal)]',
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
        solid: [PRESS_RING, RAISED],
        soft: [
          'border-[color:var(--mimi-rim,transparent)] [--mimi-button-lit:var(--mimi-top-light)] hover:not-disabled:not-aria-busy:border-[color:var(--mimi-rim-hover,transparent)]',
          RAISED,
        ],
        outline: ['[--mimi-button-lit:var(--mimi-button-outline-shadow)]', RAISED],
        ghost: '',
        // Un enlace no lleva luz.
        link: `${lightOffStyles} underline-offset-4 hover:not-disabled:not-aria-busy:underline`,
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
      { variant: 'outline', tone: 'secondary', class: PRESS_RING },
      { variant: ['soft', 'outline', 'ghost'], class: HOVER_PATTERN },
      { variant: 'solid', tone: 'secondary', class: HOVER_PATTERN },
      // Sobre un color, la luz es blanca y el contorno del foco, que va por dentro, también.
      {
        variant: 'solid',
        tone: ['primary', 'success', 'warning', 'info', 'danger'],
        class: `${lightSolidStyles} focus-visible:outline-[color:var(--mimi-button-focus-solid,var(--mimi-ring))]`,
      },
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
