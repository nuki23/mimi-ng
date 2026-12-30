import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MimiCombobox } from '@/components/ui/combobox';
import { MimiDataTable } from '@/components/ui/data-table';
import { MimiNumberInput } from '@/components/ui/number-input';
import { MimiSelect } from '@/components/ui/select';
import { MimiSheetImports } from '@/components/ui/sheet';
import { MimiTabsImports } from '@/components/ui/tabs';

/*
 * Gestos de todos los días que ninguna prueba hacía (F 8.16). Arrastrar en Sortable List y la hoja
 * con el dedo necesitan medidas de verdad: `e2e/gestures.spec.ts`.
 */

@Component({
  imports: [
    MimiSelect,
    MimiCombobox,
    MimiNumberInput,
    MimiTabsImports,
    MimiDataTable,
    MimiSheetImports,
  ],
  template: `
    <p data-test="outside">Fuera</p>
    <mimi-select data-test="select" aria-label="País" [options]="options" [(value)]="country" />
    <mimi-combobox data-test="combobox" aria-label="Ciudad" [options]="options" [(value)]="city" />
    <mimi-number-input data-test="number" aria-label="Cantidad" [(value)]="count" />
    <mimi-tabs data-test="tabs" aria-label="Vistas" [(value)]="tab">
      <mimi-tab value="day" label="Día">El día</mimi-tab>
      <mimi-tab value="week" label="Semana">La semana</mimi-tab>
    </mimi-tabs>
    <mimi-data-table caption="Clientes" [columns]="columns" [data]="rows" [pageSize]="2" />
    <mimi-sheet [(open)]="sheet" side="bottom">
      <ng-template mimiSheetContent><h2 mimiSheetTitle>Filtros</h2></ng-template>
    </mimi-sheet>
  `,
})
class Host {
  readonly options = [
    { label: 'Chile', value: 'CL' },
    { label: 'Perú', value: 'PE' },
  ];
  readonly country = signal<string | null>(null);
  readonly city = signal<string | string[] | null>(null);
  readonly count = signal<number | null>(3);
  readonly tab = signal('day');
  readonly sheet = signal(false);
  readonly columns = [{ id: 'name', header: 'Nombre' }];
  readonly rows = ['Ana', 'Bea', 'Ciro'].map((name, id) => ({ id, name }));
}

describe('gestos', { timeout: 20_000 }, () => {
  async function setup() {
    const fixture = TestBed.createComponent(Host);
    const root = fixture.nativeElement as HTMLElement;
    document.body.appendChild(root);
    const settle = async () => {
      for (let i = 0; i < 3; i++) {
        await new Promise((done) => setTimeout(done));
        await fixture.whenStable();
      }
    };
    await settle();
    const q = <T extends HTMLElement = HTMLElement>(selector: string) =>
      document.querySelector<T>(selector)!;
    const clickOutside = async () => {
      const outside = q('[data-test="outside"]');
      outside.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
      outside.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      await settle();
    };
    return { host: fixture.componentInstance, q, settle, clickOutside };
  }

  afterEach(() => {
    document.querySelectorAll('.cdk-overlay-container').forEach((el) => el.replaceChildren());
    document.querySelectorAll('[ng-version]').forEach((el) => el.remove());
  });

  it('Select: un clic fuera lo cierra sin elegir', async () => {
    const { host, q, settle, clickOutside } = await setup();
    const trigger = q('[data-test="select"] button');
    trigger.click();
    await settle();
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    await clickOutside();
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(host.country()).toBeNull();
  });

  it('Combobox: un clic fuera lo cierra y descarta lo escrito', async () => {
    const { host, q, settle, clickOutside } = await setup();
    const input = q<HTMLInputElement>('[data-test="combobox"] input');
    input.focus();
    input.value = 'pe';
    input.dispatchEvent(new InputEvent('input', { bubbles: true }));
    await settle();
    expect(input.getAttribute('aria-expanded')).toBe('true');
    await clickOutside();
    expect(input.getAttribute('aria-expanded')).toBe('false');
    expect(host.city()).toBeNull();
  });

  it('Number Input: «−» resta y «+» suma', async () => {
    const { host, q, settle } = await setup();
    const press = async (name: string) => {
      const button = q(`[data-test="number"] button[aria-label^="${name}"]`);
      button.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, button: 0 }));
      button.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, button: 0 }));
      button.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      await settle();
    };
    await press('Decrease');
    expect(host.count()).toBe(2);
    await press('Decrease');
    expect(host.count()).toBe(1);
    await press('Increase');
    expect(host.count()).toBe(2);
  });

  it('Tabs: la flecha elige al pasar; si la app volvió a otra, Enter elige la enfocada', async () => {
    const { host, q, settle } = await setup();
    const press = async (key: string): Promise<void> => {
      const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
      document.activeElement!.dispatchEvent(event);
      await settle();
    };
    q('[data-test="tabs"] [role="tab"][aria-selected="true"]').focus();
    await press('ArrowRight');
    expect(document.activeElement!.textContent).toContain('Semana');
    expect(host.tab()).toBe('week');
    host.tab.set('day');
    await settle();
    await press('Enter');
    expect(host.tab()).toBe('week');
  });

  it('Data Table: «página siguiente» trae las filas que faltan', async () => {
    const { q, settle } = await setup();
    const names = () =>
      Array.from(document.querySelectorAll('mimi-data-table tbody tr')).map((row) =>
        row.textContent!.trim(),
      );
    expect(names()).toEqual(['Ana', 'Bea']);
    q('mimi-data-table button[aria-label="Next page"]').click();
    await settle();
    expect(names()).toEqual(['Ciro']);
  });

  it('Sheet: arrastrada más de la cuenta se cierra; un poco, vuelve a su sitio', async () => {
    const { host, q, settle } = await setup();
    host.sheet.set(true);
    await settle();
    const frame = q('mimi-sheet-frame');
    Object.defineProperty(frame, 'offsetHeight', { value: 400 });
    const handle = q('[data-slot="handle"]');
    const drag = async (to: number) => {
      const send = (type: string, clientY: number, at: number) => {
        const event = new PointerEvent(type, { bubbles: true, isPrimary: true, clientY });
        Object.defineProperty(event, 'timeStamp', { value: at });
        handle.dispatchEvent(event);
      };
      send('pointerdown', 100, 0);
      send('pointermove', 100 + to, 1000);
      send('pointerup', 100 + to, 1000);
      await settle();
    };
    await drag(20);
    expect(host.sheet()).toBe(true);
    await drag(300);
    expect(host.sheet()).toBe(false);
  });
});
