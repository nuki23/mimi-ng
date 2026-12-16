import { APP_BASE_HREF } from '@angular/common';
import { type DestroyRef, DOCUMENT, type Injector } from '@angular/core';
import { type Route, Router, type Routes } from '@angular/router';
import { requestComponentsStyles } from './components-styles';

/**
 * Precarga de las páginas del sitio (M.44). Con una red lenta, casi todo lo que tarda un clic es
 * descargar, y en serie: la hoja de los componentes, el archivo de la página y lo que importa.
 *
 * - **Medio segundo después de la primera página:** lo que comparten las demás.
 * - **Al señalar un enlace** (pasar el ratón, enfocarlo o tocarlo): su página.
 *
 * No se piden todas: son unos 700 kB, y en un teléfono con datos casi ninguna se abre. Con «ahorro
 * de datos» solo se pide lo que se señala.
 *
 * No usa `withPreloading`: una `PreloadingStrategy` recorre las rutas al terminar cada navegación,
 * sin saber qué enlace se señala, y el precargador de Angular iría en `main`. Este archivo se carga
 * con `import()` desde `app.ts`. `import()` guarda cada módulo: cuando el router pide la misma
 * página, ya está.
 */

/**
 * La precarga del sitio: la empieza `app.ts`, con la primera página ya pintada. Si la app ya no
 * está cuando llega este archivo, no hace nada; al destruirse, deja de escuchar.
 */
export function preloadSite(injector: Injector, destroyRef: DestroyRef): void {
  if (destroyRef.destroyed) return;
  const document = injector.get(DOCUMENT);
  const { config } = injector.get(Router);
  // Chrome lo tiene; Safari y Firefox, no.
  const { connection } = document.defaultView!.navigator as {
    connection?: { saveData?: boolean };
  };
  const stop = startRoutePreload({
    document,
    base: injector.get(APP_BASE_HREF, '/'),
    saveData: !!connection?.saveData,
    // Las páginas más chicas de su tipo: un componente y una guía.
    common: ['/docs/components/separator', '/docs/icons'],
    preload: (url) =>
      Promise.all([requestComponentsStyles(document, url), preloadRoute(config, url)]),
  });
  destroyRef.onDestroy(stop);
}

/** Pide el archivo de la página de `url` (y el de sus layouts), sin navegar. */
export async function preloadRoute(routes: Routes, url: string): Promise<void> {
  const segments = url
    .split(/[?#]/)[0]
    .split('/')
    .filter((s) => s);
  await load(routes, segments);
}

async function load(routes: Routes, segments: string[]): Promise<void> {
  const match = routes.find((route) => matches(route, segments));
  if (!match) return;
  const redirect = match.redirectTo;
  if (typeof redirect === 'string') return load(routes, redirect.split('/').filter(Boolean));
  const rest = segments.slice(partsOf(match).length);
  // Los children pueden ser diferidos (/docs): se piden a la vez que el layout.
  await Promise.all([
    match.loadComponent?.(),
    (async () => {
      const children = match.children ?? (await match.loadChildren?.());
      if (Array.isArray(children)) await load(children as Routes, rest);
    })(),
  ]);
}

const partsOf = (route: Route) => (route.path ?? '').split('/').filter(Boolean);

function matches(route: Route, segments: string[]): boolean {
  if (route.path === '**') return false;
  const parts = partsOf(route);
  const whole = !route.children && !route.loadChildren;
  if (parts.length > segments.length || (whole && parts.length !== segments.length)) return false;
  return parts.every((part, i) => part.startsWith(':') || part === segments[i]);
}

export interface RoutePreloadOptions {
  document: Document;
  /** La base de las rutas del idioma (`/` o `/en/`). */
  base: string;
  /** «Ahorro de datos» del navegador: sin lo común por adelantado. */
  saveData: boolean;
  /** Pide una página, por su ruta de Angular (`/docs/theme`). */
  preload: (url: string) => Promise<unknown>;
  /** Las páginas que traen lo que comparten las demás. */
  common: readonly string[];
}

/** Empieza a escuchar los enlaces del documento. Devuelve cómo parar (para las pruebas). */
export function startRoutePreload(options: RoutePreloadOptions): () => void {
  const { document, base, preload } = options;
  const asked = new Set<string>();
  const ask = (url: string) => {
    if (asked.has(url)) return;
    asked.add(url);
    // Sin red: al señalarlo otra vez, se vuelve a pedir. El clic muestra el error de siempre.
    preload(url).catch(() => asked.delete(url));
  };
  if (!options.saveData) options.common.forEach(ask);

  const onIntent = (event: Event) => {
    const link = (event.target as Element | null)?.closest?.('a');
    if (!link?.getAttribute('href') || link.target || link.hasAttribute('download')) return;
    const { origin, pathname } = new URL(link.href);
    if (origin !== document.location.origin || !pathname.startsWith(base)) return;
    ask(`/${pathname.slice(base.length)}`);
  };
  const types = ['pointerover', 'focusin', 'touchstart'];
  types.forEach((type) => document.addEventListener(type, onIntent, { passive: true }));
  return () => types.forEach((type) => document.removeEventListener(type, onIntent));
}
