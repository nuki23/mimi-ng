import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MimiCombobox } from '@/components/ui/combobox';
import { MimiCommand, type MimiCommandItem } from '@/components/ui/command';
import { type MimiOption, type MimiOptionGroup, MimiSelect } from '@/components/ui/select';

/*
 * Listas largas (F 9.11): se pintan por partes, y todo lo demás sigue contando las opciones
 * enteras: el teclado, la búsqueda, el total que oye el lector y lo elegido. En jsdom no hay
 * medidas, así que se pinta lo que rodea a la activa; el desplazamiento se prueba en el navegador.
 */

const TOTAL = 1000;
const OPTIONS: MimiOption<number>[] = Array.from({ length: TOTAL }, (_, i) => ({
  label: i === 700 ? 'Zócalo' : `Opción ${i}`,
  value: i,
  disabled: i === 0 || i === 999 || i === 501,
}));

@Component({
  imports: [MimiSelect, MimiCombobox, MimiCommand],
  template: `
    @switch (kind()) {
      @case ('select') {
        <mimi-select aria-label="Número" [options]="options()" [(value)]="value" />
      }
      @case ('search') {
        <mimi-select aria-label="Número" search [options]="options()" [(value)]="value" />
      }
      @case ('combobox') {
        <mimi-combobox
          aria-label="Números"
          multiple
          creatable
          [options]="flat()"
          [(value)]="values"
        />
      }
      @case ('command') {
        <mimi-command [items]="commands" (run)="ran = $event" />
      }
    }
  `,
})
class Host {
  readonly kind = signal<'select' | 'search' | 'combobox' | 'command'>('select');
  readonly options = signal<(MimiOption<number> | MimiOptionGroup<number>)[]>(OPTIONS);
  readonly flat = signal(OPTIONS);
  readonly value = signal<number | null>(null);
  readonly values = signal<number | number[] | null>([]);
  readonly commands: MimiCommandItem[] = OPTIONS.map(({ label, value }) => ({
    id: `${value}`,
    label,
  }));
  ran: MimiCommandItem | null = null;
}

function setup(kind: 'select' | 'search' | 'combobox' | 'command') {
  const fixture = TestBed.createComponent(Host);
  const host = fixture.componentInstance;
  host.kind.set(kind);
  const root = fixture.nativeElement as HTMLElement;
  document.body.append(root);
  const field = () =>
    (document.querySelector('[data-slot="search"] input') ??
      document.querySelector('input[role="combobox"]') ??
      root.querySelector('button, input')) as HTMLElement;
  const list = () => document.querySelector<HTMLElement>('[role="listbox"]')!;
  const painted = () => Array.from(list().querySelectorAll<HTMLElement>('[role="option"]'));
  const active = () => {
    const found = list().querySelectorAll<HTMLElement>('[data-active="true"]');
    expect(found.length).toBe(1);
    expect(list().getAttribute('aria-activedescendant')).toBe(found[0].id);
    return found[0].textContent!.trim();
  };
  const press = async (key: string, target = field()) => {
    target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
    await fixture.whenStable();
  };
  const type = async (text: string) => {
    const input = field() as HTMLInputElement;
    input.value = text;
    input.dispatchEvent(new InputEvent('input', { bubbles: true }));
    await fixture.whenStable();
  };
  const open = async () => {
    await fixture.whenStable();
    field().focus();
    if (kind !== 'command') field().click();
    if (kind === 'combobox') await press('ArrowDown');
    await fixture.whenStable();
  };
  return { fixture, host, list, painted, active, press, type, open, field };
}

// jsdom es lento comparando nodos: con el PC cargado, una prueba pasa de los 5 s por defecto.
describe('Listas largas: se pintan por partes (F 9.11)', { timeout: 20_000 }, () => {
  it('pinta pocas opciones y dice el total y el lugar de cada una', async () => {
    const { open, painted, active, list } = setup('select');
    await open();
    expect(painted().length).toBeLessThan(200);
    expect(painted()[0].getAttribute('aria-setsize')).toBe('1000');
    expect(painted()[5].getAttribute('aria-posinset')).toBe('6');
    // Lo que no se pinta ocupa su sitio.
    expect(list().querySelectorAll('[data-part][role="presentation"]').length).toBeGreaterThan(20);
    expect(active()).toBe('Opción 1');
  });

  it('una lista corta se pinta entera, sin partes', async () => {
    const { host, open, painted, list } = setup('select');
    host.options.set(OPTIONS.slice(0, 150));
    await open();
    expect(painted().length).toBe(150);
    expect(list().querySelector('[data-part], [aria-setsize]')).toBeNull();
  });

  it('las flechas dan la vuelta y saltan las deshabilitadas; Inicio y Fin van a los extremos', async () => {
    const { open, press, active, painted } = setup('select');
    await open();
    await press('ArrowUp');
    expect(active()).toBe('Opción 998');
    expect(painted().length).toBeLessThan(200);
    await press('ArrowDown');
    expect(active()).toBe('Opción 1');
    await press('End');
    expect(active()).toBe('Opción 998');
    await press('PageUp');
    expect(active()).toBe('Opción 988');
    await press('Home');
    expect(active()).toBe('Opción 1');
    await press('PageDown');
    expect(active()).toBe('Opción 11');
  });

  it('una letra encuentra la opción aunque no esté pintada, y Enter la elige', async () => {
    const { host, open, press, active } = setup('select');
    await open();
    await press('z');
    expect(active()).toBe('Zócalo');
    await press('Enter');
    expect(host.value()).toBe(700);
  });

  it('abre en la elegida, y una flecha y Enter en el mismo cuadro no saltan a otra parte', async () => {
    const { host, fixture, open, active, field } = setup('select');
    host.value.set(500);
    await open();
    expect(active()).toBe('Opción 500');
    expect(document.querySelector('[aria-selected="true"]')!.textContent).toContain('Opción 500');
    for (const key of ['ArrowDown', 'Enter'])
      field().dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
    await fixture.whenStable();
    // La de antes o la siguiente (la 501 está deshabilitada): sin un cuadro entre las dos teclas,
    // @angular/aria aún no movió la activa. Pasa igual con listas cortas y en la 0.12.0.
    expect([500, 502]).toContain(host.value());
  });

  it('busca en todas y, al borrar, vuelve a la primera', async () => {
    const { open, type, painted, active } = setup('search');
    await open();
    await type('98');
    expect(painted().length).toBe(20);
    expect(active()).toBe('Opción 98');
    expect(painted()[0].hasAttribute('aria-setsize')).toBe(false);
    await type('');
    expect(painted().length).toBeLessThan(200);
    expect(active()).toBe('Opción 1');
  });

  it('con grupos, cada etiqueta se pinta y las opciones siguen contando seguidas', async () => {
    const { host, open, press, list, active, painted } = setup('select');
    host.options.set([
      { label: 'Primero', options: OPTIONS.slice(0, 400) },
      { label: 'Segundo', options: OPTIONS.slice(400) },
    ]);
    await open();
    const groups = Array.from(list().querySelectorAll('[role="group"]'));
    expect(groups.length).toBe(2);
    expect(groups.map((g) => g.firstElementChild!.textContent!.trim())).toEqual([
      'Primero',
      'Segundo',
    ]);
    await press('End');
    expect(active()).toBe('Opción 998');
    expect(painted().at(-1)!.getAttribute('aria-posinset')).toBe('1000');
  });

  it('Combobox múltiple: elegir lejos del principio no mueve la activa ni pierde lo elegido', async () => {
    const { host, open, press, active, painted } = setup('combobox');
    host.values.set([3, 998]);
    await open();
    await press('ArrowUp');
    await press('ArrowUp');
    const chosen = active();
    await press('Enter');
    expect(host.values()).toHaveLength(3);
    expect(active()).toBe(chosen);
    expect(painted().length).toBeLessThan(200);
  });

  it('Combobox con «Crear»: la fila se pinta y cuenta en el total', async () => {
    const { open, type, press, painted, active } = setup('combobox');
    await open();
    await type('Opción');
    expect(painted().at(-1)!.dataset['slot']).toBe('create');
    expect(painted().at(-1)!.getAttribute('aria-setsize')).toBe('1000');
    await press('ArrowUp');
    expect(active()).toContain('Opción');
    expect(painted().at(-1)!.dataset['active']).toBe('true');
  });

  it('Command: busca, recorre y ejecuta entre todos', async () => {
    const { host, open, type, press, painted, active } = setup('command');
    await open();
    expect(painted().length).toBeLessThan(200);
    await press('ArrowUp');
    expect(active()).toBe('Opción 999');
    await type('zocalo');
    expect(active()).toBe('Zócalo');
    await press('Enter');
    expect(host.ran?.id).toBe('700');
  });

  it('el puntero activa la que toca', async () => {
    const { fixture, open, painted, active } = setup('select');
    await open();
    const target = painted()[20];
    target.dispatchEvent(new PointerEvent('pointermove', { bubbles: true }));
    await fixture.whenStable();
    expect(active()).toBe(target.textContent!.trim());
  });
});
