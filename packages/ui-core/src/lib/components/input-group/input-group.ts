import {
  Directive,
  ElementRef,
  HostAttributeToken,
  afterRenderEffect,
  computed,
  contentChild,
  inject,
  input,
  signal,
} from '@angular/core';
import { MimiInput } from '@/components/ui/input';
import { cn } from '@/components/ui/utils/cn';
import { buttonFocusStyles } from '@/components/ui/utils/control-styles';
import { fieldBoxStyles } from '@/components/ui/utils/field-styles';
import { MimiLight } from '@/components/ui/utils/light';
import { MimiSized } from '@/components/ui/utils/size';

/*
 * Input Group: una caja con el aspecto de Input que reúne el `<input mimiInput>` del usuario con
 * íconos, textos y botones. El valor, el formulario y el nombre accesible siguen siendo del input
 * nativo: el grupo solo dibuja la caja y le lee el estado (error, deshabilitado, solo lectura).
 */

/** `plain`: el texto suelto. `filled`: con su propia caja, pegada al borde del grupo. */
export type MimiInputGroupTextVariant = 'plain' | 'filled';
/** `soft`: fondo atenuado. `solid`: el color primario. */
export type MimiInputGroupButtonVariant = 'soft' | 'solid';

/** El radio de fuera, y el de una pieza: el de fuera menos los 4 px de separación y el borde. */
const RADIUS =
  'rounded-[var(--mimi-input-radius,var(--mimi-field-radius,var(--mimi-radius,0.75rem)))]';
const PIECE_RADIUS =
  'rounded-[calc(var(--mimi-input-radius,var(--mimi-field-radius,var(--mimi-radius,0.75rem)))_-_4px_-_var(--mimi-rim-width,0px))]';

const GROUP_CLASSES = cn(
  'flex w-full min-w-0 items-center gap-2.5 font-sans text-foreground',
  'h-[var(--mimi-input-h,var(--mimi-input-height,var(--mimi-control-height,2.5rem)))] text-[length:var(--mimi-input-text,var(--mimi-input-font-size,0.875rem))]',
  RADIUS,
  // El relleno de Input; una pieza con caja (botón o texto `filled`) va a 4 px del borde.
  'px-[var(--mimi-input-px,var(--mimi-input-px-s,0.75rem))] has-[>[data-piece]:first-child]:ps-1 has-[>[data-piece]:last-child]:pe-1',
  fieldBoxStyles,
  // El grupo se hunde al presionar el campo; al presionar un botón de dentro, solo el botón.
  'has-[[data-piece]:active]:scale-100!',
  // Íconos sueltos.
  '[&>svg]:size-4 [&>svg]:shrink-0 [&>svg]:text-muted-foreground',
  // El input del usuario va sin su caja: la caja es esta (como en Password).
  '[&_input]:h-full [&_input]:min-w-0 [&_input]:flex-1 [&_input]:rounded-none [&_input]:border-0 [&_input]:p-0 [&_input]:shadow-none! [&_input]:disabled:opacity-100',
  '[&_input]:scale-100! [&_input]:ring-0! [&_input]:inset-ring-0! [&_input]:bg-transparent! [&_input]:bg-none! [&_input]:inset-shadow-none!',
);

const PIECE_CLASSES = 'my-1 inline-flex shrink-0 items-center self-stretch';

const TEXT_CLASSES: Record<MimiInputGroupTextVariant, string> = {
  plain: 'inline-flex shrink-0 items-center gap-1.5 text-muted-foreground',
  filled: cn(PIECE_CLASSES, PIECE_RADIUS, 'gap-1.5 bg-secondary px-3 text-muted-foreground'),
};

const BUTTON_BASE = cn(
  PIECE_CLASSES,
  PIECE_RADIUS,
  'relative mimi-touch justify-center gap-1.5 border-0 text-[0.8125rem] font-semibold whitespace-nowrap',
  // Un botón con solo un ícono (y por eso con `aria-label`) es cuadrado: el alto menos 10 px.
  'min-w-[calc(var(--mimi-input-h,2.5rem)_-_10px)] px-3 [&[aria-label]:has(>svg:only-child)]:px-0',
  'cursor-pointer mimi-transition enabled:active:scale-(--mimi-press-scale-sm)',
  // Con el grupo deshabilitado, la opacidad ya es la de la caja: no se suma.
  'disabled:cursor-not-allowed disabled:opacity-[var(--mimi-disabled-opacity,0.5)] in-data-[disabled]:disabled:opacity-100',
  '[&_svg]:size-4 [&_svg]:shrink-0',
  buttonFocusStyles,
);
const BUTTON_VARIANT: Record<MimiInputGroupButtonVariant, string> = {
  soft: 'bg-secondary text-secondary-foreground enabled:hover:bg-[color:color-mix(in_srgb,var(--mimi-foreground)_8%,var(--mimi-secondary))]',
  solid:
    'bg-[color:var(--mimi-primary-solid,var(--mimi-primary))] text-[color:var(--mimi-primary-solid-foreground,var(--mimi-primary-foreground))] enabled:hover:bg-[color:var(--mimi-primary-solid-hover,var(--mimi-primary-hover))] focus-visible:outline-current',
};

/** Lo que recibe su propio clic: el grupo no le quita el foco. */
const INTERACTIVE = 'input, textarea, select, button, a, label, [role], [tabindex]';

/**
 * Input Group:
 *
 * ```html
 * <div mimiInputGroup>
 *   <span mimiInputGroupText>https://</span>
 *   <input mimiInput aria-label="Dirección" formControlName="url" />
 *   <button mimiInputGroupButton aria-label="Copiar"><svg …></svg></button>
 * </div>
 * ```
 *
 * `size` (`sm | md | lg`) da el alto de Input. Un clic en un texto o un ícono lleva al campo.
 */
@Directive({
  selector: '[mimiInputGroup]',
  hostDirectives: [MimiLight, { directive: MimiSized, inputs: ['size'] }],
  exportAs: 'mimiInputGroup',
  host: {
    '[class]': 'classes()',
    '[attr.data-invalid]': 'invalid() ? "" : null',
    '[attr.data-disabled]': 'disabled() ? "" : null',
    '[attr.data-readonly]': 'native().readonly ? "" : null',
    '(mousedown)': 'focusField($event)',
  },
})
export class MimiInputGroup {
  readonly userClass = input('', { alias: 'class' });

  private readonly field = contentChild(MimiInput, { descendants: true });
  private readonly element = computed(
    () => this.field()?.controlElement as HTMLInputElement | undefined,
  );
  /** `disabled` y `readonly` escritos en el input: no son signals, se observan sus atributos. */
  protected readonly native = signal({ disabled: false, readonly: false });

  protected readonly invalid = computed(() => this.field()?.showInvalid() ?? false);
  protected readonly disabled = computed(
    () => this.native().disabled || (this.field()?.fieldState.disabled() ?? false),
  );
  protected readonly classes = computed(() => cn(GROUP_CLASSES, this.userClass()));

  constructor() {
    afterRenderEffect((onCleanup) => {
      const element = this.element();
      if (!element) return;
      const read = () =>
        this.native.set({ disabled: element.disabled, readonly: element.readOnly });
      read();
      const observer = new MutationObserver(read);
      observer.observe(element, { attributeFilter: ['disabled', 'readonly'] });
      onCleanup(() => observer.disconnect());
    });
  }

  protected focusField(event: MouseEvent): void {
    const element = this.element();
    if (!element || event.button !== 0) return;
    // Solo cuenta lo de dentro: el grupo puede estar en un Dialog, un panel o una celda enfocables.
    const host = event.currentTarget as Element;
    const hit = (event.target as Element).closest(INTERACTIVE);
    if (hit && hit !== host && host.contains(hit)) return;
    // Sin esto, el navegador quitaría el foco después de dárselo.
    event.preventDefault();
    element.focus();
  }
}

/**
 * Un texto junto al campo: una moneda, un dominio, una unidad. Solo es visual: el nombre del campo
 * (su etiqueta o `aria-label`) debe decir lo mismo si hace falta para entenderlo.
 */
@Directive({
  selector: '[mimiInputGroupText]',
  host: {
    '[class]': 'classes()',
    '[attr.data-variant]': 'variant()',
    '[attr.data-piece]': 'variant() === "filled" ? "" : null',
  },
})
export class MimiInputGroupText {
  readonly variant = input<MimiInputGroupTextVariant>('plain');
  readonly userClass = input('', { alias: 'class' });
  protected readonly classes = computed(() => cn(TEXT_CLASSES[this.variant()], this.userClass()));
}

/**
 * Un botón dentro del campo. Es `type="button"` si no escribes otro: no envía el formulario.
 */
@Directive({
  selector: 'button[mimiInputGroupButton]',
  host: {
    'data-piece': '',
    '[attr.type]': 'type',
    '[class]': 'classes()',
    '[attr.data-variant]': 'variant()',
  },
})
export class MimiInputGroupButton {
  readonly variant = input<MimiInputGroupButtonVariant>('soft');
  readonly userClass = input('', { alias: 'class' });
  protected readonly type = inject(new HostAttributeToken('type'), { optional: true }) ?? 'button';
  protected readonly classes = computed(() =>
    cn(BUTTON_BASE, BUTTON_VARIANT[this.variant()], this.userClass()),
  );
}

/** Las piezas de Input Group, sin el campo: `<input mimiInput>` se importa de `input`. */
export const MimiInputGroupImports = [
  MimiInputGroup,
  MimiInputGroupText,
  MimiInputGroupButton,
] as const;
