import {
  DestroyRef,
  Directive,
  ElementRef,
  NgZone,
  afterNextRender,
  effect,
  inject,
  input,
} from '@angular/core';
import { pillStyles } from '@/components/ui/utils/pill';

/**
 * Las clases del contenedor de una lista con píldora: de él salen las medidas, y la píldora queda
 * por encima de su fondo y por debajo de los ítems. Con `initial`, una lista sin píldora dentro de
 * otra que la tiene (un Tree deshabilitado en un Sidebar) no hereda su fondo apagado.
 */
export const listPillStyles =
  'relative isolate [--mimi-pill-paint:initial] [--mimi-pill-edge:initial]';

/**
 * El fondo de un ítem resaltado (el puntero o el teclado) de una lista de `data-active`. Con la
 * píldora puesta es transparente (lo pinta ella); sin deslizamiento lo pinta el ítem. El color sale
 * de `--mimi-pill-bg` (el token del componente) o del tema.
 */
export const listItemActiveStyles =
  'data-[active=true]:bg-[image:var(--mimi-hover-pattern,none)] data-[active=true]:[background-size:var(--mimi-pattern-size,auto)] data-[active=true]:bg-[color:var(--mimi-pill-paint,var(--mimi-pill-bg,var(--mimi-highlight-bg,var(--mimi-accent))))] data-[active=true]:shadow-[shadow:var(--mimi-pill-edge,var(--mimi-highlight-shadow,0_0_transparent))]';

/**
 * El ítem elegido (`aria-selected`): el texto en el color de lo elegido y, sin píldora, su fondo. Un
 * tema que lo pinta de un color sólido pone `--mimi-selected-over` (su fondo también con el puntero
 * encima) y `--mimi-selected-muted` (los textos tenues y el anillo del foco de dentro). Si además le
 * pone un borde (`--mimi-selected-shadow`), `--mimi-selected-ring-width` hace el anillo más grueso
 * que él: si no, el foco solo cambiaría el color del borde.
 */
export const listItemSelectedStyles =
  'aria-selected:data-[active=true]:bg-[color:var(--mimi-selected-over,var(--mimi-pill-paint,var(--mimi-pill-bg,var(--mimi-highlight-bg,var(--mimi-accent)))))] aria-selected:[--mimi-hover-pattern:none] aria-selected:[--mimi-ring-here:var(--mimi-selected-muted)] aria-selected:[--mimi-ring-width-here:var(--mimi-selected-ring-width)] aria-selected:[--mimi-primary-text:var(--mimi-selected-muted)] aria-selected:[--mimi-muted-here:var(--mimi-selected-muted)] aria-selected:bg-[color:var(--mimi-pill-paint,var(--mimi-selected-bg,transparent))] aria-selected:font-[weight:var(--mimi-selected-font-weight,inherit)] aria-selected:text-[color:var(--mimi-selected-fg,inherit)] aria-selected:shadow-[shadow:var(--mimi-pill-edge,var(--mimi-selected-shadow,0_0_transparent))]';

const PILL =
  '-z-10 bg-[color:var(--mimi-pill-bg,var(--mimi-highlight-bg,var(--mimi-accent)))] shadow-[shadow:var(--mimi-highlight-shadow,0_0_transparent)] data-[selected]:bg-[color:var(--mimi-pill-selected,var(--mimi-selected-bg,var(--mimi-accent)))] data-[selected]:shadow-[shadow:var(--mimi-selected-shadow,0_0_transparent)]';

const ITEM =
  '[role="option"], [role^="menuitem"], [role="gridcell"], [role="treeitem"], [mimiSidebarItem], button[data-kind="tool"]';
/**
 * Lo elegido: en una lista, `aria-selected`; en un grupo de radios de un menú, `aria-checked`; en
 * una navegación (Sidebar), la página actual; en un árbol, también una rama con `data-selected`; en
 * una Toolbar, la herramienta activa.
 */
const SELECTED =
  '[aria-selected="true"], [role="treeitem"][data-selected], [role="menuitemradio"][aria-checked="true"], [mimiSidebarItem]:is([aria-current="page"], [aria-current="true"]), button[data-kind="tool"][data-state="active"]';
/** Lo que tiene un menú abierto. Una rama de un árbol o una sección desplegada no cuentan. */
const OPEN = '[aria-haspopup][aria-expanded="true"]';

/**
 * `return`: al salir vuelve a lo elegido. `fade`: se desvanece (acciones). `active`: se queda en el
 * activo, el que ejecuta Enter (Command). `selected`: solo va de un elegido a otro, sin seguir al
 * puntero (Toolbar).
 */
export type MimiListPillMode = 'return' | 'fade' | 'active' | 'selected';

/**
 * La píldora de una lista: sigue al puntero y al teclado y, al salir, vuelve a lo elegido
 * (`return`) o se desvanece (`fade`). Va en el contenedor de los ítems (`option`, `menuitem*`,
 * `gridcell` o `treeitem`, o los de Sidebar), junto con `listPillStyles`. Con `null` no hay píldora.
 *
 * Es solo pintura (`aria-hidden`): lo elegido y lo activo los dicen los atributos de los ítems. Si
 * `--mimi-highlight-motion` es 0 o el sistema pide reducir el movimiento no se crea, y cada ítem
 * pinta su propio fondo. Corre fuera de la detección de cambios.
 */
@Directive({ selector: '[mimiListPill]' })
export class MimiListPill {
  readonly mode = input<MimiListPillMode | null>('return', { alias: 'mimiListPill' });

  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private pill: HTMLElement | null = null;
  private hovered: Element | null = null;
  private shown = false;
  /** El ítem en el que está y sus medidas de entonces. */
  private placed: Element | null = null;
  private place = '';

  constructor() {
    const { element } = this;
    const zone = inject(NgZone);
    let changes: MutationObserver | undefined;
    let sizes: ResizeObserver | undefined;
    let ready = false;
    const update = () => {
      this.update();
      // Lo que acaba de escribir en su propia píldora no cuenta como un cambio de la lista.
      changes?.takeRecords();
    };
    const over = (event: PointerEvent) => {
      this.hovered = event.pointerType === 'touch' ? null : this.itemOf(event.target);
      update();
    };
    const leave = () => {
      this.hovered = null;
      update();
    };

    afterNextRender({
      read: () =>
        zone.runOutsideAngular(() => {
          element.addEventListener('pointerover', over);
          element.addEventListener('pointerleave', leave);
          element.addEventListener('keydown', leave);
          element.addEventListener('focusin', update);
          element.addEventListener('focusout', update);
          if (typeof MutationObserver !== 'undefined') {
            changes = new MutationObserver(update);
            changes.observe(element, {
              subtree: true,
              childList: true,
              attributeFilter: [
                'data-active',
                'data-nav',
                'data-selected',
                'data-state',
                'aria-selected',
                'aria-checked',
                'aria-current',
                'aria-expanded',
                'hidden',
              ],
            });
            // Y el tema (claro u oscuro) cambia los colores que copia de su ítem.
            changes.observe(element.ownerDocument.documentElement, { attributes: true });
          }
          if (typeof ResizeObserver !== 'undefined') {
            sizes = new ResizeObserver(update);
            sizes.observe(element);
          }
          ready = true;
          update();
        }),
    });
    effect(() => {
      this.mode();
      if (ready) update();
    });
    inject(DestroyRef).onDestroy(() => {
      changes?.disconnect();
      sizes?.disconnect();
      element.removeEventListener('pointerover', over);
      element.removeEventListener('pointerleave', leave);
      element.removeEventListener('keydown', leave);
      element.removeEventListener('focusin', update);
      element.removeEventListener('focusout', update);
    });
  }

  /** El ítem de esta lista (no el de una lista de dentro) en el que está `target`. */
  private itemOf(target: EventTarget | null): Element | null {
    const item = (target as Element | null)?.closest?.(ITEM);
    return item && this.owns(item) ? item : null;
  }

  private owns(item: Element): boolean {
    return item.closest('[data-list-pill]') === this.element;
  }

  private find(state: string): Element | null {
    for (const item of this.element.querySelectorAll(state)) {
      if (item.matches(ITEM) && this.owns(item)) return item;
    }
    return null;
  }

  /** Dónde va la píldora, o `null` si no se ve. */
  private target(): Element | null {
    const nav = this.element.closest('[data-nav]')?.getAttribute('data-nav');
    if (this.mode() === 'active') return this.find('[data-active="true"]');
    if (this.mode() === 'selected') return this.find(SELECTED);
    if (this.hovered?.isConnected && nav !== 'keyboard') return this.hovered;
    if (nav === 'keyboard') {
      const active = this.find('[data-active="true"]');
      if (active) return active;
    } else if (!nav) {
      const focused = this.itemOf(this.element.ownerDocument.activeElement);
      if (focused?.matches(':focus-visible')) return focused;
    }
    return this.find(OPEN) ?? (this.mode() === 'return' ? this.find(SELECTED) : null);
  }

  private slides(): boolean {
    if (!this.mode()) return false;
    if (globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return false;
    const motion = getComputedStyle(this.element).getPropertyValue('--mimi-highlight-motion');
    return parseFloat(motion) > 0;
  }

  private update(): void {
    const { element } = this;
    if (!this.slides()) {
      this.remove();
      return;
    }
    element.setAttribute('data-list-pill', '');
    const pill = this.pill ?? this.create();
    let target = this.target();
    // Un ítem deshabilitado no se resalta; pero lo elegido se ve aunque lo esté.
    if (this.mode() !== 'selected' && target?.getAttribute('aria-disabled') === 'true')
      target = null;
    if (!(target instanceof HTMLElement) || target.offsetWidth === 0) {
      pill.style.opacity = '0';
      this.shown = false;
      return;
    }
    // Las medidas de maqueta: la escala con la que entra el panel no las cambia.
    let x = 0;
    let y = 0;
    for (
      let box: HTMLElement | null = target;
      box && box !== element;
      box = box.offsetParent as HTMLElement | null
    ) {
      x += box.offsetLeft;
      y += box.offsetTop;
    }
    const style = getComputedStyle(target);
    const place = `${x} ${y} ${target.offsetWidth} ${target.offsetHeight}`;
    // Aparece en su sitio; y si es el ítem el que se movió (la barra se pliega, una rama se abre),
    // va pegada a él: solo se desliza de un ítem a otro.
    const jump = !this.shown || (target === this.placed && place !== this.place);
    this.placed = target;
    this.place = place;
    if (jump) pill.style.transition = 'none';
    pill.style.translate = `${x}px ${y}px`;
    pill.style.width = `${target.offsetWidth}px`;
    pill.style.height = `${target.offsetHeight}px`;
    pill.style.borderRadius = style.borderRadius;
    for (const name of ['--mimi-pill-bg', '--mimi-pill-selected'])
      pill.style.setProperty(name, style.getPropertyValue(name));
    const chosen = this.mode() === 'return' || this.mode() === 'selected';
    pill.toggleAttribute('data-selected', chosen && target.matches(SELECTED));
    if (jump) {
      void pill.offsetWidth;
      pill.style.transition = '';
    }
    pill.style.opacity = '1';
    this.shown = true;
  }

  private create(): HTMLElement {
    const pill = this.element.ownerDocument.createElement('span');
    pill.setAttribute('aria-hidden', 'true');
    pill.setAttribute('data-slot', 'pill');
    pill.className = `${pillStyles} ${PILL}`;
    pill.style.top = '0';
    pill.style.left = '0';
    pill.style.opacity = '0';
    this.element.prepend(pill);
    this.element.style.setProperty('--mimi-pill-paint', 'transparent');
    this.element.style.setProperty('--mimi-pill-edge', '0 0 transparent');
    return (this.pill = pill);
  }

  private remove(): void {
    if (!this.pill) return;
    this.pill.remove();
    this.pill = null;
    this.shown = false;
    this.element.removeAttribute('data-list-pill');
    this.element.style.removeProperty('--mimi-pill-paint');
    this.element.style.removeProperty('--mimi-pill-edge');
  }
}
