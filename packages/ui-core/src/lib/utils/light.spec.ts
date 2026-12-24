import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MimiLight } from './light';

@Component({
  imports: [MimiLight],
  template: `
    <div id="box" mimiLight></div>
    <button id="off" disabled mimiLight></button>
    <input id="field" mimiLight />
  `,
})
class LightHost {}

describe('MimiLight: el borde de luz', () => {
  let reduced = false;
  let strength = '1';
  let background = 'none';

  beforeEach(() => {
    reduced = false;
    strength = '1';
    background = 'none';
    vi.stubGlobal('matchMedia', () => ({ matches: reduced }));
    vi.stubGlobal('getComputedStyle', () => ({
      getPropertyValue: () => strength,
      backgroundImage: background,
    }));
  });
  afterEach(() => vi.unstubAllGlobals());

  function setup(id = 'box') {
    const fixture = TestBed.createComponent(LightHost);
    fixture.detectChanges();
    const element = (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>(`#${id}`)!;
    const listen = vi.spyOn(element, 'addEventListener');
    const fire = (type: string, x = 0, y = 0, pointerType = 'mouse') => {
      const event = new MouseEvent(type, { clientX: x, clientY: y });
      Object.defineProperty(event, 'pointerType', { value: pointerType });
      element.dispatchEvent(event);
    };
    const moves = () => listen.mock.calls.filter(([type]) => type === 'pointermove').length;
    return { fixture, element, fire, moves };
  }

  it('al entrar el puntero se enciende y lo sigue; al salir se apaga', () => {
    const { element, fire, moves } = setup();
    expect(element.hasAttribute('data-light')).toBe(false);
    fire('pointerenter', 10, 5);
    expect(element.hasAttribute('data-light')).toBe(true);
    expect(element.style.getPropertyValue('--mimi-mx')).toBe('10px');
    expect(moves()).toBe(1);
    fire('pointermove', 30, 12);
    expect(element.style.getPropertyValue('--mimi-mx')).toBe('30px');
    expect(element.style.getPropertyValue('--mimi-my')).toBe('12px');
    fire('pointerleave');
    expect(element.hasAttribute('data-light')).toBe(false);
    fire('pointermove', 99, 99);
    expect(element.style.getPropertyValue('--mimi-mx')).toBe('30px');
  });

  it.each([
    ['la fuerza es 0', () => (strength = '0')],
    ['un tema anterior no define la fuerza', () => (strength = '')],
    ['el sistema pide reducir el movimiento', () => (reduced = true)],
  ])('no escucha el movimiento si %s', (_name, arrange) => {
    arrange();
    const { element, fire, moves } = setup();
    fire('pointerenter', 10, 5);
    expect(moves()).toBe(0);
    expect(element.hasAttribute('data-light')).toBe(false);
  });

  it('ni con el dedo ni deshabilitado', () => {
    const touch = setup();
    touch.fire('pointerenter', 1, 1, 'touch');
    expect(touch.moves()).toBe(0);
    const off = setup('off');
    off.fire('pointerenter', 1, 1);
    expect(off.moves()).toBe(0);
  });

  it('un <input> con fondo propio (una lupa) lo conserva: sin luz', () => {
    background = 'url("lupa.svg")';
    const { element, fire, moves } = setup('field');
    fire('pointerenter', 1, 1);
    expect(moves()).toBe(0);
    expect(element.hasAttribute('data-light')).toBe(false);
  });

  it('al destruirse deja de escuchar', () => {
    const { fixture, element, fire } = setup();
    fire('pointerenter', 1, 1);
    fixture.destroy();
    expect(element.hasAttribute('data-light')).toBe(false);
    fire('pointerenter', 1, 1);
    expect(element.hasAttribute('data-light')).toBe(false);
  });
});
