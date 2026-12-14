import { TestBed } from '@angular/core/testing';
import { ThemeService } from '../../../core/theme.service';
import { SITE_LOCALE } from '../../../i18n/locale';
import { BlockFrame, MOBILE_WIDTH } from './block-frame';

/** Marco de la vista previa de un Block (B.1-g). */
describe('BlockFrame', () => {
  afterEach(() => document.querySelectorAll('app-block-frame').forEach((el) => el.remove()));

  function create(states = [{ id: 'loading', label: 'Cargando' }]) {
    const fixture = TestBed.createComponent(BlockFrame);
    fixture.componentRef.setInput('name', 'login-01');
    fixture.componentRef.setInput('states', states);
    const el = fixture.nativeElement as HTMLElement;
    // En el documento, para que el iframe tenga su propio documento (about:blank en jsdom).
    document.body.appendChild(el);
    fixture.detectChanges();
    const iframe = el.querySelector('iframe')!;
    const button = (text: string) =>
      [...el.querySelectorAll('button')].find((b) => b.textContent?.trim().startsWith(text))!;
    return { fixture, el, iframe, button };
  }

  it('iframe con la ruta de la vista previa y su título', () => {
    const { iframe, el } = create();
    expect(iframe.getAttribute('src')).toBe('/preview/blocks/login-01');
    expect(iframe.title).toBe('Vista previa de login-01');
    expect(el.querySelector('a[target="_blank"]')?.getAttribute('href')).toBe(
      '/preview/blocks/login-01',
    );
  });

  it('en inglés, el título del iframe también (1.0-22, revisión de accesibilidad I-1)', () => {
    TestBed.configureTestingModule({ providers: [{ provide: SITE_LOCALE, useValue: 'en' }] });
    const { iframe } = create();
    expect(iframe.title).toBe('Preview of login-01');
  });

  it('ancho móvil: 375 px', () => {
    const { iframe, button, fixture } = create();
    expect(iframe.classList).toContain('w-full');
    button('Móvil').click();
    fixture.detectChanges();
    expect(iframe.style.width).toBe(`${MOBILE_WIDTH}px`);
    expect(iframe.classList).not.toContain('w-full');
  });

  it('el estado va en la URL (?state=)', () => {
    const { iframe, button, fixture } = create();
    button('Cargando').click();
    fixture.detectChanges();
    expect(iframe.getAttribute('src')).toBe('/preview/blocks/login-01?state=loading');
  });

  // Revisor de la puerta de la 0.8.0 (H1): en 360 px, un estado largo se salía de su botón.
  // jsdom no maqueta: se mira que el grupo tenga su ancho propio dentro de un contenedor con
  // scroll horizontal (la medida la hace Playwright).
  it('el selector de estados no se encoge: ancho propio y scroll si no cabe', () => {
    const { el } = create([{ id: 'empty', label: 'Sin clientes ni actividad' }]);
    const group = el.querySelector<HTMLElement>('[aria-label="Estado del Block"]')!;
    expect(group.classList).toContain('w-max');
    const box = group.parentElement!;
    expect(box.dataset['slot']).toBe('states');
    expect(box.classList).toContain('overflow-x-auto');
    expect(box.classList).toContain('max-w-full');
  });

  it('sin estados no muestra su selector', () => {
    const { el } = create([]);
    expect(el.querySelector('[aria-label="Estado del Block"]')).toBeNull();
  });

  it('el modo va en el <html> del iframe, no en el del sitio; sigue al sitio por defecto', () => {
    const theme = TestBed.inject(ThemeService);
    // El sitio es oscuro por defecto (08/12/2026): la prueba parte del claro elegido.
    theme.setPreference('light');
    const { iframe, button, fixture } = create();
    // El entorno de pruebas no da documento al iframe: uno propio, como el de la vista previa.
    const frameDocument = document.implementation.createHTMLDocument('vista previa');
    Object.defineProperty(iframe, 'contentDocument', { value: frameDocument });
    const html = () => frameDocument.documentElement;
    frameDocument.documentElement.classList.add('dark');
    iframe.dispatchEvent(new Event('load'));
    TestBed.tick();
    expect(html().classList).not.toContain('dark');
    button('Oscuro').click();
    fixture.detectChanges();
    TestBed.tick();
    expect(html().classList).toContain('dark');
    expect(document.documentElement.classList).not.toContain('dark');
  });
});
