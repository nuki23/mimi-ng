import { DOCUMENT } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { MobileNav } from './mobile-nav';
import { MobileNavService } from './mobile-nav.service';

describe('MobileNav', () => {
  let html: HTMLElement;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter([{ path: '**', children: [] }])] });
    html = TestBed.inject(DOCUMENT).documentElement;
    html.style.overflow = 'scroll';
  });

  afterEach(() => {
    html.style.overflow = '';
  });

  it('bloquea el scroll de la página al abrir y lo restaura al cerrar', async () => {
    const fixture = TestBed.createComponent(MobileNav);
    const nav = TestBed.inject(MobileNavService);
    await fixture.whenStable();
    const dialog = (fixture.nativeElement as HTMLElement).querySelector('dialog')!;

    nav.open();
    await fixture.whenStable();
    expect(html.style.overflow).toBe('hidden');
    expect(dialog.open).toBe(true);

    nav.close();
    await fixture.whenStable();
    expect(html.style.overflow).toBe('scroll');
    expect(dialog.open).toBe(false);
  });

  it('restaura el scroll si se destruye estando abierto', async () => {
    const fixture = TestBed.createComponent(MobileNav);
    TestBed.inject(MobileNavService).open();
    await fixture.whenStable();
    expect(html.style.overflow).toBe('hidden');

    fixture.destroy();
    expect(html.style.overflow).toBe('scroll');
  });

  it('carga la barra lateral al abrirlo por primera vez y la conserva al cerrarlo (M.13)', async () => {
    const fixture = TestBed.createComponent(MobileNav);
    const nav = TestBed.inject(MobileNavService);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('app-docs-sidebar')).toBeNull();

    nav.open();
    await fixture.whenStable();
    const links = el.querySelectorAll('dialog nav a');
    expect(links.length).toBeGreaterThan(30);
    expect(links[0].getAttribute('href')).toBe('/docs/introduction');

    nav.close();
    await fixture.whenStable();
    expect(el.querySelector('app-docs-sidebar')).not.toBeNull();
  });

  it('marca la sección actual, para la vista y para los lectores (M.37)', async () => {
    const fixture = TestBed.createComponent(MobileNav);
    const links = () =>
      Array.from(
        (fixture.nativeElement as HTMLElement).querySelectorAll('nav[aria-label="Principal"] a'),
      );
    const current = () =>
      links()
        .filter((a) => a.getAttribute('aria-current') === 'true')
        .map((a) => a.textContent!.trim());
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/');
    await fixture.whenStable();
    expect(current()).toEqual([]);
    await router.navigateByUrl('/docs/components/card');
    await fixture.whenStable();
    expect(current()).toEqual(['Componentes']);
    expect(links()[0].className).toContain('aria-[current=true]:bg-muted');
    await router.navigateByUrl('/docs/theme');
    await fixture.whenStable();
    expect(current()).toEqual(['Docs']);
  });

  it('«Idioma» nombra el grupo una sola vez: el texto visible no se lee (M.37)', async () => {
    const fixture = TestBed.createComponent(MobileNav);
    await fixture.whenStable();
    const group = (fixture.nativeElement as HTMLElement).querySelector('[role="group"]')!;
    expect(group.getAttribute('aria-label')).toBe('Idioma');
    const visible = Array.from(group.children).find((el) => el.textContent!.trim() === 'Idioma')!;
    expect(visible.getAttribute('aria-hidden')).toBe('true');
  });

  it('se cierra con un clic en el fondo, pero no con un clic dentro del panel', async () => {
    const fixture = TestBed.createComponent(MobileNav);
    const nav = TestBed.inject(MobileNavService);
    nav.open();
    await fixture.whenStable();
    const dialog = (fixture.nativeElement as HTMLElement).querySelector('dialog')!;

    dialog.querySelector('nav')!.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(nav.isOpen()).toBe(true);

    dialog.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(nav.isOpen()).toBe(false);
  });
});
