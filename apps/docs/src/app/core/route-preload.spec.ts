import { APP_BASE_HREF } from '@angular/common';
import {
  Component,
  DestroyRef,
  EnvironmentInjector,
  type Type,
  createEnvironmentInjector,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { type Routes, provideRouter } from '@angular/router';
import { preloadRoute, preloadSite, startRoutePreload } from './route-preload';

@Component({ template: '' })
class Page {}

/** Precarga de las páginas del sitio (M.44): al pasar el ratón, al enfocar o al tocar un enlace. */
describe('precarga de rutas', () => {
  const setup = () => {
    const loads = { docs: 0, layout: 0, badge: 0, table: 0, home: 0, broken: 0 };
    const page =
      (name: keyof typeof loads): (() => Promise<Type<unknown>>) =>
      async () => {
        loads[name]++;
        return Page;
      };
    const children: Routes = [
      { path: '', pathMatch: 'full', redirectTo: 'components/badge' },
      { path: 'components/badge', loadComponent: page('badge') },
      { path: 'components/table', loadComponent: page('table') },
      {
        path: 'broken',
        loadComponent: () => {
          loads.broken++;
          return Promise.reject(new Error('sin red'));
        },
      },
    ];
    const routes: Routes = [
      { path: '', pathMatch: 'full', loadComponent: page('home') },
      {
        path: 'docs',
        loadComponent: page('layout'),
        loadChildren: async () => {
          loads.docs++;
          return children;
        },
      },
      { path: '**', loadComponent: page('broken') },
    ];
    return { loads, routes };
  };

  it('encuentra la página dentro de las rutas diferidas y pide su archivo y el del layout', async () => {
    const { loads, routes } = setup();
    await preloadRoute(routes, '/docs/components/table?x=1#api');
    expect(loads).toEqual({ docs: 1, layout: 1, badge: 0, table: 1, home: 0, broken: 0 });
    await preloadRoute(routes, '/');
    expect(loads.home).toBe(1);
  });

  it('sigue el redirect de /docs; una ruta que no existe no pide nada', async () => {
    const { loads, routes } = setup();
    await preloadRoute(routes, '/docs');
    expect(loads.badge).toBe(1);
    await preloadRoute(routes, '/no-existe');
    expect(loads.broken).toBe(0);
  });

  describe('la del sitio y la vida de la app', () => {
    const setupSite = () => {
      const { loads, routes } = setup();
      TestBed.configureTestingModule({
        providers: [provideRouter(routes), { provide: APP_BASE_HREF, useValue: '/' }],
      });
      const injector = createEnvironmentInjector([], TestBed.inject(EnvironmentInjector));
      return { loads, injector, destroyRef: injector.get(DestroyRef) };
    };
    const point = () => {
      const link = document.createElement('a');
      link.href = '/docs/components/table';
      document.body.appendChild(link);
      link.dispatchEvent(new Event('pointerover', { bubbles: true }));
      link.remove();
    };

    it('al destruirse la app, deja de escuchar', async () => {
      const { loads, injector, destroyRef } = setupSite();
      preloadSite(injector, destroyRef);
      injector.destroy();
      point();
      await new Promise((r) => setTimeout(r));
      expect(loads.table).toBe(0);
    });

    it('si el archivo llega con la app ya destruida, no hace nada', async () => {
      const { loads, injector, destroyRef } = setupSite();
      injector.destroy();
      expect(() => preloadSite(injector, destroyRef)).not.toThrow();
      point();
      await new Promise((r) => setTimeout(r));
      expect(loads.docs).toBe(0);
    });
  });

  describe('con los enlaces', () => {
    let stop: (() => void) | undefined;
    afterEach(() => {
      stop?.();
      document.body.querySelectorAll('[data-test-links]').forEach((el) => el.remove());
    });

    const links = (html: string) => {
      const box = document.createElement('div');
      box.dataset['testLinks'] = '';
      box.innerHTML = html;
      document.body.appendChild(box);
      return Array.from(box.querySelectorAll('a'));
    };
    const start = (base = '/', saveData = false) => {
      const asked: string[] = [];
      stop = startRoutePreload({
        document,
        base,
        saveData,
        preload: async (url) => {
          asked.push(url);
          if (url.includes('broken')) throw new Error('sin red');
        },
        common: ['/docs/components/separator'],
      });
      return asked;
    };
    const fire = (el: Element, type: string) =>
      el.dispatchEvent(new Event(type, { bubbles: true }));

    it('pide lo común al empezar, y cada página al pasar el ratón, enfocar o tocar, una sola vez', async () => {
      const asked = start();
      expect(asked).toEqual(['/docs/components/separator']);
      const [badge, table, card] = links(
        '<a href="/docs/components/badge"><b>Badge</b></a><a href="/docs/components/table">T</a><a href="/docs/components/card">C</a>',
      );
      fire(badge.querySelector('b')!, 'pointerover');
      fire(badge, 'pointerover');
      fire(table, 'focusin');
      fire(card, 'touchstart');
      expect(asked.slice(1)).toEqual([
        '/docs/components/badge',
        '/docs/components/table',
        '/docs/components/card',
      ]);
    });

    it('no pide enlaces de fuera, de otra pestaña, de descarga ni del otro idioma', () => {
      const asked = start('/en/');
      const all = links(
        '<a href="https://github.com/x">G</a><a href="/en/docs/x" target="_blank">N</a><a href="/en/a.svg" download>D</a><a href="/docs/theme">ES</a><a>sin</a><a href="/en/docs/theme">EN</a>',
      );
      for (const link of all) fire(link, 'pointerover');
      expect(asked).toEqual(['/docs/components/separator', '/docs/theme']);
    });

    it('con «ahorro de datos», solo lo que se señala', () => {
      const asked = start('/', true);
      expect(asked).toEqual([]);
      fire(links('<a href="/docs/theme">T</a>')[0], 'pointerover');
      expect(asked).toEqual(['/docs/theme']);
    });

    it('si falla (sin red), se puede volver a pedir', async () => {
      const asked = start();
      const [link] = links('<a href="/docs/broken">B</a>');
      fire(link, 'pointerover');
      await new Promise((r) => setTimeout(r));
      fire(link, 'pointerover');
      expect(asked.filter((u) => u === '/docs/broken').length).toBe(2);
    });
  });
});
