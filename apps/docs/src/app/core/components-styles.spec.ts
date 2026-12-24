import { TestBed } from '@angular/core/testing';
import type { ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import {
  COMPONENTS_STYLESHEET,
  COMPONENTS_STYLES_WAIT_MS,
  afterComponentsStyles,
  loadComponentsStyles,
} from './components-styles';

const state = (url: string) => ({ url }) as RouterStateSnapshot;
const route = {} as ActivatedRouteSnapshot;
const run = (url: string) =>
  TestBed.runInInjectionContext(() => loadComponentsStyles(route, state(url)));

describe('hoja de las páginas de componentes (M.23)', () => {
  const clean = () =>
    document.head.querySelectorAll('link[data-mimi-components]').forEach((l) => l.remove());
  // También antes (M.12, tanda 2): varios archivos de prueba comparten el `document` de un worker,
  // y las pruebas de páginas que navegan a /docs/components dejan la hoja en `<head>`. Por eso
  // «el resto de /docs no la pide» fallaba a veces en la batería completa y pasaba sola.
  beforeEach(clean);
  afterEach(clean);

  it('el resto de /docs no la pide', () => {
    expect(run('/docs/introduction')).toBe(true);
    expect(run('/docs/installation')).toBe(true);
    expect(document.head.querySelector('link[data-mimi-components]')).toBeNull();
  });

  it('una página de componentes la pide una vez y espera a que cargue', async () => {
    const pending = run('/docs/components/button') as Promise<boolean>;
    const link = document.head.querySelector<HTMLLinkElement>('link[data-mimi-components]')!;
    expect(link.getAttribute('href')).toBe(COMPONENTS_STYLESHEET);
    link.dispatchEvent(new Event('load'));
    await expect(pending).resolves.toBe(true);
    // Ya está: la siguiente página no vuelve a pedirla.
    expect(run('/docs/components/select')).toBe(true);
    expect(document.head.querySelectorAll('link[data-mimi-components]').length).toBe(1);
  });

  it('si ya se pidió y no ha llegado (la precarga, M.44), espera a la misma', async () => {
    const first = run('/docs/components/button') as Promise<boolean>;
    const second = run('/docs/components/select');
    expect(second).not.toBe(true);
    const links = document.head.querySelectorAll('link[data-mimi-components]');
    expect(links.length).toBe(1);
    links[0].dispatchEvent(new Event('load'));
    await expect(first).resolves.toBe(true);
    await expect(second as Promise<boolean>).resolves.toBe(true);
  });

  it('la página «Estados» también la pide (tiene todos los controles)', async () => {
    const pending = run('/docs/states') as Promise<boolean>;
    const link = document.head.querySelector<HTMLLinkElement>('link[data-mimi-components]')!;
    expect(link).not.toBeNull();
    link.dispatchEvent(new Event('load'));
    await expect(pending).resolves.toBe(true);
  });

  it('la guía «Formularios» también la pide (ejemplos vivos con Combobox y Radio Group)', async () => {
    const pending = run('/docs/forms') as Promise<boolean>;
    const link = document.head.querySelector<HTMLLinkElement>('link[data-mimi-components]')!;
    expect(link).not.toBeNull();
    link.dispatchEvent(new Event('load'));
    await expect(pending).resolves.toBe(true);
  });

  it('«Para IA» también la pide (sus piezas tienen las clases solo en ella, 1.0-25)', async () => {
    const pending = run('/docs/ai') as Promise<boolean>;
    const link = document.head.querySelector<HTMLLinkElement>('link[data-mimi-components]')!;
    expect(link).not.toBeNull();
    link.dispatchEvent(new Event('load'));
    await expect(pending).resolves.toBe(true);
  });

  it.each(['/docs/theme', '/docs/sizes', '/docs/blocks/login-01'])(
    '%s también la pide: Checkbox, Switch, Avatar y Toggle Group no van en el CSS global',
    async (url) => {
      const pending = run(url) as Promise<boolean>;
      const link = document.head.querySelector<HTMLLinkElement>('link[data-mimi-components]')!;
      expect(link).not.toBeNull();
      link.dispatchEvent(new Event('load'));
      await expect(pending).resolves.toBe(true);
    },
  );

  it('si la hoja se demora más que el tope, la página se pinta igual', async () => {
    TestBed.configureTestingModule({
      providers: [{ provide: COMPONENTS_STYLES_WAIT_MS, useValue: 20 }],
    });
    await expect(run('/docs/components/chip') as Promise<boolean>).resolves.toBe(true);
  });

  // El buscador y el menú de secciones: Command tiene sus clases solo en la hoja (M.55).
  it('afterComponentsStyles abre cuando llega la hoja, en cualquier página', async () => {
    const opened = vi.fn();
    afterComponentsStyles(document, 3000, opened);
    const link = document.head.querySelector<HTMLLinkElement>('link[data-mimi-components]')!;
    expect(link.getAttribute('href')).toBe(COMPONENTS_STYLESHEET);
    await Promise.resolve();
    expect(opened).not.toHaveBeenCalled();
    link.dispatchEvent(new Event('load'));
    await vi.waitFor(() => expect(opened).toHaveBeenCalledTimes(1));
    // Ya está: la siguiente vez, enseguida.
    afterComponentsStyles(document, 3000, opened);
    expect(opened).toHaveBeenCalledTimes(2);
  });

  it('afterComponentsStyles abre igual si la hoja se demora más que el tope', async () => {
    const opened = vi.fn();
    afterComponentsStyles(document, 20, opened);
    expect(opened).not.toHaveBeenCalled();
    await vi.waitFor(() => expect(opened).toHaveBeenCalledTimes(1));
  });

  it('si la hoja no llega, la página se pinta igual', async () => {
    const pending = run('/docs/components/tree') as Promise<boolean>;
    document.head
      .querySelector<HTMLLinkElement>('link[data-mimi-components]')!
      .dispatchEvent(new Event('error'));
    await expect(pending).resolves.toBe(true);
  });
});
