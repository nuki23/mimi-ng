import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { MobileNav } from './mobile-nav';
import { MobileNavService } from './mobile-nav.service';

/** El menú del teléfono es el Sheet de Mimi (M.50): su contenido va en un overlay, no en el host. */
describe('MobileNav', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter([{ path: '**', children: [] }])] });
  });

  const dialog = () => document.querySelector<HTMLElement>('[role="dialog"]');
  const frame = () => document.querySelector<HTMLElement>('mimi-sheet-frame');

  async function openMenu() {
    const fixture = TestBed.createComponent(MobileNav);
    const nav = TestBed.inject(MobileNavService);
    nav.open();
    await fixture.whenStable();
    return { fixture, nav };
  }

  it('es el Sheet de Mimi: diálogo modal con nombre, desde la izquierda y separado de los bordes', async () => {
    const { fixture, nav } = await openMenu();
    expect(dialog()!.getAttribute('aria-label')).toBe('Navegación');
    expect(dialog()!.getAttribute('aria-modal')).toBe('true');
    expect(frame()!.getAttribute('data-side')).toBe('left');
    // Sin cambiar el margen ni el radio de Sheet: el aspecto es el de las demás hojas.
    expect(frame()!.className).not.toMatch(/rounded-none|--mimi-sheet-inset:0/);

    nav.close();
    await fixture.whenStable();
    await vi.waitFor(() => expect(dialog()).toBeNull());
  });

  it('trae las páginas de la documentación', async () => {
    await openMenu();
    const links = dialog()!.querySelectorAll('app-docs-sidebar a');
    expect(links.length).toBeGreaterThan(30);
    expect(links[0].getAttribute('href')).toBe('/docs/introduction');
  });

  it('marca la sección actual, para la vista y para los lectores (M.37)', async () => {
    const { fixture, nav } = await openMenu();
    const links = () =>
      Array.from(dialog()!.querySelectorAll('nav[aria-label="Principal"] a')) as HTMLElement[];
    const current = () =>
      links()
        .filter((a) => a.getAttribute('aria-current') === 'true')
        .map((a) => a.textContent!.trim());
    const goTo = async (url: string) => {
      await TestBed.inject(Router).navigateByUrl(url);
      await fixture.whenStable();
      await vi.waitFor(() => expect(dialog()).toBeNull());
      nav.open();
      await fixture.whenStable();
    };
    expect(current()).toEqual([]);
    await goTo('/docs/components/card');
    expect(current()).toEqual(['Componentes']);
    // Todos con las clases del menú (el violeta suave de la actual sale de `aria-current`).
    for (const link of links()) expect(link.className).toContain('aria-[current]:font-semibold');
    await goTo('/docs/theme');
    expect(current()).toEqual(['Docs']);
  });

  it('«Idioma» nombra el grupo una sola vez: el texto visible no se lee (M.37)', async () => {
    await openMenu();
    const group = dialog()!.querySelector('[role="group"]')!;
    expect(group.getAttribute('aria-label')).toBe('Idioma');
    const visible = Array.from(group.children).find((el) => el.textContent!.trim() === 'Idioma')!;
    expect(visible.getAttribute('aria-hidden')).toBe('true');
  });

  it('se cierra al navegar y al tocar un enlace, aunque sea el de la página actual', async () => {
    const { fixture, nav } = await openMenu();
    await TestBed.inject(Router).navigateByUrl('/docs/theme');
    expect(nav.isOpen()).toBe(false);
    await fixture.whenStable();
    await vi.waitFor(() => expect(dialog()).toBeNull());

    nav.open();
    await fixture.whenStable();
    dialog()!.querySelector('nav')!.click();
    expect(nav.isOpen()).toBe(true);
    dialog()!.querySelector<HTMLElement>('a[href="/docs/theme"]')!.click();
    expect(nav.isOpen()).toBe(false);
  });

  it('si se destruye abierto, queda cerrado (al pasar a la vista previa de un Block)', async () => {
    const { fixture, nav } = await openMenu();
    fixture.destroy();
    expect(nav.isOpen()).toBe(false);
    expect(dialog()).toBeNull();
  });
});
