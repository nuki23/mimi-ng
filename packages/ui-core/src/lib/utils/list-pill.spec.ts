import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MimiListPill, type MimiListPillMode, listPillStyles } from './list-pill';

@Component({
  imports: [MimiListPill],
  template: `
    <div role="listbox" [mimiListPill]="mode()">
      <button id="a" role="option" aria-selected="false">A</button>
      <button id="b" role="option" aria-selected="true"><i id="icon"></i>B</button>
      <button id="c" role="option" aria-selected="false" aria-disabled="true">C</button>
      <div mimiListPill="fade">
        <button id="inner" role="menuitem">Dentro</button>
      </div>
    </div>
  `,
})
class ListHost {
  readonly mode = signal<MimiListPillMode | null>('return');
}

/** Un grupo de radios de un menú: lo elegido lo dice `aria-checked`. */
@Component({
  imports: [MimiListPill],
  template: `
    <div role="group" mimiListPill="return">
      <button id="a" role="menuitemradio" [attr.aria-checked]="value() === 'a'">A</button>
      <button id="b" role="menuitemradio" [attr.aria-checked]="value() === 'b'">B</button>
    </div>
  `,
})
class RadioHost {
  readonly value = signal('a');
}

const TOP: Record<string, number> = { a: 0, b: 40, c: 80, inner: 0 };

describe('MimiListPill: la píldora de una lista', () => {
  let reduced = false;
  let motion = '1';

  beforeEach(() => {
    reduced = false;
    motion = '1';
    vi.stubGlobal('matchMedia', () => ({ matches: reduced }));
    vi.stubGlobal('getComputedStyle', () => ({
      getPropertyValue: (name: string) => (name === '--mimi-highlight-motion' ? motion : ''),
      borderRadius: '16px',
    }));
  });
  afterEach(() => {
    // Primero los espías: uno puesto sobre un `stubGlobal` lo vuelve a poner al restaurarse, y las
    // pruebas comparten la ventana con los demás archivos de su proceso.
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  /** jsdom no maqueta: cada ítem mide 200 × 40. En el elemento, no en el prototipo (es de todos). */
  function measure(root: HTMLElement) {
    for (const el of root.querySelectorAll<HTMLElement>('[role]')) {
      Object.defineProperties(el, {
        offsetWidth: { value: 200 },
        offsetHeight: { value: 40 },
        offsetTop: { value: TOP[el.id] ?? 0, configurable: true },
        offsetLeft: { value: 0 },
      });
    }
  }

  async function setup() {
    const fixture = TestBed.createComponent(ListHost);
    const root = fixture.nativeElement as HTMLElement;
    measure(root);
    await fixture.whenStable();
    const list = root.querySelector<HTMLElement>('[role="listbox"]')!;
    const item = (id: string) => root.querySelector<HTMLElement>(`#${id}`)!;
    const pill = () => list.querySelector<HTMLElement>(':scope > [data-slot="pill"]');
    const fire = (el: Element, type: string, pointerType = 'mouse') => {
      const event = new MouseEvent(type, { bubbles: true });
      Object.defineProperty(event, 'pointerType', { value: pointerType });
      el.dispatchEvent(event);
    };
    return { fixture, list, item, pill, fire };
  }

  it('empieza en lo elegido, sigue al puntero y al salir vuelve', async () => {
    const { list, item, pill, fire } = await setup();
    expect(pill()!.getAttribute('aria-hidden')).toBe('true');
    expect(pill()!.style.translate).toBe('0px 40px');
    expect(pill()!.style.opacity).toBe('1');
    expect(pill()!.hasAttribute('data-selected')).toBe(true);
    // Con la píldora, los ítems no pintan su fondo.
    expect(list.style.getPropertyValue('--mimi-pill-paint')).toBe('transparent');
    fire(item('a'), 'pointerover');
    expect(pill()!.style.translate).toBe('0px 0px');
    expect(pill()!.hasAttribute('data-selected')).toBe(false);
    // Desde un hijo del ítem, también.
    fire(item('icon'), 'pointerover');
    expect(pill()!.style.translate).toBe('0px 40px');
    fire(item('a'), 'pointerover');
    fire(list, 'pointerleave');
    expect(pill()!.style.translate).toBe('0px 40px');
  });

  it('una lista sin píldora no hereda el fondo apagado de la de fuera (un Tree en un Sidebar)', () => {
    expect(listPillStyles).toContain('[--mimi-pill-paint:initial]');
    expect(listPillStyles).toContain('[--mimi-pill-edge:initial]');
  });

  it('`fade`: sin puntero no se ve, y al salir se desvanece', async () => {
    const { fixture, list, item, pill, fire } = await setup();
    fixture.componentInstance.mode.set('fade');
    await fixture.whenStable();
    expect(pill()!.style.opacity).toBe('0');
    fire(item('a'), 'pointerover');
    expect(pill()!.style.opacity).toBe('1');
    fire(list, 'pointerleave');
    expect(pill()!.style.opacity).toBe('0');
  });

  it('no va a un ítem deshabilitado, ni al de una lista de dentro, ni al tocar', async () => {
    const { item, pill, fire } = await setup();
    fire(item('c'), 'pointerover');
    expect(pill()!.style.opacity).toBe('0');
    fire(item('inner'), 'pointerover');
    expect(pill()!.style.translate).toBe('0px 40px');
    fire(item('a'), 'pointerover', 'touch');
    expect(pill()!.style.translate).toBe('0px 40px');
  });

  it.each([
    ['el tema no la desliza (--mimi-highlight-motion: 0)', () => (motion = '0')],
    ['el sistema pide menos movimiento', () => (reduced = true)],
  ])('no existe si %s: pinta cada ítem', async (_, change) => {
    change();
    const { list, item, pill, fire } = await setup();
    fire(item('a'), 'pointerover');
    expect(pill()).toBeNull();
    expect(list.style.getPropertyValue('--mimi-pill-paint')).toBe('');
  });

  it('se desliza de un ítem a otro, pero va pegada al suyo si es él quien se mueve', async () => {
    const { list, item, pill, fire } = await setup();
    const transitions: string[] = [];
    // La transición se apaga un momento (`none`) solo cuando salta.
    const style = pill()!.style;
    vi.spyOn(style, 'transition', 'set').mockImplementation((v) => void transitions.push(v));
    fire(item('a'), 'pointerover');
    expect(transitions).toEqual([]);
    fire(list, 'pointerleave');
    expect(style.translate).toBe('0px 40px');
    // Se abre algo encima: el elegido baja 40 px.
    Object.defineProperty(item('b'), 'offsetTop', { value: 80, configurable: true });
    list.dispatchEvent(new Event('focusin'));
    expect(style.translate).toBe('0px 80px');
    expect(transitions).toEqual(['none', '']);
  });

  it('en un grupo de radios de un menú, lo elegido es lo marcado (`aria-checked`)', async () => {
    const fixture = TestBed.createComponent(RadioHost);
    const root = fixture.nativeElement as HTMLElement;
    measure(root);
    await fixture.whenStable();
    const pill = root.querySelector<HTMLElement>('[data-slot="pill"]')!;
    expect(pill.style.translate).toBe('0px 0px');
    expect(pill.hasAttribute('data-selected')).toBe(true);
    fixture.componentInstance.value.set('b');
    await fixture.whenStable();
    await vi.waitFor(() => expect(pill.style.translate).toBe('0px 40px'));
    expect(pill.hasAttribute('data-selected')).toBe(true);
  });

  it('si empieza con `null` (un Tree deshabilitado), aparece en cuanto deja de serlo', async () => {
    const fixture = TestBed.createComponent(ListHost);
    fixture.componentInstance.mode.set(null);
    const root = fixture.nativeElement as HTMLElement;
    measure(root);
    await fixture.whenStable();
    const pill = () => root.querySelector('[role="listbox"] > [data-slot="pill"]');
    expect(pill()).toBeNull();
    fixture.componentInstance.mode.set('return');
    await fixture.whenStable();
    expect(pill()).not.toBeNull();
  });

  it('se mide una vez por cambio: moverse no la avisa a ella misma', async () => {
    const { list, item, fire } = await setup();
    await new Promise((done) => setTimeout(done));
    const styles = vi.spyOn(globalThis, 'getComputedStyle');
    fire(item('a'), 'pointerover');
    await new Promise((done) => setTimeout(done));
    expect(styles.mock.calls.filter(([element]) => element === list)).toHaveLength(1);
    // Lo que cambia la lista después, sí.
    item('a').setAttribute('aria-selected', 'true');
    await new Promise((done) => setTimeout(done));
    expect(styles.mock.calls.filter(([element]) => element === list)).toHaveLength(2);
  });

  it('con `null` se quita y los ítems vuelven a pintar', async () => {
    const { fixture, list, pill } = await setup();
    fixture.componentInstance.mode.set(null);
    await fixture.whenStable();
    expect(pill()).toBeNull();
    expect(list.style.getPropertyValue('--mimi-pill-paint')).toBe('');
    expect(list.hasAttribute('data-list-pill')).toBe(false);
  });
});
