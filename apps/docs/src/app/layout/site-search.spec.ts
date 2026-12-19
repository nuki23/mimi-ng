import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { COMPONENTS_STYLES_WAIT_MS } from '../core/components-styles';
import { ThemeService } from '../core/theme.service';
import { INSTALL_COMMAND, SiteSearch, searchGroups } from './site-search';
import { shortcutLabel } from './site-search-trigger';

@Component({ template: '' })
class Empty {}

describe('buscador Ctrl K del sitio (5.8, D11)', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      // jsdom no carga hojas: sin esperar a la de los componentes (M.55).
      providers: [
        provideRouter([{ path: '**', component: Empty }]),
        { provide: COMPONENTS_STYLES_WAIT_MS, useValue: 0 },
      ],
    });
  });

  afterEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove('dark');
  });

  async function openSearch() {
    const fixture = TestBed.createComponent(SiteSearch);
    await fixture.whenStable();
    const field = (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>(
      '[data-slot="search-field"]',
    )!;
    field.click();
    await fixture.whenStable();
    const input = document.querySelector<HTMLInputElement>('[role="dialog"] input')!;
    return { fixture, input };
  }

  async function type(
    fixture: { whenStable(): Promise<unknown> },
    input: HTMLInputElement,
    text: string,
  ) {
    input.value = text;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await fixture.whenStable();
  }

  const options = () =>
    [...document.querySelectorAll<HTMLElement>('[role="dialog"] [role="option"]')].map((o) =>
      o.textContent!.trim(),
    );

  it('el campo dice Ctrl K (⌘ K en Mac) y abre el diálogo con el buscador', async () => {
    expect(shortcutLabel('Win32')).toBe('Ctrl K');
    expect(shortcutLabel('MacIntel')).toBe('⌘ K');
    const { input } = await openSearch();
    expect(document.querySelector('[role="dialog"]')!.getAttribute('aria-label')).toBe(
      'Buscar en la documentación',
    );
    expect(input.getAttribute('placeholder')).toBe('Buscar componentes, Blocks y guías…');
  });

  it('en el teléfono abre una hoja desde abajo, con el mismo buscador (M.50)', async () => {
    const original = window.matchMedia;
    window.matchMedia = ((query: string) => ({
      matches: query === '(max-width: 639.98px)',
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    })) as unknown as typeof window.matchMedia;
    try {
      const { fixture, input } = await openSearch();
      expect(fixture.componentInstance.sheet()).toBe(true);
      expect(fixture.componentInstance.open()).toBe(false);
      expect(document.querySelector('mimi-sheet-frame')!.getAttribute('data-side')).toBe('bottom');
      expect(document.querySelector('[role="dialog"]')!.getAttribute('aria-label')).toBe(
        'Buscar en la documentación',
      );
      await type(fixture, input, 'instalacion');
      expect(options()).toEqual(['Instalación']);
      // Escape cierra también con texto, como el diálogo de escritorio.
      input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      expect(fixture.componentInstance.sheet()).toBe(false);
    } finally {
      window.matchMedia = original;
    }
  });

  it('Ctrl K lo abre y lo cierra', async () => {
    const fixture = TestBed.createComponent(SiteSearch);
    await fixture.whenStable();
    const press = async () => {
      document.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true, cancelable: true }),
      );
      await fixture.whenStable();
    };
    await press();
    expect(fixture.componentInstance.open()).toBe(true);
    await press();
    expect(fixture.componentInstance.open()).toBe(false);
  });

  // CI de la 0.9.3 (13/12/2026), iPhone: el buscador diferido ya estaba en la página, pero su
  // campo aún sin las clases de `[class]` (llegan con la detección de cambios siguiente): visible
  // en el teléfono, con la lupa a todo el ancho, y la portada se desplazaba 50 px de lado.
  it('el campo de la cabecera está oculto en el teléfono desde que se crea, antes de sus enlaces', () => {
    const fixture = TestBed.createComponent(SiteSearch); // sin detectChanges: solo la creación
    const field = (fixture.nativeElement as HTMLElement).querySelector(
      '[data-slot="search-field"]',
    )!;
    expect(field.classList).toContain('max-lg:hidden');
  });

  it('agrupa en Componentes, Blocks, Guías y Acciones', async () => {
    await openSearch();
    const text = document.querySelector('[role="dialog"]')!.textContent!;
    for (const group of ['Componentes', 'Blocks', 'Guías', 'Acciones']) {
      expect(text, group).toContain(group);
    }
    expect(options()).toContain('Button');
    expect(options()).toContain('Inicio de sesión');
    expect(options()).toContain('Instalación');
    expect(options()).toContain(`Copiar ${INSTALL_COMMAND}`);
  });

  it('agrupa por la ruta, no por el título de la sección del menú; sin las páginas pendientes', () => {
    const groups = searchGroups([
      {
        title: 'Cualquiera',
        kind: 'start',
        items: [
          { title: 'Instalación', path: '/docs/installation', status: 'ready' },
          { title: 'Button', path: '/docs/components/button', status: 'ready' },
          { title: 'login-01', path: '/docs/blocks/login-01', status: 'ready' },
          { title: 'CLI', path: '/docs/cli', status: 'soon' },
        ],
      },
    ]);
    expect(groups.map((g) => [g.label, g.items.map((i) => i.label)])).toEqual([
      ['Componentes', ['Button']],
      ['Blocks', ['login-01']],
      ['Guías', ['Instalación']],
    ]);
    expect(groups[1].items[0].keywords).toEqual(['login-01', 'login 01']);
  });

  it('no distingue tildes, y un Block se encuentra por su id sin guion', async () => {
    const { fixture, input } = await openSearch();
    await type(fixture, input, 'instalacion');
    expect(options()).toEqual(['Instalación']);
    await type(fixture, input, 'login 01');
    expect(options()).toEqual(['Inicio de sesión']);
  });

  it('D-4 (08/12/2026): un Block se encuentra por su nombre, sin tildes, y por su id', async () => {
    const { fixture, input } = await openSearch();
    await type(fixture, input, 'codigo de verificacion');
    expect(options()).toEqual(['Código de verificación']);
    await type(fixture, input, 'otp-01');
    expect(options()).toEqual(['Código de verificación']);
    await type(fixture, input, 'kanban');
    expect(options()).toEqual(['Kanban']);
  });

  it('sin resultados sugiere el nombre en inglés', async () => {
    const { fixture, input } = await openSearch();
    await type(fixture, input, 'diálogo xyz');
    expect(options()).toEqual([]);
    expect(document.querySelector('[role="dialog"]')!.textContent).toContain('«Dialog»');
  });

  it('elegir una página navega y cierra; la acción de modo cambia el modo', async () => {
    const router = TestBed.inject(Router);
    const { fixture, input } = await openSearch();
    await type(fixture, input, 'date picker');
    const option = document.querySelector<HTMLElement>('[role="dialog"] [role="option"]')!;
    expect(option.textContent!.trim()).toBe('Date Picker');
    option.click();
    await fixture.whenStable();
    expect(router.url).toBe('/docs/components/date-picker');
    expect(fixture.componentInstance.open()).toBe(false);

    const theme = TestBed.inject(ThemeService);
    expect(theme.isDark()).toBe(true);
    fixture.componentInstance.open.set(true);
    await fixture.whenStable();
    const input2 = document.querySelector<HTMLInputElement>('[role="dialog"] input')!;
    await type(fixture, input2, 'modo claro');
    document.querySelector<HTMLElement>('[role="dialog"] [role="option"]')!.click();
    await fixture.whenStable();
    expect(theme.isDark()).toBe(false);
  });
});
