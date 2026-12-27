import { Component, DOCUMENT } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { SiteSizeService } from '../core/site-size.service';
import { SITE_LOCALE } from '../i18n/locale';
import { SiteLocaleService } from '../i18n/site-locale.service';
import { MobileNav } from './mobile-nav';
import { MobileNavService } from './mobile-nav.service';
import { SiteHeader } from './site-header';
import { SiteHeaderMenus } from './site-header-menus';
import { SITE_SECTIONS, siteSection } from './site-sections';

@Component({ template: '' })
class Empty {}

describe('cabecera del sitio (diseño nuevo, 08/12/2026; D11)', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideRouter([{ path: '**', component: Empty }])],
    });
  });

  afterEach(() => localStorage.clear());

  it('siteSection: Docs, Componentes, Blocks o ninguna', () => {
    expect(siteSection('/docs/installation')).toBe('docs');
    expect(siteSection('/docs/components/button#uso')).toBe('components');
    expect(siteSection('/docs/blocks/login-01?x=1')).toBe('blocks');
    expect(siteSection('/docs')).toBe('docs');
    expect(siteSection('/')).toBeNull();
    expect(siteSection('/docsx')).toBeNull();
    expect(SITE_SECTIONS.map((s) => s.label)).toEqual(['Docs', 'Componentes', 'Blocks']);
  });

  it('la navegación «Principal» marca la sección actual con aria-current', async () => {
    const fixture = TestBed.createComponent(SiteHeader);
    await TestBed.inject(Router).navigateByUrl('/docs/components/button');
    await fixture.whenStable();
    const nav = (fixture.nativeElement as HTMLElement).querySelector(
      'nav[aria-label="Principal"]',
    )!;
    const links = [...nav.querySelectorAll('a')];
    expect(links.map((a) => a.textContent!.trim())).toEqual(['Docs', 'Componentes', 'Blocks']);
    expect(links.map((a) => a.getAttribute('aria-current'))).toEqual([null, 'true', null]);
    expect(links.map((a) => a.getAttribute('href'))).toEqual([
      '/docs/introduction',
      '/docs/components',
      '/docs/blocks',
    ]);

    await TestBed.inject(Router).navigateByUrl('/docs/installation');
    await fixture.whenStable();
    expect(links.map((a) => a.getAttribute('aria-current'))).toEqual(['true', null, null]);
  });

  it('el botón de modo cambia el modo y su nombre (oscuro por defecto)', async () => {
    const fixture = TestBed.createComponent(SiteHeader);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const html = TestBed.inject(DOCUMENT).documentElement;
    const button = el.querySelector<HTMLButtonElement>('[aria-label="Cambiar a modo claro"]')!;
    expect(html.classList.contains('dark')).toBe(true);
    button.click();
    await fixture.whenStable();
    expect(button.getAttribute('aria-label')).toBe('Cambiar a modo oscuro');
    expect(html.classList.contains('dark')).toBe(false);
    html.classList.remove('dark');
  });

  it('menú Idioma (1.0-22): Español marcado y English activo, que abre la página en inglés', async () => {
    const switchTo = vi.fn();
    TestBed.overrideProvider(SiteLocaleService, { useValue: { switchTo } });
    const fixture = TestBed.createComponent(SiteHeaderMenus);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const lang = [...el.querySelectorAll<HTMLButtonElement>('button')].find(
      (b) => b.textContent!.trim() === 'ES, idioma: Español',
    )!;
    lang.click();
    await fixture.whenStable();
    const items = () => [...document.querySelectorAll<HTMLElement>('[role="menuitemradio"]')];
    expect(items().map((i) => [i.textContent!.trim(), i.getAttribute('aria-checked')])).toEqual([
      ['Español', 'true'],
      ['English', 'false'],
    ]);
    expect(items()[1].getAttribute('aria-disabled')).not.toBe('true');
    // El idioma de cada opción, en el elemento con el rol (o un antepasado): es el que lee el
    // lector de pantalla al enfocarla (revisión de accesibilidad M-1).
    expect(items().map((i) => i.closest('[lang]')?.getAttribute('lang'))).toEqual(['es', 'en']);
    items()[1].click();
    await fixture.whenStable();
    expect(switchTo).toHaveBeenCalledWith('en');
  });

  it('en inglés, la cabecera y su menú Idioma están en inglés', async () => {
    TestBed.overrideProvider(SITE_LOCALE, { useValue: 'en' });
    const header = TestBed.createComponent(SiteHeader);
    await header.whenStable();
    const el = header.nativeElement as HTMLElement;
    expect([...el.querySelectorAll('nav a')].map((a) => a.textContent!.trim())).toEqual([
      'Docs',
      'Components',
      'Blocks',
    ]);
    expect(el.querySelector('[aria-label="Open menu"]')).not.toBeNull();
    const menus = TestBed.createComponent(SiteHeaderMenus);
    await menus.whenStable();
    const lang = [...(menus.nativeElement as HTMLElement).querySelectorAll('button')].find(
      (b) => b.textContent!.trim() === 'EN, language: English',
    );
    expect(lang).toBeDefined();
  });

  it('menú Tema: Mimi, el tamaño (sm por defecto) que cambia todo el sitio y «Crea el tuyo»', async () => {
    const fixture = TestBed.createComponent(SiteHeaderMenus);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const items = () => [...document.querySelectorAll<HTMLElement>('[role="menuitemradio"]')];
    const theme = el.querySelector<HTMLButtonElement>('[aria-label="Tema: Mimi"]')!;
    theme.click();
    await fixture.whenStable();
    const md = items().find((i) => i.textContent!.trim() === 'md')!;
    expect(
      items()
        .find((i) => i.textContent!.trim() === 'sm')!
        .getAttribute('aria-checked'),
    ).toBe('true');
    md.click();
    await fixture.whenStable();
    theme.click();
    await fixture.whenStable();
    const create = [...document.querySelectorAll<HTMLElement>('[role="menuitem"]')];
    expect(create.map((item) => item.textContent!.trim())).toEqual(['Crea el tuyo']);
    create[0].click();
    await fixture.whenStable();
    expect(TestBed.inject(Router).url).toBe('/docs/theme/editor');
    expect(TestBed.inject(SiteSizeService).size()).toBe('md');
    expect(TestBed.inject(DOCUMENT).documentElement.getAttribute('data-size')).toBe('md');
    TestBed.inject(DOCUMENT).documentElement.removeAttribute('data-size');
  });

  it('el menú del teléfono lleva la navegación principal, GitHub y el idioma', async () => {
    const fixture = TestBed.createComponent(MobileNav);
    TestBed.inject(MobileNavService).open();
    await fixture.whenStable();
    const el = document.querySelector('[role="dialog"]')!;
    const nav = el.querySelector('nav[aria-label="Principal"]')!;
    expect([...nav.querySelectorAll('a')].map((a) => a.textContent!.trim())).toEqual([
      'Docs',
      'Componentes',
      'Blocks',
      'GitHub',
    ]);
    const lang = el.querySelector('[role="group"][aria-label="Idioma"]')!;
    expect(lang.textContent).toContain('Español');
    // English es un botón (1.0-22), ya no «Pronto».
    expect(lang.textContent).not.toContain('Pronto');
    const english = lang.querySelector<HTMLButtonElement>('button[lang="en"]')!;
    expect(english.textContent!.trim()).toBe('English');
  });

  it('el English del menú del teléfono abre la página en inglés', async () => {
    const switchTo = vi.fn();
    TestBed.overrideProvider(SiteLocaleService, { useValue: { switchTo } });
    const fixture = TestBed.createComponent(MobileNav);
    TestBed.inject(MobileNavService).open();
    await fixture.whenStable();
    document.querySelector<HTMLButtonElement>('[role="dialog"] button[lang="en"]')!.click();
    expect(switchTo).toHaveBeenCalledWith('en');
  });
});
