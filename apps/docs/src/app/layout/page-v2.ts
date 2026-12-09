/**
 * Las páginas con la plantilla nueva (1.0-20, primera parte; diseño del 08/12/2026): Button,
 * login-01, Instalación e Introducción. En ellas el layout no pinta las migas (la página lleva su
 * propia cabecera, con las flechas), el contenido mide 820 px como máximo y «En esta página» suma
 * «Recursos». Las demás siguen con la plantilla de siempre hasta la segunda parte de la 1.0-20.
 */
export const PAGE_V2_PATHS: ReadonlySet<string> = new Set([
  '/docs/introduction',
  '/docs/installation',
  // Las guías (1.0-20, segunda parte).
  ...[
    'foundations',
    'customization',
    'sizes',
    'states',
    'theme',
    'icons',
    'accessibility',
    'compatibility',
    'migration',
  ].map((name) => `/docs/${name}`),
  '/docs/components/button',
  '/docs/components/badge',
  '/docs/components/input',
  '/docs/components/switch',
  // Formularios (1.0-20, segunda parte).
  ...[
    'textarea',
    'password',
    'number-input',
    'input-mask',
    'input-otp',
    'select',
    'combobox',
    'checkbox',
    'slider',
    'date-picker',
    'date-range',
    'color-picker',
    'file-upload',
    'tags-input',
    'toggle-group',
    'form-field',
    // Acciones y menús.
    'toolbar',
    'dropdown-menu',
    'context-menu',
    'command',
    // Ventanas y avisos.
    'dialog',
    'confirm',
    'sheet',
    'popover',
    'tooltip',
    'toast',
    // Datos.
    'table',
    'data-table',
    'tree',
    'sortable-list',
    'pagination',
    'avatar',
    // Estructura.
    'card',
    'accordion',
    'tabs',
    'separator',
    'stepper',
    // Estado y carga.
    'progress',
    'skeleton',
    'loading',
  ].map((name) => `/docs/components/${name}`),
]);

/**
 * ¿La URL es de una página con la plantilla nueva? Ignora el fragmento, la query y `/en`. Todos
 * los Blocks la tienen (segunda parte de la 1.0-20).
 */
export function isPageV2(url: string): boolean {
  const path = url.split(/[?#]/)[0].replace(/^\/en(?=\/)/, '');
  return PAGE_V2_PATHS.has(path) || /^\/docs\/blocks\/[a-z0-9-]+$/.test(path);
}

/** Un enlace de «Recursos», en «En esta página». */
export interface PageResource {
  label: string;
  href: string;
}

const REPO = 'https://github.com/nuki23/mimi-ng';

/** «Recursos» de una página nueva: el código fuente (si es un componente o un Block) y los cambios. */
export function pageResources(url: string): PageResource[] {
  const path = url.split(/[?#]/)[0];
  const component = /^\/docs\/components\/([a-z0-9-]+)$/.exec(path)?.[1];
  const block = /^\/docs\/blocks\/([a-z0-9-]+)$/.exec(path)?.[1];
  const source = component
    ? `${REPO}/tree/main/packages/ui-core/src/lib/components/${component}`
    : block
      ? `${REPO}/tree/main/packages/ui-core/src/lib/blocks/${block}`
      : null;
  return [
    ...(source ? [{ label: 'Código fuente', href: source }] : []),
    { label: 'Cambios (CHANGELOG)', href: `${REPO}/blob/main/CHANGELOG.md` },
  ];
}
