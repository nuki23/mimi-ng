import { InputModalityDetector } from '@angular/cdk/a11y';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Menu, MenuItem } from '@angular/aria/menu';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Directive,
  ElementRef,
  InjectionToken,
  Injector,
  Renderer2,
  TemplateRef,
  ViewContainerRef,
  type WritableSignal,
  afterNextRender,
  booleanAttribute,
  computed,
  contentChild,
  effect,
  inject,
  input,
  isDevMode,
  model,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { cn } from '@/components/ui/utils/cn';
import { MimiListPill, listPillStyles } from '@/components/ui/utils/list-pill';
import {
  MIMI_OVERLAY_ANIMATION,
  MIMI_OVERLAY_FIT_CLASSES,
  MIMI_VIEWPORT_MARGIN,
} from '@/components/ui/utils/overlay';
import { MIMI_SHEET_LEVELS, type MimiSheetLevel } from '@/components/ui/utils/overlay-config';

/**
 * En la hoja, con un submenú abierto como nivel aparte: se esconde todo lo demás de ese
 * nivel (el anfitrión del submenú abierto lleva `data-level-open`). `!`: los ítems tienen
 * `display: contents` en línea.
 */
const SHEET_LEVEL_CLASSES = '[&[data-sheet-level]>:not([data-level-open])]:hidden!';

/*
 * Piezas compartidas de Dropdown Menu y Context Menu (prefijo de tokens `menu`, spec 13). Ítem de 32px, padding
 * 0 8px, gap 8px, columna de ícono de 16px, atajo en monoespaciada; etiqueta de grupo, separador,
 * checkbox, radio y submenú. Panel de 240px con padding de 4px.
 *
 * Teclado, foco, typeahead y submenús: @angular/aria/menu (decisión 4.3), solo por dentro. Cada
 * ítem pinta su `div ngMenuItem` con un `value` interno único; MimiMenuPanel traduce el
 * `itemSelected` de aria al ítem (MIMI_MENU_HOST). Nada de aria sale en la API pública.
 */

/** Separación entre un ítem y su submenú (la del diseño; la misma que en `panelClasses`). */
const SUB_OFFSET = 10;
/** Pausa que reinicia la búsqueda por letra (la de aria). */
const TYPEAHEAD_DELAY = 500;

let nextId = 0;

/**
 * Uso interno: el panel avisa al ítem elegido.
 * @internal No está en el índice; no forma parte de la API de Mimi.
 */
export interface MimiMenuHost {
  register(id: string, select: () => void): void;
  unregister(id: string): void;
  /** Se está buscando por letra: Espacio es parte del texto, no elige. */
  typing(event: KeyboardEvent): boolean;
}

/** @internal No está en el índice; no forma parte de la API de Mimi. */
export const MIMI_MENU_HOST = new InjectionToken<MimiMenuHost>('MimiMenuHost');

/**
 * Uso interno (no está en los Imports; se exporta porque el compilador lo exige): pinta el
 * contenido del usuario con el injector de este punto, dentro del `ngMenu`, para que los ítems
 * encuentren su menú. Hace lo mismo que NgTemplateOutlet con `injector`, sin @angular/common.
 * `mimiMenuOutletContext` llega al contenido como `let-x` (el dato de la fila en Context Menu).
 * @internal No está en el índice; no forma parte de la API de Mimi.
 */
@Directive({ selector: '[mimiMenuOutlet]' })
export class MimiMenuOutlet {
  readonly template = input.required<TemplateRef<unknown>>({ alias: 'mimiMenuOutlet' });
  readonly context = input<unknown>(undefined, { alias: 'mimiMenuOutletContext' });
  private readonly viewContainer = inject(ViewContainerRef);
  private readonly injector = inject(Injector);
  private readonly render = effect(() => {
    const template = this.template();
    const context = { $implicit: this.context() };
    untracked(() => {
      this.viewContainer.clear();
      this.viewContainer.createEmbeddedView(template, context, { injector: this.injector });
    });
  });
}

/**
 * Panel del menú y del submenú: fondo, borde, radio y sombra de la spec 13.
 * @internal No está en el índice; no forma parte de la API de Mimi.
 */
export const MIMI_MENU_PANEL_CLASSES = `${listPillStyles} mimi-list-shape flex flex-col p-[var(--mimi-list-padding,0.25rem)] outline-none rounded-[var(--mimi-menu-radius,var(--mimi-radius-panel,var(--mimi-list-panel-radius,var(--mimi-radius))))] border-[length:var(--mimi-border-width,1px)] border-[color:var(--mimi-menu-border,var(--mimi-border))] bg-[color:var(--mimi-menu-bg,var(--mimi-popover))] text-popover-foreground shadow-[shadow:var(--mimi-menu-shadow,var(--mimi-float-shadow,var(--mimi-shadow-popover)))] [--mimi-pill-bg:var(--mimi-menu-item-hover,var(--mimi-highlight-bg,var(--mimi-accent)))]`;

/**
 * Uso interno de Dropdown Menu y Context Menu (no está en los Imports): el `ngMenu` raíz con el
 * contenido del usuario. Reúne lo que aria no hace en un menú sin `ngMenuTrigger`:
 * avisa al ítem elegido y pide cerrar; Escape (aria detiene su propagación, así que se escucha en
 * el mismo elemento); Tab fuera del menú; y el foco inicial con Home/End, porque aria no tiene un
 * método público para enfocar el primer o el último ítem. Lleva la animación de entrada y salida.
 * @internal No está en el índice: Dropdown Menu y Context Menu lo importan desde `menu/menu`.
 */
@Component({
  selector: 'mimi-menu-panel',
  imports: [Menu, MimiListPill, MimiMenuOutlet],
  template: `
    <div
      ngMenu
      #panel
      [mimiListPill]="sheet() ? null : 'fade'"
      data-mimi-overlay-panel
      data-mimi-spring
      [id]="menuId()"
      [class]="classes()"
      [attr.aria-label]="label() || null"
      [attr.aria-labelledby]="label() ? null : labelledBy()"
      [attr.data-state]="state()"
      [attr.data-side]="side()"
      [attr.data-align]="align()"
      [attr.data-size]="size() ?? null"
      [attr.data-in-sheet]="sheet() ? '' : null"
      [attr.data-sheet-level]="sheet() && openLevels() ? '' : null"
      [attr.inert]="state() === 'closed' ? '' : null"
      [attr.data-nav]="nav()"
      (pointermove)="nav.set('pointer')"
      (itemSelected)="onItemSelected($event)"
      (keydown)="onKeydown($event)"
      (focusout)="onFocusOut($event)"
      (contextmenu)="onContextMenu($event)"
    >
      <ng-container [mimiMenuOutlet]="template()" [mimiMenuOutletContext]="context()" />
    </div>
  `,
  styles: MIMI_OVERLAY_ANIMATION,
  providers: [{ provide: MIMI_MENU_HOST, useExisting: MimiMenuPanel }],
  host: { style: 'display: contents', '[attr.class]': 'null' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MimiMenuPanel implements MimiMenuHost {
  private readonly injector = inject(Injector);

  readonly template = input.required<TemplateRef<unknown>>();
  /** Dato para el contenido (`let-x`). */
  readonly context = input<unknown>(undefined);
  readonly menuId = input.required<string>();
  readonly label = input('');
  /** id del elemento que nombra el menú, si no hay `label`. */
  readonly labelledBy = input<string | null | undefined>(null);
  readonly state = input<'open' | 'closed'>('open');
  readonly side = input<string | null>(null);
  readonly align = input<string | null>(null);
  /** Ítem enfocado al crearse. */
  readonly initialFocus = input<'first' | 'last'>('first');
  /** Un elemento al que el foco puede ir sin cerrar el menú (el trigger del Dropdown). */
  readonly focusExempt = input<Element | null | undefined>(null);
  /** El panel va en un overlay: el tamaño del disparador (`sm | md | lg`) llega por aquí. */
  readonly size = input<'sm' | 'md' | 'lg' | null>(null);
  readonly userClass = input('', { alias: 'class' });
  /** El menú va en la hoja del teléfono: los submenús se abren como un nivel aparte. */
  readonly sheet = input(false, { transform: booleanAttribute });
  /** Pide cerrar: `true` devuelve el foco (ítem elegido, Escape), `false` no (Tab). */
  readonly closeRequest = output<boolean>();

  /** Los niveles de la hoja, si el menú está dentro de una. */
  readonly levels = inject(MIMI_SHEET_LEVELS, { optional: true });
  /** Submenús abiertos como nivel directamente debajo de este menú. */
  readonly openLevels = signal(0);

  private readonly panel = viewChild.required<ElementRef<HTMLElement>>('panel');
  private readonly items = new Map<string, () => void>();

  private readonly modality = inject(InputModalityDetector);
  /**
   * Cómo se recorre el menú (y sus submenús, que van dentro): con el teclado o con el puntero. Con
   * el puntero, aria enfoca el ítem al pasar; si antes se usó el teclado, `focus-visible` seguiría
   * activo y el anillo saldría con el ratón: el anillo pide además `data-nav="keyboard"`.
   */
  protected readonly nav = signal<'keyboard' | 'pointer'>(
    this.modality.mostRecentModality === 'keyboard' ? 'keyboard' : 'pointer',
  );

  protected readonly classes = computed(() =>
    cn(
      MIMI_MENU_PANEL_CLASSES,
      'w-[var(--mimi-menu-width,15rem)] max-w-[calc(100vw_-_16px)]',
      MIMI_OVERLAY_FIT_CLASSES,
      this.userClass(),
      this.sheet() && SHEET_LEVEL_CLASSES,
    ),
  );

  /** El `div` del menú (para la animación de salida y el foco). */
  get element(): HTMLElement {
    return this.panel().nativeElement;
  }

  constructor() {
    this.modality.modalityDetected
      .pipe(takeUntilDestroyed())
      .subscribe((modality) => this.nav.set(modality === 'keyboard' ? 'keyboard' : 'pointer'));
    this.focusItem();
    // En captura: aria detiene la tecla en el menú (o el submenú) que la atiende.
    const stop = inject(Renderer2).listen(
      inject<ElementRef<HTMLElement>>(ElementRef).nativeElement,
      'keydown',
      (event: KeyboardEvent) => {
        if (event.key.length === 1 && event.key !== ' ') this.typedAt = event.timeStamp;
      },
      { capture: true },
    );
    inject(DestroyRef).onDestroy(stop);
  }

  /** Última letra de la búsqueda por letra. */
  private typedAt = -Infinity;

  typing(event: KeyboardEvent): boolean {
    return event.timeStamp - this.typedAt <= TYPEAHEAD_DELAY;
  }

  register(id: string, select: () => void): void {
    this.items.set(id, select);
  }

  unregister(id: string): void {
    this.items.delete(id);
  }

  /**
   * Enfoca el primer o el último ítem después del render: se le envía Home o End al `ngMenu`,
   * las teclas del patrón (la prueba «foco al abrir» del Dropdown avisa si aria cambia).
   */
  focusItem(target?: 'first' | 'last'): void {
    afterNextRender(
      {
        write: () => {
          if (this.state() !== 'open') return;
          const key = (target ?? this.initialFocus()) === 'last' ? 'End' : 'Home';
          this.element.dispatchEvent(
            new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }),
          );
        },
      },
      { injector: this.injector },
    );
  }

  protected onItemSelected(value: unknown): void {
    this.items.get(value as string)?.();
    this.closeRequest.emit(true);
  }

  /** Escape en el menú raíz. En un submenú lo maneja aria (cierra solo el submenú). */
  protected onKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape' && !event.altKey && !event.ctrlKey && !event.metaKey) {
      event.preventDefault();
      this.closeRequest.emit(true);
    }
  }

  /** Tab (o el foco que sale del menú por otro camino) cierra sin mover el foco. */
  protected onFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget as Node | null;
    if (!next || this.element.contains(next) || next === this.focusExempt()) return;
    // Dentro de la hoja del teléfono, Tab va a la X o a las anclas de la trampa de foco del
    // CDK (hermanas del contenedor, dentro de su panel): sigue en el diálogo, no cierra. El panel
    // (`.mimi-sheet-pane`) contiene las dos; el marco (`[data-mimi-sheet]`) no contiene las anclas
    // (por eso Tab cerraba la hoja en Chrome: `closest` con los dos selectores daba el marco).
    if (this.element.closest('.mimi-sheet-pane')?.contains(next)) return;
    this.closeRequest.emit(false);
  }

  /** Clic derecho dentro del menú: ni el menú del navegador ni otro menú contextual de fuera. */
  protected onContextMenu(event: MouseEvent): void {
    event.preventDefault();
    event.stopPropagation();
  }
}

/**
 * Tono de un ítem: un subconjunto de la lista común (spec 4, «Variante y tono»). Sin `tone`, el
 * color normal del menú; no hay un valor «por defecto» con nombre.
 */
export type MimiMenuItemTone = 'danger';

/** Sin tono: activo (puntero o teclado) con fondo; deshabilitado, solo con el foco de teclado. */
const NO_TONE = [
  'text-popover-foreground',
  'not-aria-disabled:data-[active=true]:bg-[color:var(--mimi-pill-paint,var(--mimi-pill-bg))]',
  'aria-disabled:focus-visible:bg-[color:var(--mimi-pill-bg)]',
  'aria-expanded:bg-[color:var(--mimi-pill-paint,var(--mimi-pill-bg))]',
];

// La píldora (o el propio ítem, sin deslizamiento) toma de aquí su color.
const DANGER = [
  'text-[color:var(--mimi-menu-danger,var(--mimi-destructive-soft-foreground))]',
  '[--mimi-pill-bg:var(--mimi-menu-danger-hover,var(--mimi-destructive-soft))]',
  'not-aria-disabled:data-[active=true]:bg-[color:var(--mimi-pill-paint,var(--mimi-pill-bg))]',
  'aria-disabled:focus-visible:bg-[color:var(--mimi-menu-danger-hover,var(--mimi-destructive-soft))]',
];

const MENU_ITEM_BASE = [
  'relative flex h-[var(--mimi-menu-item-h,var(--mimi-menu-item-height,32px))] shrink-0 cursor-pointer items-center gap-2 px-[var(--mimi-list-item-px,var(--mimi-list-px,0.5rem))] text-[length:var(--mimi-menu-text,0.875rem)] outline-none select-none',
  'rounded-[var(--mimi-menu-item-radius,var(--mimi-radius-option,var(--mimi-list-radius,var(--mimi-radius-sm))))]',
  'transition-[background-color] duration-[calc(120ms*var(--mimi-motion-scale,1))] ease-[ease] active:scale-(--mimi-press-scale)',
  'data-[active=true]:bg-[image:var(--mimi-hover-pattern,none)] data-[active=true]:[background-size:var(--mimi-pattern-size,auto)]',
  // Deshabilitado: se atenúa lo de dentro, no el ítem: el anillo del foco se ve entero.
  'aria-disabled:cursor-not-allowed aria-disabled:[&>span,&>mimi-menu-sub-trigger>span]:opacity-[var(--mimi-disabled-opacity,0.5)] aria-disabled:active:scale-100',
  // El ítem con el foco de teclado (22/11/2026): un anillo interior con el color del foco, además
  // del fondo suave (1,1:1 a 1,2:1 frente al panel; WCAG 1.4.11 y 2.4.7 piden 3:1). Los ítems
  // reciben el foco (foco itinerante): `focus-visible`, y `data-nav="keyboard"` del panel para que
  // no salga al pasar el ratón después de usar el teclado.
  'in-data-[nav=keyboard]:focus-visible:shadow-[shadow:inset_0_0_0_var(--mimi-ring-width-here,calc(var(--mimi-focus-ring-width,3px)_-_1px))_var(--mimi-ring-here,var(--mimi-ring))]',
  // En alto contraste el navegador quita la sombra: un contorno.
  'forced-colors:in-data-[nav=keyboard]:focus-visible:[outline:2px_solid_Highlight] forced-colors:outline-offset-[-2px]',
];

/**
 * Clases de un ítem de menú (también checkbox, radio y el disparador de un submenú).
 * @internal No está en el índice; no forma parte de la API de Mimi.
 */
export function menuItemVariants({ tone }: { tone?: MimiMenuItemTone } = {}): string {
  return cn(MENU_ITEM_BASE, tone === 'danger' ? DANGER : NO_TONE);
}

/** Columna de ícono (14 / 16 / 18 px). El check del checkbox va en `foreground`; los íconos, en muted. */
const ICON_COLUMN =
  'inline-flex w-[var(--mimi-list-icon,1rem)] shrink-0 justify-center [&_svg]:size-[var(--mimi-list-icon,1rem)] [&_svg]:shrink-0';
const ICON_TONE = {
  muted: 'text-muted-foreground',
  checked: 'text-foreground',
  danger: 'text-[color:var(--mimi-menu-danger,var(--mimi-destructive-soft-foreground))]',
};
const LABEL = 'min-w-0 flex-1 truncate';
const SHORTCUT =
  'font-mono text-[0.71875rem] tracking-[.06em] text-[color:var(--mimi-menu-shortcut,var(--mimi-highlight-muted,var(--mimi-muted-foreground)))]';

/** Registra el ítem en el menú raíz y devuelve el `value` interno de su `ngMenuItem` (único). */
function registerMenuItem(select: () => void): string {
  const host = inject(MIMI_MENU_HOST);
  const value = `mimi-menu-item-${nextId++}`;
  host.register(value, select);
  inject(DestroyRef).onDestroy(() => host.unregister(value));
  return value;
}

/** Texto del typeahead: `textValue` o, si no hay, el texto del ítem sin el atajo. */
function menuSearchTerm(
  textValue: () => string,
  label: () => ElementRef<HTMLElement> | undefined,
): () => string {
  const text = signal('');
  afterNextRender({ read: () => text.set(label()?.nativeElement.textContent?.trim() ?? '') });
  return computed(() => textValue() || text());
}

/**
 * Ítem de menú: `<mimi-menu-item (selected)="…">Ajustes</mimi-menu-item>`. Un `svg` (o un
 * elemento con `mimiMenuIcon`) va a la columna de ícono; `shortcut` muestra el atajo a la derecha.
 */
@Component({
  selector: 'mimi-menu-item',
  imports: [MenuItem],
  template: `
    <div
      ngMenuItem
      [value]="value"
      [disabled]="disabled()"
      [searchTerm]="searchTerm()"
      [class]="classes()"
      [attr.data-tone]="tone()"
      [attr.data-disabled]="disabled() ? '' : null"
    >
      <span aria-hidden="true" data-slot="menu-icon" [class]="iconClasses()"
        ><ng-content select="svg,[mimiMenuIcon]"
      /></span>
      <span #label [class]="labelClasses"><ng-content /></span>
      @if (shortcut()) {
        <span [class]="shortcutClasses">{{ shortcut() }}</span>
      }
    </div>
  `,
  host: { style: 'display: contents', '[attr.class]': 'null' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MimiMenuItem {
  /** `danger` para acciones destructivas (texto y hover en rojo suave). Sin él, el color normal. */
  readonly tone = input<MimiMenuItemTone>();
  /** Atajo de teclado que se muestra (solo texto: no registra el atajo). */
  readonly shortcut = input('');
  /** No se puede elegir (recibe el foco, como pide el patrón de menú). */
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Texto para la búsqueda por teclado, si el contenido no es solo texto. */
  readonly textValue = input('');
  /** Clases del ítem, mezcladas con `cn()` (gana la del usuario). */
  readonly userClass = input('', { alias: 'class' });
  /** Se eligió el ítem (clic, Enter o Espacio). El menú se cierra. */
  readonly selected = output<void>();

  private readonly label = viewChild<ElementRef<HTMLElement>>('label');
  protected readonly value = registerMenuItem(() => this.selected.emit());
  protected readonly searchTerm = menuSearchTerm(this.textValue, this.label);

  protected readonly classes = computed(() =>
    cn(menuItemVariants({ tone: this.tone() }), this.userClass()),
  );
  protected readonly iconClasses = computed(() =>
    cn(ICON_COLUMN, this.tone() === 'danger' ? ICON_TONE.danger : ICON_TONE.muted),
  );
  protected readonly labelClasses = LABEL;
  protected readonly shortcutClasses = SHORTCUT;
}

/**
 * Ítem con casilla: `<mimi-menu-checkbox-item [(checked)]="…">`. Al marcarlo con el puntero o con
 * Enter, el menú se cierra; con Espacio sigue abierto, para marcar varias (APG, «Menu»).
 */
@Component({
  selector: 'mimi-menu-checkbox-item',
  imports: [MenuItem],
  template: `
    <div
      ngMenuItem
      role="menuitemcheckbox"
      (keydown)="onKeydown($event)"
      [value]="value"
      [disabled]="disabled()"
      [searchTerm]="searchTerm()"
      [class]="classes()"
      [attr.aria-checked]="checked()"
      [attr.data-state]="checked() ? 'checked' : 'unchecked'"
      [attr.data-disabled]="disabled() ? '' : null"
    >
      <span aria-hidden="true" data-slot="menu-mark" [class]="iconClasses">
        @if (checked()) {
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M20 6 9 17l-5-5" />
          </svg>
        }
      </span>
      <span #label [class]="labelClasses"><ng-content /></span>
      @if (shortcut()) {
        <span [class]="shortcutClasses">{{ shortcut() }}</span>
      }
    </div>
  `,
  host: { style: 'display: contents', '[attr.class]': 'null' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MimiMenuCheckboxItem {
  /** Marcado o no. Admite `[(checked)]`. */
  readonly checked = model(false);
  readonly shortcut = input('');
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly textValue = input('');
  readonly userClass = input('', { alias: 'class' });

  private readonly label = viewChild<ElementRef<HTMLElement>>('label');
  private readonly menu = inject(MIMI_MENU_HOST);
  protected readonly value = registerMenuItem(() => this.checked.update((checked) => !checked));
  protected readonly searchTerm = menuSearchTerm(this.textValue, this.label);

  /** Espacio marca sin cerrar: se atiende aquí, antes de que aria elija el ítem. */
  protected onKeydown(event: KeyboardEvent): void {
    if (event.key !== ' ' || event.altKey || event.ctrlKey || event.metaKey) return;
    if (this.disabled() || this.menu.typing(event)) return;
    event.preventDefault();
    event.stopPropagation();
    if (!event.repeat) this.checked.update((checked) => !checked);
  }

  protected readonly classes = computed(() => cn(menuItemVariants(), this.userClass()));
  protected readonly iconClasses = cn(ICON_COLUMN, ICON_TONE.checked);
  protected readonly labelClasses = LABEL;
  protected readonly shortcutClasses = SHORTCUT;
}

/**
 * Grupo de opciones excluyentes: `<mimi-menu-radio-group [(value)]="orden">` con
 * `<mimi-menu-radio-item value="…">`, con un punto en la columna del ícono (spec 13).
 */
@Component({
  selector: 'mimi-menu-radio-group',
  template: '<ng-content />',
  host: { role: 'group', '[attr.aria-label]': 'ariaLabel() || null', '[class]': 'classes()' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MimiMenuRadioGroup {
  /** Valor de la opción marcada. Admite `[(value)]`. */
  readonly value = model<unknown>(undefined);
  /** Nombre accesible del grupo (`aria-label`). */
  readonly ariaLabel = input<string>(undefined, { alias: 'aria-label' });
  readonly userClass = input('', { alias: 'class' });
  protected readonly classes = computed(() => cn('flex flex-col', this.userClass()));
}

/** Opción de un `mimi-menu-radio-group`: punto en la columna del ícono si está marcada. */
@Component({
  selector: 'mimi-menu-radio-item',
  imports: [MenuItem],
  template: `
    <div
      ngMenuItem
      role="menuitemradio"
      [value]="value"
      [disabled]="disabled()"
      [searchTerm]="searchTerm()"
      [class]="classes()"
      [attr.aria-checked]="checked()"
      [attr.data-state]="checked() ? 'checked' : 'unchecked'"
      [attr.data-disabled]="disabled() ? '' : null"
    >
      <span aria-hidden="true" data-slot="menu-mark" [class]="iconClasses">
        @if (checked()) {
          <svg viewBox="0 0 24 24" class="size-2! fill-current">
            <circle cx="12" cy="12" r="10" />
          </svg>
        }
      </span>
      <span #label [class]="labelClasses"><ng-content /></span>
    </div>
  `,
  host: { style: 'display: contents', '[attr.class]': 'null' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MimiMenuRadioItem {
  private readonly group = inject(MimiMenuRadioGroup, { optional: true });
  /** Valor de esta opción. */
  readonly option = input.required<unknown>({ alias: 'value' });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly textValue = input('');
  readonly userClass = input('', { alias: 'class' });

  private readonly label = viewChild<ElementRef<HTMLElement>>('label');
  protected readonly value = registerMenuItem(() => this.group?.value.set(this.option()));
  protected readonly searchTerm = menuSearchTerm(this.textValue, this.label);

  protected readonly checked = computed(() => this.group?.value() === this.option());
  protected readonly classes = computed(() => cn(menuItemVariants(), this.userClass()));
  protected readonly iconClasses = cn(ICON_COLUMN, 'items-center', ICON_TONE.checked);
  protected readonly labelClasses = LABEL;

  constructor() {
    if (isDevMode() && !this.group) {
      console.warn('[Mimi] Menu: pon <mimi-menu-radio-item> dentro de un <mimi-menu-radio-group>.');
    }
  }
}

/** Etiqueta de un grupo de ítems (como «Cuenta» o «Vista» en el diseño). */
@Component({
  selector: 'mimi-menu-label',
  template: '<ng-content />',
  host: { role: 'presentation', '[class]': 'classes()' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MimiMenuLabel {
  readonly userClass = input('', { alias: 'class' });
  protected readonly classes = computed(() =>
    cn(
      'block px-[var(--mimi-list-item-px,var(--mimi-list-px,0.5rem))] pt-1.5 pb-1 font-[family-name:var(--mimi-font-label,revert-layer)] text-[0.6875rem] font-semibold tracking-[.05em] text-muted-foreground uppercase',
      this.userClass(),
    ),
  );
}

/** Línea entre grupos de ítems. */
@Component({
  selector: 'mimi-menu-separator',
  template: '',
  host: { role: 'separator', '[class]': 'classes()' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MimiMenuSeparator {
  readonly userClass = input('', { alias: 'class' });
  protected readonly classes = computed(() =>
    cn(
      '-mx-[var(--mimi-list-padding,0.25rem)] my-[var(--mimi-list-padding,0.25rem)] block h-px bg-border',
      this.userClass(),
    ),
  );
}

/** Texto e ícono del ítem que abre un submenú (dentro de `mimi-menu-sub`). */
@Component({
  selector: 'mimi-menu-sub-trigger',
  template: `
    <span aria-hidden="true" data-slot="menu-icon" [class]="iconClasses"
      ><ng-content select="svg,[mimiMenuIcon]"
    /></span>
    <span #label [class]="labelClasses"><ng-content /></span>
  `,
  host: { style: 'display: contents', '[attr.class]': 'null' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MimiMenuSubTrigger {
  /** No abre el submenú. */
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Texto para la búsqueda por teclado, si el contenido no es solo texto. */
  readonly textValue = input('');
  /** Clases del ítem, mezcladas con `cn()`. */
  readonly userClass = input('', { alias: 'class' });

  readonly label = viewChild<ElementRef<HTMLElement>>('label');
  protected readonly iconClasses = cn(ICON_COLUMN, ICON_TONE.muted);
  protected readonly labelClasses = LABEL;
}

/** Contenido del submenú: `<ng-template mimiMenuSubContent>` dentro de `mimi-menu-sub`. */
@Directive({ selector: 'ng-template[mimiMenuSubContent]' })
export class MimiMenuSubContent {
  readonly templateRef = inject(TemplateRef);
}

/**
 * Submenú: un `mimi-menu-sub-trigger` y su `<ng-template mimiMenuSubContent>`. Se abre con el
 * puntero, con Enter, Espacio o →, y se cierra con ← o Escape (el foco vuelve a su ítem). Va a
 * 10px del ítem; si no cabe a la derecha, pasa a la izquierda. En la hoja del teléfono, es
 * un nivel aparte: ocupa la hoja, con «Atrás» y su título en la cabecera.
 */
@Component({
  selector: 'mimi-menu-sub',
  imports: [Menu, MenuItem, MimiListPill, MimiMenuOutlet],
  template: `
    <div
      ngMenuItem
      [value]="value"
      [submenu]="menu"
      [attr.id]="triggerId"
      [disabled]="trigger()?.disabled() ?? false"
      [searchTerm]="searchTerm()"
      [class]="itemClasses()"
      [attr.data-disabled]="trigger()?.disabled() ? '' : null"
    >
      <ng-content select="mimi-menu-sub-trigger" />
      <span aria-hidden="true" class="inline-flex text-muted-foreground">
        <svg
          class="size-3.5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="m9 18 6-6-6-6" />
        </svg>
      </span>
    </div>
    <div
      ngMenu
      #menu="ngMenu"
      #panel
      [mimiListPill]="inSheet() ? null : 'fade'"
      data-mimi-overlay-panel
      data-mimi-spring
      [id]="menuId"
      [hidden]="!menu.visible()"
      [attr.aria-labelledby]="triggerId"
      [attr.data-state]="menu.visible() ? 'open' : 'closed'"
      [attr.data-side]="side()"
      [attr.data-in-sheet]="inSheet() ? '' : null"
      [attr.data-sheet-level]="inSheet() && openLevels() ? '' : null"
      [style.translate]="shiftY() ? '0 ' + -shiftY() + 'px' : null"
      [style.position]="floating() ? 'fixed' : null"
      [style.left.px]="floating()?.left"
      [style.top.px]="floating()?.top"
      [style.right]="floating() ? 'auto' : null"
      [class]="panelClasses()"
    >
      @if (content(); as content) {
        <ng-container [mimiMenuOutlet]="content.templateRef" />
      }
    </div>
  `,
  styles: MIMI_OVERLAY_ANIMATION,
  host: { class: 'relative block', '[attr.data-level-open]': 'levelOpen() ? "" : null' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MimiMenuSub {
  /** Clases del panel del submenú, mezcladas con `cn()`. */
  readonly userClass = input('', { alias: 'class' });

  protected readonly trigger = contentChild(MimiMenuSubTrigger, { descendants: false });
  protected readonly content = contentChild(MimiMenuSubContent, { descendants: false });
  private readonly menu = viewChild(Menu);
  private readonly item = viewChild(MenuItem);
  private readonly panel = viewChild.required<ElementRef<HTMLElement>>('panel');

  /** El menú raíz (dice si va en la hoja) y el submenú que contiene a este, si hay. */
  private readonly root = inject(MimiMenuPanel, { optional: true });
  private readonly parentSub = inject(MimiMenuSub, { optional: true, skipSelf: true });
  /** Submenús abiertos como nivel directamente debajo de este. */
  readonly openLevels = signal(0);
  /** Abierto como nivel de la hoja. */
  protected readonly levelOpen = signal(false);
  private level: MimiSheetLevel | null = null;

  protected readonly value = `mimi-menu-sub-${nextId++}`;
  protected readonly triggerId = `${this.value}-trigger`;
  protected readonly menuId = `${this.value}-menu`;

  /** Lado en el que se abre: derecha, o izquierda si no cabe. */
  protected readonly side = signal<'right' | 'left'>('right');
  /** Cuánto sube el panel para no salir por abajo de la pantalla. */
  protected readonly shiftY = signal(0);
  /**
   * Un menú que se desplaza por dentro recorta lo que sobresale: el submenú sale con posición fija
   * (`left` y `top` respecto a su bloque contenedor).
   */
  protected readonly floating = signal<{ left: number; top: number } | null>(null);
  /**
   * Dentro de la hoja del teléfono: el submenú es un nivel aparte, que ocupa la hoja (al
   * lado no cabe en 360 px y quedaba fuera de la pantalla).
   */
  protected readonly inSheet = computed(() => !!this.root?.sheet());
  private readonly hostElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  private readonly labelText = signal('');
  protected readonly searchTerm = computed(() => this.trigger()?.textValue() || this.labelText());

  protected readonly itemClasses = computed(() =>
    cn(menuItemVariants(), this.trigger()?.userClass(), this.levelOpen() && 'hidden!'),
  );
  protected readonly panelClasses = computed(() =>
    cn(
      MIMI_MENU_PANEL_CLASSES,
      // El primer ítem, a la altura del que lo abre: el relleno del panel y su borde, hacia arriba.
      'absolute top-[calc(var(--mimi-list-padding,0.25rem)_*_-1_-_1px)] z-10 w-[200px] cursor-default',
      'data-[side=right]:left-[calc(100%_+_10px)] data-[side=left]:right-[calc(100%_+_10px)]',
      // Más alto que la ventana: se desplaza por dentro (`place`).
      'max-h-[calc(100dvh_-_16px)] data-full:overflow-y-auto data-full:overscroll-contain',
      this.userClass(),
      this.inSheet() && [
        'static z-auto m-0 max-h-none w-auto border-0 bg-transparent p-0 shadow-none',
        SHEET_LEVEL_CLASSES,
      ],
    ),
  );

  constructor() {
    afterNextRender({
      read: () => {
        this.labelText.set(this.trigger()?.label()?.nativeElement.textContent?.trim() ?? '');
      },
    });
    // En la hoja: abrir el submenú es entrar en un nivel; cerrarlo (Atrás, ←, Escape), salir.
    const levelInjector = inject(Injector);
    effect(() => {
      // `expanded` del ítem, no `visible` del menú: este vale `true` un momento al crearse.
      const open = this.inSheet() && this.item()?.expanded() === true;
      untracked(() => (open ? this.enterLevel(levelInjector) : this.leaveLevel(levelInjector)));
    });
    inject(DestroyRef).onDestroy(() => this.leaveLevel(null));
    this.blockHoverInSheet();
    // Al abrir: a la derecha; si no cabe, a la izquierda. Sube si sale por abajo.
    const injector = inject(Injector);
    effect((onCleanup) => {
      if (!this.menu()?.visible()) return;
      untracked(() => {
        this.side.set('right');
        this.shiftY.set(0);
        this.floating.set(null);
      });
      afterNextRender({ read: () => this.place() }, { injector });
      // Con posición fija no sigue solo a su ítem cuando el menú de fuera se desplaza.
      const outer = untracked(() => this.root?.element);
      const follow = () => this.floating() && this.place();
      outer?.addEventListener('scroll', follow, { capture: true, passive: true });
      onCleanup(() => outer?.removeEventListener('scroll', follow, { capture: true }));
    });
  }

  /** El menú o submenú que contiene a este (cuenta sus niveles abiertos). */
  private parentLevels(): { openLevels: WritableSignal<number> } | null {
    return this.parentSub ?? this.root;
  }

  private enterLevel(injector: Injector): void {
    const levels = this.root?.levels;
    if (this.level || !levels) return;
    this.level = { title: this.searchTerm(), back: () => this.item()?.close() };
    levels.push(this.level);
    this.levelOpen.set(true);
    this.parentLevels()?.openLevels.update((n) => n + 1);
    // Con el dedo, aria abre sin mover el foco (y el ítem del submenú se esconde): al primero.
    afterNextRender(
      {
        write: () => {
          if (!this.panel().nativeElement.contains(this.hostElement.ownerDocument.activeElement)) {
            this.item()?.open();
          }
        },
      },
      { injector },
    );
  }

  private leaveLevel(injector: Injector | null): void {
    const level = this.level;
    if (!level) return;
    this.level = null;
    this.root?.levels?.remove(level);
    this.levelOpen.set(false);
    this.parentLevels()?.openLevels.update((n) => Math.max(0, n - 1));
    if (!injector) return;
    // El foco vuelve al ítem del submenú, que se vuelve a ver después de este render.
    afterNextRender(
      { write: () => this.item()?.element.focus({ preventScroll: true }) },
      { injector },
    );
  }

  /**
   * En la hoja, el puntero no abre ni cierra el submenú al pasar (sí al tocar o hacer clic): aria
   * lo abre al pasar por su ítem y lo cierra al salir del menú raíz (hacia «Atrás», por ejemplo).
   * Se detienen esos eventos en la captura, antes de llegar a aria.
   */
  private blockHoverInSheet(): void {
    const host = this.hostElement;
    const stopOver = (event: Event) => {
      if (this.inSheet() && this.item()?.element.contains(event.target as Node)) {
        event.stopPropagation();
      }
    };
    const stopOut = (event: Event) => {
      if (this.inSheet() && this.panel().nativeElement.contains(event.target as Node)) {
        event.stopPropagation();
      }
    };
    // El foco que sale del nivel hacia la cabecera de la hoja («Atrás», la X) o las anclas de la
    // trampa de foco no es salir del submenú: aria lo cerraría (a11y H4). Con eso, Tab llega a
    // «Atrás» y tocarlo vuelve con el foco en el ítem del submenú.
    const stopFocusOut = (event: Event) => {
      const next = (event as FocusEvent).relatedTarget as Node | null;
      if (!this.inSheet() || !this.levelOpen() || !next) return;
      if (this.root?.element.contains(next)) return;
      if (this.root?.element.closest('.mimi-sheet-pane')?.contains(next)) event.stopPropagation();
    };
    host.addEventListener('mouseover', stopOver, true);
    host.addEventListener('mouseout', stopOut, true);
    host.addEventListener('focusout', stopFocusOut, true);
    inject(DestroyRef).onDestroy(() => {
      host.removeEventListener('mouseover', stopOver, true);
      host.removeEventListener('mouseout', stopOut, true);
      host.removeEventListener('focusout', stopFocusOut, true);
    });
  }

  private place(): void {
    const panel = this.panel().nativeElement;
    const view = panel.ownerDocument.defaultView;
    if (!view || panel.hidden || this.inSheet()) return;
    const rect = panel.getBoundingClientRect();
    if (rect.width === 0) return;
    const lowest = view.innerHeight - MIMI_VIEWPORT_MARGIN;
    panel.toggleAttribute('data-full', panel.scrollHeight > panel.clientHeight + 1);
    if (this.hostElement.parentElement?.closest('[data-full]')) {
      this.float(panel, rect, view.innerWidth, lowest);
      return;
    }
    if (rect.right > view.innerWidth - MIMI_VIEWPORT_MARGIN) this.side.set('left');
    const below = rect.bottom - lowest;
    if (below > 0) this.shiftY.set(Math.min(below, Math.max(rect.top - MIMI_VIEWPORT_MARGIN, 0)));
  }

  /** Al lado de su ítem, con posición fija y dentro de la ventana. */
  private float(panel: HTMLElement, rect: DOMRect, width: number, lowest: number): void {
    const item = this.hostElement.getBoundingClientRect();
    const right = item.right + SUB_OFFSET + rect.width <= width - MIMI_VIEWPORT_MARGIN;
    const left = right ? item.right + SUB_OFFSET : item.left - SUB_OFFSET - rect.width;
    const top = Math.max(Math.min(item.top - 5, lowest - rect.height), MIMI_VIEWPORT_MARGIN);
    // El bloque contenedor no siempre es la ventana (el panel del CDK lleva `transform`): se mide.
    const { cssText } = panel.style;
    Object.assign(panel.style, { position: 'fixed', left: '0', top: '0', right: 'auto' });
    const base = panel.getBoundingClientRect();
    panel.style.cssText = cssText;
    this.side.set(right ? 'right' : 'left');
    this.floating.set({ left: left - base.left, top: top - base.top });
  }
}

/** Los ítems que traen `MimiDropdownMenuImports` y `MimiContextMenuImports`. */
export const MimiMenuItemsImports = [
  MimiMenuItem,
  MimiMenuCheckboxItem,
  MimiMenuRadioGroup,
  MimiMenuRadioItem,
  MimiMenuLabel,
  MimiMenuSeparator,
  MimiMenuSub,
  MimiMenuSubTrigger,
  MimiMenuSubContent,
] as const;
