import { LiveAnnouncer } from '@angular/cdk/a11y';
import { Component, signal, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MimiCalendar } from '@/components/ui/calendar';
import { MimiCombobox } from '@/components/ui/combobox';
import { type MimiTableColumn, MimiDataTable } from '@/components/ui/data-table';
import { MimiDropdownMenuImports } from '@/components/ui/dropdown-menu';
import { MimiFormFieldImports } from '@/components/ui/form-field';
import { MimiImagePreview } from '@/components/ui/image-preview';
import { MimiInput } from '@/components/ui/input';
import {
  MIMI_PASSWORD_TEXT_ES,
  MimiPassword,
  provideMimiPasswordText,
} from '@/components/ui/password';
import { MimiSelect } from '@/components/ui/select';
import { injectMimiToast } from '@/components/ui/toast';
import { MimiToggleGroupImports } from '@/components/ui/toggle-group';
import { MimiTooltip } from '@/components/ui/tooltip';
import { MimiTree } from '@/components/ui/tree';

/**
 * Lo que oye y teclea quien no usa el ratón ni ve la pantalla (0.13.0, tanda 2): los hallazgos de
 * las dos auditorías que se comprueban sin navegador. Los que lo necesitan (el foco visible, la
 * letra al doble, desplazar con el teclado) están en `apps/docs/e2e/accessibility.spec.ts`.
 */
const settle = async (fixture: { whenStable(): Promise<unknown> }) => {
  for (let i = 0; i < 3; i++) {
    await new Promise((r) => setTimeout(r));
    await fixture.whenStable();
  }
};

const key = (element: Element, name: string, options: KeyboardEventInit = {}) => {
  const event = new KeyboardEvent('keydown', {
    key: name,
    bubbles: true,
    cancelable: true,
    ...options,
  });
  element.dispatchEvent(event);
  return event;
};

const many = Array.from({ length: 30 }, (_, i) => ({ value: i, label: `Opción ${i + 1}` }));

async function mount<T>(type: new () => T, inputs: Record<string, unknown> = {}) {
  const fixture = TestBed.createComponent(type);
  for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
  const root = fixture.nativeElement as HTMLElement;
  document.body.appendChild(root);
  await settle(fixture);
  const one = <E extends HTMLElement = HTMLElement>(selector: string) =>
    (root.querySelector<E>(selector) ?? document.querySelector<E>(selector))!;
  return { fixture, root, one, component: fixture.componentInstance };
}

describe('Accesibilidad de los componentes', { timeout: 20_000 }, () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    document.body.innerHTML = '';
  });

  describe('listas', () => {
    it('Combobox: mientras carga, la región lo dice', async () => {
      const { fixture, one } = await mount(MimiCombobox, { options: [], loading: true });
      one('input').focus();
      one('input').click();
      await settle(fixture);
      expect(one('[role=status]').textContent?.trim()).not.toBe('');
    });

    it('«Sin resultados» espera a que se deje de escribir', async () => {
      const { fixture, one } = await mount(MimiCombobox, { options: many });
      const input = one<HTMLInputElement>('input');
      input.focus();
      input.click();
      await settle(fixture);
      const busy = () => one('[role=status]').getAttribute('aria-busy');
      vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
      const type = async (text: string) => {
        input.value = text;
        input.dispatchEvent(new InputEvent('input', { bubbles: true }));
        await vi.advanceTimersByTimeAsync(300);
      };
      await type('z');
      await type('zz');
      await type('zzz');
      expect(one('[role=status]').textContent).toContain('zzz');
      expect(busy()).toBe('true');
      await vi.advanceTimersByTimeAsync(600);
      expect(busy()).toBeNull();
    });

    it('Combobox: Inicio y Fin mueven el cursor del texto; AvPág salta diez opciones', async () => {
      const { fixture, one } = await mount(MimiCombobox, { options: many });
      const input = one<HTMLInputElement>('input');
      input.focus();
      key(input, 'ArrowDown');
      await settle(fixture);
      key(input, 'ArrowDown');
      await settle(fixture);
      const active = () =>
        document.getElementById(input.getAttribute('aria-activedescendant') ?? '')?.textContent;
      const before = active();
      expect(before).toContain('Opción');
      expect(key(input, 'End').defaultPrevented).toBe(false);
      await settle(fixture);
      expect(active()).toBe(before);
      const from = Number(/\d+/.exec(before!)![0]);
      key(input, 'PageDown');
      await settle(fixture);
      expect(active()).toContain(`Opción ${from + 10}`);
      key(input, 'PageUp');
      await settle(fixture);
      expect(active()).toBe(before);
    });

    it('Select: sin buscador no dice que autocompleta; Fin abre en la última', async () => {
      const { fixture, one } = await mount(MimiSelect, { options: many });
      const trigger = one('[role=combobox]');
      expect(trigger.hasAttribute('aria-autocomplete')).toBe(false);
      trigger.focus();
      key(trigger, 'End');
      await settle(fixture);
      const active = () =>
        document.getElementById(trigger.getAttribute('aria-activedescendant') ?? '')?.textContent;
      expect(trigger.getAttribute('aria-expanded')).toBe('true');
      expect(active()).toContain('Opción 30');
      key(trigger, 'PageUp');
      await settle(fixture);
      expect(active()).toContain('Opción 20');
      key(trigger, 'PageUp');
      key(trigger, 'PageUp');
      await settle(fixture);
      expect(active()).toMatch(/Opción 1\b/);
    });
  });

  describe('Data Table', () => {
    interface Row {
      id: number;
      name: string;
      state: string;
    }
    const inputs = {
      data: [
        { id: 1, name: 'Café Altura', state: 'Activo' },
        { id: 2, name: 'Panadería Sol', state: 'Pausado' },
      ],
      columns: [
        { id: 'name', header: 'Nombre', sortable: true },
        { id: 'state', header: 'Estado', filterOptions: [{ value: 'Activo', label: 'Activo' }] },
      ] satisfies MimiTableColumn<Row>[],
      'aria-label': 'Clientes',
    };

    it('el filtro puesto está en el nombre de su botón', async () => {
      const { fixture, one } = await mount(MimiDataTable, inputs);
      const name = () => one('[data-slot=filter]').getAttribute('aria-label');
      expect(name()).toBe('Filter Estado');
      fixture.componentRef.setInput('filters', { state: ['Activo'] });
      await settle(fixture);
      expect(name()).toBe('Filter Estado, 1 active');
    });

    it('el cambio de orden se anuncia', async () => {
      const { fixture, one } = await mount(MimiDataTable, inputs);
      one('th button').click();
      await settle(fixture);
      expect(one('[role=status], [aria-live=polite]').textContent).toContain(
        'Sort by Nombre, ascending',
      );
    });

    it('también si los datos vienen del servidor, y al quitar el orden', async () => {
      const { fixture, one } = await mount(MimiDataTable, inputs);
      const said = () => one('[role=status], [aria-live=polite]').textContent?.trim();
      const sort = async () => {
        one('th button').click();
        fixture.componentRef.setInput('loading', true);
        await settle(fixture);
        expect(said()).toBe('Loading…');
        fixture.componentRef.setInput('loading', false);
        await settle(fixture);
      };
      await sort();
      expect(said()).toBe('Sort by Nombre, ascending');
      await sort();
      expect(said()).toBe('Sort by Nombre, descending');
      await sort();
      expect(said()).toBe('Nombre, not sorted');
      // Con otro cambio, lo que se dice ya no es el orden.
      fixture.componentRef.setInput('query', 'Café');
      await settle(fixture);
      expect(said()).not.toContain('Nombre');
    });

    it('si no se desplaza, la región no es una parada de Tab', async () => {
      const { fixture, one } = await mount(MimiDataTable, inputs);
      const region = one('[data-slot=scroll]');
      expect(region.hasAttribute('tabindex')).toBe(false);
      expect(region.hasAttribute('role')).toBe(false);
      vi.spyOn(region, 'scrollWidth', 'get').mockReturnValue(900);
      vi.spyOn(region, 'clientWidth', 'get').mockReturnValue(300);
      const row = { id: 3, name: 'Librería Norte', state: 'Activo' };
      fixture.componentRef.setInput('data', [...inputs.data, row]);
      await settle(fixture);
      await settle(fixture);
      expect(region.getAttribute('tabindex')).toBe('0');
      expect(region.getAttribute('role')).toBe('region');
      expect(region.getAttribute('aria-label')).toBe('Clientes');
    });
  });

  describe('Calendar', () => {
    it('las celdas cuelgan de su fila y el periodo entero está elegido', async () => {
      const { one, root } = await mount(MimiCalendar, {
        mode: 'range',
        rangeStart: '2026-12-08',
        rangeEnd: '2026-12-11',
        value: '2026-12-08',
      });
      const cell = (date: string) => one(`[data-date="${date}"]`);
      expect(cell('2026-12-08').parentElement?.getAttribute('role')).toBe('none');
      const selected = [...root.querySelectorAll<HTMLElement>('[aria-selected=true]')];
      expect(selected.map((c) => c.dataset['date'])).toEqual([
        '2026-12-08',
        '2026-12-09',
        '2026-12-10',
        '2026-12-11',
      ]);
    });

    it('la cuadrícula se llama como el mes, sin lo que hace el botón del título', async () => {
      const { fixture, one } = await mount(MimiCalendar, { value: '2026-05-10' });
      const button = one('[data-slot=title]');
      const name = (selector: string) => {
        const id = one(selector).getAttribute('aria-labelledby')!;
        expect(button.id).not.toBe(id);
        return document.getElementById(id)!.textContent!.trim();
      };
      expect(name('[role=grid]')).toMatch(/2026$/);
      expect(button.getAttribute('aria-label')).toMatch(/2026, /);
      button.click();
      await settle(fixture);
      expect(name('[role=group][aria-labelledby]')).toBe('2026');
    });

    it('meses y años: las flechas mueven el foco, con una sola parada de Tab', async () => {
      const { fixture, one, root } = await mount(MimiCalendar, { value: '2026-05-10' });
      one('[data-slot=title]').click();
      await settle(fixture);
      const stops = () => root.querySelectorAll('[data-slot=pick][tabindex="0"]').length;
      const focused = () => document.activeElement?.textContent?.trim();
      const start = focused();
      expect(stops()).toBe(1);
      key(document.activeElement!, 'ArrowRight');
      await settle(fixture);
      expect(focused()).not.toBe(start);
      expect(stops()).toBe(1);
      key(document.activeElement!, 'ArrowLeft');
      await settle(fixture);
      expect(focused()).toBe(start);
      key(document.activeElement!, 'End');
      await settle(fixture);
      expect(document.activeElement).toBe([...root.querySelectorAll('[data-slot=pick]')].at(-1));
    });
  });

  it('menú: Espacio marca la casilla sin cerrarlo; Enter la marca y lo cierra', async () => {
    @Component({
      imports: [MimiDropdownMenuImports],
      template: `
        <mimi-dropdown-menu [(open)]="open">
          <button mimiDropdownMenuTrigger>Columnas</button>
          <ng-template mimiDropdownMenuContent>
            <mimi-menu-checkbox-item [(checked)]="one">Uno</mimi-menu-checkbox-item>
            <mimi-menu-checkbox-item [(checked)]="two">Dos</mimi-menu-checkbox-item>
          </ng-template>
        </mimi-dropdown-menu>
      `,
    })
    class Columns {
      readonly open = signal(true);
      readonly one = signal(false);
      readonly two = signal(false);
    }
    const { fixture, component } = await mount(Columns);
    key(document.activeElement!, ' ');
    await settle(fixture);
    expect([component.one(), component.open()]).toEqual([true, true]);
    key(document.activeElement!, 'ArrowDown');
    await settle(fixture);
    key(document.activeElement!, 'Enter');
    await settle(fixture);
    expect([component.two(), component.open()]).toEqual([true, false]);
  });

  describe('Tooltip', () => {
    it('el atajo se declara en el elemento, aunque su texto ya sea el nombre', async () => {
      @Component({
        imports: [MimiTooltip],
        template: `<button aria-label="Negrita" mimiTooltip="Negrita" mimiTooltipShortcut="⌘B">
            B
          </button>
          <button id="dos" mimiTooltip="Rehacer" mimiTooltipShortcut="Ctrl+Shift+Z">R</button>
          <button id="tres" mimiTooltip="Nada">N</button>`,
      })
      class Tools {}
      const { one } = await mount(Tools);
      expect(one('button').getAttribute('aria-keyshortcuts')).toBe('Meta+B');
      expect(one('#dos').getAttribute('aria-keyshortcuts')).toBe('Control+Shift+Z');
      expect(one('#tres').hasAttribute('aria-keyshortcuts')).toBe(false);
    });

    it('el aria-keyshortcuts propio se conserva, fijo o enlazado; el del atajo sigue a la entrada', async () => {
      @Component({
        imports: [MimiTooltip],
        template: `<button id="enlazado" mimiTooltip="Guardar" [attr.aria-keyshortcuts]="own()">
            G
          </button>
          <button
            id="ambos"
            mimiTooltip="Guardar"
            mimiTooltipShortcut="⌘S"
            [attr.aria-keyshortcuts]="own()"
          >
            G
          </button>
          <button
            id="fijo"
            mimiTooltip="Guardar"
            mimiTooltipShortcut="⌘S"
            aria-keyshortcuts="Control+S"
          >
            G
          </button>
          <button id="cambia" mimiTooltip="Guardar" [mimiTooltipShortcut]="shortcut()">G</button>`,
      })
      class Tools {
        readonly own = signal('Control+S');
        readonly shortcut = signal('⌘S');
      }
      const { fixture, component, one } = await mount(Tools);
      const keys = (id: string) => one(`#${id}`).getAttribute('aria-keyshortcuts');
      expect(['enlazado', 'ambos', 'fijo'].map(keys)).toEqual(Array(3).fill('Control+S'));
      expect(keys('cambia')).toBe('Meta+S');
      component.shortcut.set('⌘D');
      await settle(fixture);
      expect(keys('cambia')).toBe('Meta+D');
      component.shortcut.set('');
      await settle(fixture);
      expect(keys('cambia')).toBeNull();
    });

    it('dentro de Form Field no borra la ayuda, ni abierto ni al cerrarse', async () => {
      @Component({
        imports: [MimiFormFieldImports, MimiInput, MimiTooltip],
        template: `<mimi-form-field label="Fecha" hint="AAAA-MM-DD">
          <input mimiInput mimiTooltip="Formato ISO" [mimiTooltipDelay]="0" />
        </mimi-form-field>`,
      })
      class Field {
        readonly tooltip = viewChild.required(MimiTooltip);
      }
      const { fixture, one, component } = await mount(Field);
      const described = () =>
        (one('input').getAttribute('aria-describedby') ?? '')
          .split(' ')
          .map((id) => document.getElementById(id)?.textContent?.trim())
          .join(' ');
      expect(described()).toContain('AAAA-MM-DD');
      component.tooltip().open();
      await settle(fixture);
      expect(described()).toContain('AAAA-MM-DD');
      expect(described()).toContain('Formato ISO');
      component.tooltip().hide();
      // Lo que se lee justo al cerrar, antes de cualquier otro repintado.
      TestBed.tick();
      expect(described()).toContain('AAAA-MM-DD');
      expect(described()).not.toContain('Formato ISO');
    });
  });

  it('Toast con acción: el anuncio dice que la hay y con qué tecla se llega', async () => {
    @Component({ template: '' })
    class App {
      readonly toast = injectMimiToast();
    }
    const announce = vi.spyOn(TestBed.inject(LiveAnnouncer), 'announce');
    const { component } = await mount(App);
    component.toast.error('No se guardó', { action: { label: 'Reintentar', onClick: () => {} } });
    expect(announce.mock.calls[0][0]).toMatch(/^No se guardó\. .*Reintentar.*F8/);
    // Lo que ya acaba en punto no lleva dos.
    component.toast.error('No se guardó', {
      description: 'Inténtalo de nuevo.',
      action: { label: 'Reintentar', onClick: () => {} },
    });
    expect(announce.mock.calls[1][0]).toMatch(/Inténtalo de nuevo\. [^.]*Reintentar/);
  });

  it('Password: cada requisito dice si se cumple', async () => {
    TestBed.configureTestingModule({
      providers: [provideMimiPasswordText(MIMI_PASSWORD_TEXT_ES)],
    });
    @Component({
      imports: [MimiInput, MimiPassword],
      template: `<mimi-password meter><input mimiInput type="password" /></mimi-password>`,
    })
    class Form {}
    const { fixture, root, one } = await mount(Form);
    const input = one<HTMLInputElement>('input');
    input.value = 'abcdefgh';
    input.dispatchEvent(new InputEvent('input', { bubbles: true }));
    await settle(fixture);
    const rules = [...root.querySelectorAll('li')].map((li) =>
      li.textContent?.replace(/\s+/g, ' ').trim(),
    );
    expect(rules[0]).toBe('Cumplido: 8 caracteres o más');
    expect(rules[1]).toBe('Falta: Una mayúscula');
  });

  it('Toggle Group múltiple: `group` no lleva aria-invalid', async () => {
    @Component({
      imports: [MimiToggleGroupImports],
      template: `<mimi-toggle-group [multiple]="multiple()" [invalid]="true" [touched]="true">
        <button mimiToggleGroupItem value="a">A</button>
      </mimi-toggle-group>`,
    })
    class Group {
      readonly multiple = signal(true);
    }
    const { fixture, one, component } = await mount(Group);
    const group = one('mimi-toggle-group');
    expect(group.getAttribute('role')).toBe('group');
    expect(group.hasAttribute('aria-invalid')).toBe(false);
    component.multiple.set(false);
    await settle(fixture);
    expect(group.getAttribute('aria-invalid')).toBe('true');
  });

  it('Tree múltiple: lo dice con aria-multiselectable', async () => {
    const nodes = [{ id: 'a', label: 'A' }];
    const { fixture, one } = await mount(MimiTree, { nodes, multiple: true });
    expect(one('[role=tree]').getAttribute('aria-multiselectable')).toBe('true');
    fixture.componentRef.setInput('multiple', false);
    await settle(fixture);
    expect(one('[role=tree]').hasAttribute('aria-multiselectable')).toBe(false);
  });

  it('Image Preview: girar se anuncia', async () => {
    const { fixture, component } = await mount(MimiImagePreview, {
      images: [{ src: '/a.jpg', alt: 'Uno' }],
    });
    component.open();
    await settle(fixture);
    const status = () => document.querySelector('[data-slot=status]')?.textContent;
    document.querySelector<HTMLElement>('[aria-label=Rotate]')!.click();
    await settle(fixture);
    expect(status()).toContain('90');
  });
});
