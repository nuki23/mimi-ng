import { ChangeDetectionStrategy, Component, Directive, computed, input } from '@angular/core';
import { cn } from '@/components/ui/utils/cn';
import { MimiSized } from '@/components/ui/utils/size';

/**
 * Estado vacío: lo que se ve cuando no hay nada que mostrar (una tabla sin filas, una
 * búsqueda sin resultados, un error al cargar o un acceso sin permiso). Las piezas son directivas
 * sobre **tus** elementos, en el orden que quieras:
 *
 * ```html
 * <mimi-empty>
 *   <span mimiEmptyIcon><svg …></svg></span>
 *   <h3 mimiEmptyTitle>Sin proyectos</h3>
 *   <p mimiEmptyDescription>Crea el primero para empezar.</p>
 *   <div mimiEmptyActions><button mimiBtn>Nuevo proyecto</button></div>
 * </mimi-empty>
 * ```
 *
 * Sin texto propio ni rol: el título es tu encabezado, con su nivel. Si aparece tras una acción
 * (una búsqueda), ponle `role="status"` para que se anuncie.
 */

/** Cómo se ve: sin marco (`plain`) o con borde punteado (`dashed`), como una zona por llenar. */
export type MimiEmptyVariant = 'plain' | 'dashed';

const SURFACE = {
  plain: 'border-transparent',
  dashed:
    'border-dashed border-[color:var(--mimi-empty-border,var(--mimi-rim,var(--mimi-border)))]',
} as const satisfies Record<MimiEmptyVariant, string>;

/**
 * El contenedor: centrado, en columna. `variant` y `size` (el relleno, el círculo del ícono y el
 * texto siguen la escala `sm | md | lg` del tema).
 */
@Component({
  selector: 'mimi-empty',
  hostDirectives: [{ directive: MimiSized, inputs: ['size'] }],
  template: '<ng-content />',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'classes()',
    '[attr.data-variant]': 'variant()',
  },
})
export class MimiEmpty {
  readonly variant = input<MimiEmptyVariant>('plain');
  readonly userClass = input('', { alias: 'class' });

  protected readonly classes = computed(() =>
    cn(
      'flex w-full flex-col items-center justify-center gap-[var(--mimi-empty-gap-s,0.5rem)] text-center font-sans text-foreground',
      'p-[var(--mimi-empty-p,var(--mimi-empty-padding,2rem))] rounded-[var(--mimi-empty-radius,var(--mimi-radius-panel,var(--mimi-radius-card)))]',
      'border-[length:var(--mimi-border-width,1px)]',
      SURFACE[this.variant()],
      this.userClass(),
    ),
  );
}

/**
 * El círculo del ícono: `<span mimiEmptyIcon><svg>…</svg></span>`. Es decorativo
 * (`aria-hidden`): el título ya dice qué pasa. Para una imagen con significado, pon tu `<img alt>`
 * dentro de `mimi-empty`, sin esta pieza.
 */
@Directive({
  selector: '[mimiEmptyIcon]',
  host: { 'aria-hidden': 'true', 'data-slot': 'icon', '[class]': 'classes()' },
})
export class MimiEmptyIcon {
  readonly userClass = input('', { alias: 'class' });
  protected readonly classes = computed(() =>
    cn(
      'mb-[var(--mimi-empty-gap-s,0.5rem)] inline-flex size-[var(--mimi-empty-icon-s,var(--mimi-empty-icon-size,44px))] shrink-0 items-center justify-center rounded-[var(--mimi-radius-full,9999px)]',
      'bg-[color:var(--mimi-empty-icon-bg,var(--mimi-muted))] text-[color:var(--mimi-empty-icon-fg,var(--mimi-muted-foreground))]',
      '[&_svg]:pointer-events-none [&_svg]:size-[var(--mimi-empty-svg,22px)] [&_svg]:shrink-0',
      this.userClass(),
    ),
  );
}

/** El título: **tu** encabezado (`<h3 mimiEmptyTitle>`, con su nivel). */
@Directive({
  selector: '[mimiEmptyTitle]',
  host: { 'data-slot': 'title', '[class]': 'classes()' },
})
export class MimiEmptyTitle {
  readonly userClass = input('', { alias: 'class' });
  protected readonly classes = computed(() =>
    cn(
      'm-0 font-[family-name:var(--mimi-font-heading,revert-layer)] text-[length:var(--mimi-empty-title,1rem)] leading-snug font-[weight:var(--mimi-heading-weight,600)] tracking-[-0.01em]',
      this.userClass(),
    ),
  );
}

/** La explicación y qué hacer: `<p mimiEmptyDescription>`. */
@Directive({
  selector: '[mimiEmptyDescription]',
  host: { 'data-slot': 'description', '[class]': 'classes()' },
})
export class MimiEmptyDescription {
  readonly userClass = input('', { alias: 'class' });
  protected readonly classes = computed(() =>
    cn(
      'm-0 max-w-sm text-[length:var(--mimi-empty-text,0.875rem)] text-balance text-muted-foreground',
      this.userClass(),
    ),
  );
}

/** Las acciones (uno o dos botones), centradas: `<div mimiEmptyActions>`. */
@Directive({
  selector: '[mimiEmptyActions]',
  host: { 'data-slot': 'actions', '[class]': 'classes()' },
})
export class MimiEmptyActions {
  readonly userClass = input('', { alias: 'class' });
  protected readonly classes = computed(() =>
    cn(
      'mt-[var(--mimi-empty-gap-s,0.5rem)] flex flex-wrap items-center justify-center gap-2',
      this.userClass(),
    ),
  );
}

/** Todas las piezas de Empty, para importarlas juntas. */
export const MimiEmptyImports = [
  MimiEmpty,
  MimiEmptyIcon,
  MimiEmptyTitle,
  MimiEmptyDescription,
  MimiEmptyActions,
] as const;
