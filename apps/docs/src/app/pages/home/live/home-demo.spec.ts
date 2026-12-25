import { TestBed } from '@angular/core/testing';
import { COMPONENTS_STYLES_WAIT_MS } from '../../../core/components-styles';
import { SITE_LOCALE, type SiteLocale } from '../../../i18n/locale';
import { DEMO_TEXT, DEMO_VIEWS } from './demo-text';
import { DEMO_COMPONENTS, HomeDemo } from './home-demo';

const text = (node: Element | null | undefined) =>
  node?.textContent?.replace(/\s+/g, ' ').trim() ?? '';

describe('HomeDemo', () => {
  async function setup(locale: SiteLocale = 'es') {
    TestBed.configureTestingModule({
      providers: [
        { provide: COMPONENTS_STYLES_WAIT_MS, useValue: 0 },
        { provide: SITE_LOCALE, useValue: locale },
      ],
    });
    const fixture = TestBed.createComponent(HomeDemo);
    document.body.appendChild(fixture.nativeElement);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const tabs = () =>
      Array.from(
        el
          .querySelector('[role="tablist"]')!
          .querySelectorAll<HTMLButtonElement>(':scope > [role="tab"]'),
      );
    return {
      fixture,
      el,
      tabs,
      selected: () => text(tabs().find((t) => t.getAttribute('aria-selected') === 'true')),
      bar: () => el.querySelector('[data-slot="demo-progress"]'),
      toggle: () => el.querySelector<HTMLButtonElement>('[data-slot="demo-toggle"]')!,
      button: (label: string) =>
        Array.from(el.querySelectorAll<HTMLButtonElement>('button')).find(
          (b) => text(b) === label,
        )!,
      open: async (view: number) => {
        tabs()[view].click();
        await fixture.whenStable();
      },
    };
  }

  afterEach(() => {
    document.querySelectorAll('app-home-demo, [ng-version]').forEach((node) => node.remove());
  });

  it('cinco vistas con nombre, en pestañas', async () => {
    const { el, tabs, selected } = await setup();
    expect(tabs().map(text)).toEqual(['Panel', 'Proyecto', 'Calendario', 'Equipo', 'Ajustes']);
    expect(el.querySelector('[role="tablist"]')!.getAttribute('aria-label')).toBe(
      'Vistas del ejemplo',
    );
    expect(selected()).toBe('Panel');
  });

  // Con más tiempo: crea las cinco vistas, y con toda la batería a la vez se acerca a los 5 s.
  it(
    'al terminar la barra pasa a la siguiente, y de la última a la primera',
    { timeout: 20_000 },
    async () => {
      const { fixture, selected, bar } = await setup();
      for (const next of ['Proyecto', 'Calendario', 'Equipo', 'Ajustes', 'Panel']) {
        bar()!.dispatchEvent(new Event('animationend'));
        await fixture.whenStable();
        expect(selected()).toBe(next);
      }
    },
  );

  it('«Pausar» detiene la barra y «Reanudar» la sigue', async () => {
    const { fixture, bar, toggle } = await setup();
    expect(toggle().getAttribute('aria-label')).toBe('Pausar el cambio de vista');
    expect(bar()!.hasAttribute('data-paused')).toBe(false);
    toggle().click();
    await fixture.whenStable();
    expect(toggle().getAttribute('aria-label')).toBe('Reanudar el cambio de vista');
    expect(bar()!.hasAttribute('data-paused')).toBe(true);
    toggle().click();
    await fixture.whenStable();
    expect(bar()!.hasAttribute('data-paused')).toBe(false);
  });

  it('al elegir una vista se queda en ella; «Reanudar» vuelve a moverla', async () => {
    const { fixture, selected, bar, toggle, open } = await setup();
    await open(3);
    expect(selected()).toBe('Equipo');
    expect(bar()).toBeNull();
    toggle().click();
    await fixture.whenStable();
    expect(bar()).not.toBeNull();
  });

  it('al usar la demo deja de moverse (puede haber un panel abierto)', async () => {
    const { fixture, el, bar } = await setup();
    el.querySelector('app-demo-panel')!.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    await fixture.whenStable();
    expect(bar()).toBeNull();
  });

  it('Panel: busca pedidos sin tildes', async () => {
    const { fixture, el } = await setup();
    const rows = () => Array.from(el.querySelectorAll('app-demo-panel tbody tr')).map(text);
    expect(rows().length).toBe(7);
    const search = el.querySelector<HTMLInputElement>('app-demo-panel input[type="search"]')!;
    search.value = 'sofia';
    search.dispatchEvent(new Event('input', { bubbles: true }));
    await fixture.whenStable();
    expect(rows()).toEqual([expect.stringContaining('Sofía P.')]);
  });

  it('Proyecto: agrega una tarea y filtra las urgentes', async () => {
    const { fixture, el, open, button } = await setup();
    await open(1);
    const tasks = () => el.querySelectorAll('app-demo-project li[data-index]').length;
    expect(tasks()).toBe(7);
    expect(el.querySelector('app-demo-project')!.textContent).toContain('7 tareas · 2 en curso');
    button('Nueva tarea').click();
    await fixture.whenStable();
    expect(tasks()).toBe(8);
    button('Solo urgentes').click();
    await fixture.whenStable();
    expect(button('Solo urgentes').getAttribute('aria-pressed')).toBe('true');
    expect(tasks()).toBe(2);
  });

  it('Proyecto: una tarjeta pasa de columna con el teclado, cambian las cuentas y la demo se queda', async () => {
    const { fixture, el, open, toggle, bar, button } = await setup();
    await open(1);
    toggle().click(); // vuelve a cambiar sola
    await fixture.whenStable();
    expect(bar()).not.toBeNull();
    const counts = () =>
      Array.from(el.querySelectorAll('app-demo-project [mimiSortableHeader] [mimiBadge]')).map(
        text,
      );
    // «Página de precios» (P2) queda oculta con el filtro, y tiene que seguir en su columna.
    button('Solo urgentes').click();
    await fixture.whenStable();
    expect(counts()).toEqual(['2', '2', '2', '1']);
    const handle = () =>
      el.querySelector<HTMLElement>('[aria-label="Reordenar Menú inferior en el teléfono"]')!;
    for (const key of [' ', 'ArrowRight', ' ']) {
      handle().focus();
      handle().dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
      await fixture.whenStable();
    }
    expect(counts()).toEqual(['2', '1', '3', '1']);
    expect(el.querySelector('app-demo-project')!.textContent).toContain('7 tareas · 3 en curso');
    expect(bar()).toBeNull();
  });

  it('cada vista anuncia lo que cambia al usarla', async () => {
    const { fixture, el, open, button } = await setup();
    const status = (view: string) =>
      text(el.querySelector(`app-demo-${view} [role="status"][data-slot="news"]`));
    const type = async (view: string, value: string) => {
      const input = el.querySelector<HTMLInputElement>(`app-demo-${view} input[type="search"]`)!;
      input.value = value;
      input.dispatchEvent(new Event('input', { bubbles: true }));
      await fixture.whenStable();
    };
    await type('panel', 'sofia');
    expect(status('panel')).toBe('1 pedido');
    await type('panel', 'zzz');
    expect(status('panel')).toBe('Ningún pedido con ese nombre.');

    await open(1);
    button('Solo urgentes').click();
    await fixture.whenStable();
    expect(status('project')).toBe('2 tareas a la vista');
    // La tarea nueva no es urgente: se quita el filtro para que se vea.
    button('Nueva tarea').click();
    await fixture.whenStable();
    expect(status('project')).toBe('Tarea nueva, en Ideas');
    expect(button('Solo urgentes').getAttribute('aria-pressed')).toBe('false');
    expect(el.querySelector('app-demo-project')!.textContent).toContain('Tarea nueva');

    await open(2);
    button('Reunión').click();
    await fixture.whenStable();
    expect(status('calendar')).toContain('5 eventos');

    await open(3);
    const view = el.querySelector('app-demo-team')!;
    Array.from(view.querySelectorAll<HTMLButtonElement>('[role="radio"]'))
      .find((b) => text(b).startsWith('Ventas'))!
      .click();
    await fixture.whenStable();
    expect(status('team')).toBe('3 personas');
    await type('team', 'lucia');
    expect(status('team')).toBe('1 persona');
  });

  it('Calendario: al mover una reunión, el foco se queda en la vista', async () => {
    const { fixture, el, open, button } = await setup();
    await open(2);
    button('Revisión de diseño').click();
    await fixture.whenStable();
    const move = Array.from(document.querySelectorAll<HTMLButtonElement>('button')).find(
      (b) => text(b) === 'Mover',
    )!;
    move.focus();
    move.click();
    await fixture.whenStable();
    await expect
      .poll(() => el.querySelector('app-demo-calendar')!.contains(document.activeElement))
      .toBe(true);
    expect(text(document.activeElement)).toContain('9 de diciembre');
  });

  it('usarla con el teclado también detiene el cambio de vista', async () => {
    const { fixture, el, bar } = await setup();
    expect(bar()).not.toBeNull();
    el.querySelector('app-demo-panel button')!.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
    );
    await fixture.whenStable();
    expect(bar()).toBeNull();
  });

  it('Calendario: catorce reuniones, cuatro el día 9, y agrega otra', async () => {
    const { fixture, el, open, button } = await setup();
    await open(2);
    const view = el.querySelector('app-demo-calendar')!;
    expect(view.textContent).toContain('miércoles, 9 de diciembre');
    expect(view.querySelectorAll('li').length).toBe(4);
    expect(text(view.querySelector('[mimiBadge]'))).toBe('4 eventos');
    button('Reunión').click();
    await fixture.whenStable();
    expect(view.querySelectorAll('li').length).toBe(5);
  });

  it('Equipo: selecciona la página, pasa a la siguiente y filtra por rol', async () => {
    const { fixture, el, open } = await setup();
    await open(3);
    const view = el.querySelector('app-demo-team')!;
    const rows = () => view.querySelectorAll('tbody tr').length;
    expect(view.textContent).toContain('2 seleccionadas');
    expect(rows()).toBe(8);
    view.querySelector<HTMLElement>('thead [role="checkbox"]')!.click();
    await fixture.whenStable();
    expect(view.textContent).toContain('8 seleccionadas');
    // La paginación, con sus textos en español y flotando.
    expect(view.querySelector('[data-slot="footer"]')!.getAttribute('data-position')).toBe(
      'floating',
    );
    expect(text(view.querySelector('[data-slot="range"]'))).toBe('1–8 de 12');
    view.querySelector<HTMLElement>('mimi-pagination button:last-of-type')!.click();
    await fixture.whenStable();
    expect(rows()).toBe(4);
    Array.from(view.querySelectorAll<HTMLButtonElement>('[role="radio"]'))
      .find((b) => text(b).startsWith('Desarrollo'))!
      .click();
    await fixture.whenStable();
    expect(rows()).toBe(5);
  });

  it('Ajustes: «Cancelar» devuelve lo que había', async () => {
    const { fixture, el, open, button } = await setup();
    await open(4);
    const name = el.querySelector<HTMLInputElement>('app-demo-settings input')!;
    name.value = 'Otra';
    name.dispatchEvent(new Event('input', { bubbles: true }));
    await fixture.whenStable();
    button('Cancelar').click();
    await fixture.whenStable();
    expect(name.value).toBe('Ana');
  });

  it('el pie nombra los componentes que usa la demo, ni uno más', async () => {
    const { el, open } = await setup();
    const selectors: Record<(typeof DEMO_COMPONENTS)[number], string> = {
      Card: '[mimiCard]',
      Badge: '[mimiBadge]',
      Button: 'button[mimiBtn]',
      'Toggle Group': 'mimi-toggle-group',
      'Date Range': 'mimi-date-range-picker',
      Table: 'table[mimiTable]',
      'Data Table': 'mimi-data-table',
      'Sortable List': 'mimi-sortable-list',
      Chip: 'mimi-chip',
      Avatar: 'mimi-avatar',
      Calendar: 'mimi-calendar',
      Popover: 'mimi-popover',
      Checkbox: 'mimi-checkbox',
      Pagination: 'mimi-pagination',
      Tabs: 'mimi-tabs',
      Input: 'input[mimiInput]',
      Textarea: 'textarea[mimiTextarea]',
      Select: 'mimi-select',
      Switch: 'mimi-switch',
      Slider: 'mimi-slider',
      // Sale al usar los botones, fuera de la demo.
      Toast: '[data-slot="live"]',
    };
    const seen = new Set<string>();
    for (let i = 0; i < DEMO_VIEWS.length; i++) {
      await open(i);
      for (const name of DEMO_COMPONENTS) if (el.querySelector(selectors[name])) seen.add(name);
    }
    expect([...seen].sort()).toEqual([...DEMO_COMPONENTS].sort());
    expect(el.textContent).toContain('Switch, Slider y Toast.');
  });

  it('en inglés, la misma demo con sus textos', async () => {
    const { tabs } = await setup('en');
    expect(tabs().map(text)).toEqual(DEMO_VIEWS.map((view) => DEMO_TEXT.en.views[view]));
  });
});
