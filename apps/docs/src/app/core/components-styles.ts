import { DOCUMENT } from '@angular/common';
import { InjectionToken, inject } from '@angular/core';
import type { CanActivateChildFn } from '@angular/router';

/** Hoja de las páginas de componentes (angular.json, `inject: false`; M.23). */
export const COMPONENTS_STYLESHEET = 'components.css';

/**
 * Cuánto se espera a la hoja, como máximo (ms). Si no llega en ese tiempo la página se pinta igual.
 * Las pruebas lo ponen en 0: jsdom no carga hojas y no dispara `load`.
 */
export const COMPONENTS_STYLES_WAIT_MS = new InjectionToken<number>('COMPONENTS_STYLES_WAIT_MS', {
  providedIn: 'root',
  factory: () => 3000,
});

/**
 * Páginas que necesitan la hoja: las de componentes, «Estados» (todos los controles juntos) y
 * «Formularios» (ejemplos vivos con Combobox, Radio Group…).
 */
const COMPONENTS_PREFIXES = ['/docs/components', '/docs/states', '/docs/forms'];

/** Las hojas pedidas que todavía no llegan. */
const pending = new WeakMap<HTMLLinkElement, Promise<boolean>>();

/**
 * Pide la hoja si `url` la necesita, una sola vez. Devuelve `true` si ya está (o no hace falta), o
 * la espera: la usan la guarda (abajo) y la precarga de rutas (`route-preload.ts`, M.44).
 */
export function requestComponentsStyles(document: Document, url: string): true | Promise<boolean> {
  if (!COMPONENTS_PREFIXES.some((prefix) => url.startsWith(prefix))) return true;
  const existing = document.head.querySelector<HTMLLinkElement>('link[data-mimi-components]');
  if (existing) return pending.get(existing) ?? true;
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = COMPONENTS_STYLESHEET;
  link.dataset['mimiComponents'] = '';
  const arrival = new Promise<boolean>((resolve) => {
    // Si no llega (error), la página se pinta igual en vez de quedarse en blanco.
    link.onload = link.onerror = () => {
      pending.delete(link);
      resolve(true);
    };
  });
  pending.set(link, arrival);
  document.head.appendChild(link);
  return arrival;
}

/**
 * Pide `components.css` la primera vez que se entra en una página de componentes y espera a que
 * llegue (o falle, o se demore) antes de pintarla: así no hay un parpadeo sin estilos. Va como
 * `canActivateChild` de /docs (app.routes.ts); el resto de /docs no la pide.
 */
export const loadComponentsStyles: CanActivateChildFn = (_route, state) => {
  const wait = inject(COMPONENTS_STYLES_WAIT_MS);
  const arrival = requestComponentsStyles(inject(DOCUMENT), state.url);
  if (arrival === true) return true;
  return Promise.race([
    arrival,
    new Promise<boolean>((resolve) => setTimeout(() => resolve(true), wait)),
  ]);
};
