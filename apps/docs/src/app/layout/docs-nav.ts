/**
 * Configuración del menú lateral de la documentación. El menú, las migas, las flechas anterior y
 * siguiente, el buscador y la prueba de rutas salen de aquí: no escribir enlaces de la
 * documentación a mano en el HTML.
 *
 * Menú nuevo (diseño del 08/12/2026, `docs/diseno/sitio-nuevo.md`, «Plantilla de componente»):
 * los grupos Empezar, Para IA y los componentes por categoría; en las páginas de los Blocks, los
 * Blocks por grupo. Las guías que el diseño no nombra siguen en «Guías», para que ninguna quede
 * sin enlace (decisión pendiente del usuario: ver el informe `docs/auto/diseno-3a-2026-12-08.md`).
 *
 * - ready: la página existe y es un enlace.
 * - pending: la página todavía no existe; se ve atenuada y no es clicable.
 * - soon: llega más adelante; atenuada, no clicable y con la etiqueta «Pronto».
 */
import { NAV_TITLES_EN } from '../i18n/en/nav';
import { byLocale } from '../i18n/locale';

export type DocsNavStatus = 'ready' | 'pending' | 'soon';

export interface DocsNavItem {
  title: string;
  path: string;
  status: DocsNavStatus;
  /** Texto pequeño a la derecha: el id de un Block (`login-01`). */
  hint?: string;
}

/**
 * Qué agrupa cada sección: `start` (Empezar), `guides`, `ai` (Para IA), `components` (una
 * categoría de componentes), `blocks` (un grupo de Blocks) o `index` (las listas de componentes y de
 * Blocks).
 */
export type DocsNavKind = 'start' | 'guides' | 'ai' | 'index' | 'components' | 'blocks';

/** Las dos listas (`pages/docs/catalog/`): después de «Empezar», o la primera en los Blocks. */
export const COMPONENTS_INDEX = '/docs/components';
export const BLOCKS_INDEX = '/docs/blocks';

export interface DocsNavSection {
  title: string;
  kind: DocsNavKind;
  items: DocsNavItem[];
}

const ready = (title: string, path: string, hint?: string): DocsNavItem =>
  hint ? { title, path, status: 'ready', hint } : { title, path, status: 'ready' };
const soon = (title: string, path: string): DocsNavItem => ({ title, path, status: 'soon' });
const component = (title: string, name: string) => ready(title, `/docs/components/${name}`);
const block = (title: string, id: string) => ready(title, `/docs/blocks/${id}`, id);

/** El menú en español: la fuente. El de esta carga de la página es `DOCS_NAV`. */
export const DOCS_NAV_ES: DocsNavSection[] = [
  {
    title: 'Empezar',
    kind: 'start',
    items: [
      ready('Introducción', '/docs/introduction'),
      ready('Instalación', '/docs/installation'),
      ready('Tema', '/docs/theme'),
      soon('CLI', '/docs/cli'),
      soon('Versiones', '/docs/versions'),
      soon('Buenas prácticas', '/docs/best-practices'),
    ],
  },
  // Después de «Empezar», como en el diseño. Cada una sale solo en su menú (`docsNavFor`).
  {
    title: 'Explorar',
    kind: 'index',
    items: [ready('Componentes', COMPONENTS_INDEX), ready('Blocks', BLOCKS_INDEX)],
  },
  {
    title: 'Guías',
    kind: 'guides',
    items: [
      ready('Fundamentos', '/docs/foundations'),
      ready('Personalización', '/docs/customization'),
      ready('Tamaños', '/docs/sizes'),
      ready('Estados', '/docs/states'),
      ready('Formularios', '/docs/forms'),
      ready('Iconos', '/docs/icons'),
      ready('Actualizar', '/docs/updating'),
      ready('Pruebas', '/docs/testing'),
      ready('Accesibilidad', '/docs/accessibility'),
      ready('Compatibilidad', '/docs/compatibility'),
      ready('Migrar desde PrimeNG / NG-ZORRO', '/docs/migration'),
    ],
  },
  {
    title: 'Para IA',
    kind: 'ai',
    items: [
      // La página los explica a todos (1.0-25); lo que lleva «Pronto» tendrá la suya si la necesita.
      ready('Para IA', '/docs/ai'),
      ready('mimi.json', '/docs/ai/manifest'),
      soon('ng g mimi-ai', '/docs/ai/install'),
      soon('Comandos /mimi', '/docs/ai/commands'),
      soon('mimi:check', '/docs/ai/check'),
      soon('MCP', '/docs/ai/mcp'),
    ],
  },
  // Los componentes por categoría, como en el diseño. Menu y Chip no tienen página propia: no se
  // instalan solos (Calendar sí, y la tiene desde la 0.13.0).
  {
    title: 'Formularios',
    kind: 'components',
    items: [
      component('Input', 'input'),
      component('Input Group', 'input-group'),
      component('Textarea', 'textarea'),
      component('Password', 'password'),
      component('Number Input', 'number-input'),
      component('Input Mask', 'input-mask'),
      component('Input OTP', 'input-otp'),
      component('Select', 'select'),
      component('Combobox', 'combobox'),
      component('Checkbox', 'checkbox'),
      component('Radio Group', 'radio-group'),
      component('Switch', 'switch'),
      component('Slider', 'slider'),
      component('Rating', 'rating'),
      component('Calendar', 'calendar'),
      component('Date Picker', 'date-picker'),
      component('Date Range', 'date-range'),
      component('Time Picker', 'time-picker'),
      component('Color Picker', 'color-picker'),
      component('File Upload', 'file-upload'),
      component('Tags Input', 'tags-input'),
      component('Toggle Group', 'toggle-group'),
      component('FormField', 'form-field'),
    ],
  },
  {
    title: 'Acciones y menús',
    kind: 'components',
    items: [
      component('Button', 'button'),
      component('Button Group', 'button-group'),
      component('Toolbar', 'toolbar'),
      component('Dropdown Menu', 'dropdown-menu'),
      component('Context Menu', 'context-menu'),
      component('Command', 'command'),
    ],
  },
  {
    title: 'Ventanas y avisos',
    kind: 'components',
    items: [
      component('Dialog', 'dialog'),
      component('Confirm', 'confirm'),
      component('Sheet', 'sheet'),
      component('Popover', 'popover'),
      component('Tooltip', 'tooltip'),
      component('Toast', 'toast'),
    ],
  },
  {
    title: 'Datos',
    kind: 'components',
    items: [
      component('Table', 'table'),
      component('Data Table', 'data-table'),
      component('Tree', 'tree'),
      component('Sortable List', 'sortable-list'),
      component('Pagination', 'pagination'),
      component('Avatar', 'avatar'),
      component('Badge', 'badge'),
      component('Image Preview', 'image-preview'),
    ],
  },
  {
    title: 'Estructura',
    kind: 'components',
    items: [
      component('Card', 'card'),
      component('Sidebar', 'sidebar'),
      component('Accordion', 'accordion'),
      component('Tabs', 'tabs'),
      component('Separator', 'separator'),
      component('Scroll Area', 'scroll-area'),
      component('Stepper', 'stepper'),
      component('Timeline', 'timeline'),
    ],
  },
  {
    title: 'Estado y carga',
    kind: 'components',
    items: [
      component('Progress', 'progress'),
      component('Skeleton', 'skeleton'),
      component('Loading', 'loading'),
      component('Empty', 'empty'),
    ],
  },
  // Pantallas enteras (B.1): no cuentan como componentes. En sus páginas, el menú muestra solo
  // estos grupos (diseño, «Plantilla de Block»). Cada Block, con su nombre en español y su id a la
  // derecha (D-4, decidido por el usuario el 08/12/2026). Solo del sitio: el registro de la CLI no
  // cambia.
  {
    title: 'Autenticación',
    kind: 'blocks',
    items: [
      block('Inicio de sesión', 'login-01'),
      block('Inicio dividido', 'login-02'),
      block('Registro', 'signup-01'),
      block('Código de verificación', 'otp-01'),
    ],
  },
  {
    title: 'Aplicación',
    kind: 'blocks',
    items: [
      block('Panel', 'dashboard-01'),
      block('Tabla', 'table-01'),
      block('Ajustes', 'settings-01'),
      block('Kanban', 'kanban-01'),
    ],
  },
  {
    title: 'Marketing',
    kind: 'blocks',
    items: [block('Precios', 'pricing-01')],
  },
];

/** Un menú con los títulos en inglés (los que no están en `titles` se quedan: los componentes). */
export function localizeNav(
  nav: readonly DocsNavSection[],
  titles: Readonly<Record<string, string>>,
): DocsNavSection[] {
  const t = (title: string) => titles[title] ?? title;
  return nav.map((section) => ({
    ...section,
    title: t(section.title),
    items: section.items.map((item) => ({ ...item, title: t(item.title) })),
  }));
}

/** El menú en inglés (1.0-22). */
export const DOCS_NAV_EN: DocsNavSection[] = localizeNav(DOCS_NAV_ES, NAV_TITLES_EN);

/** El menú en el idioma de esta carga de la página (el idioma no cambia sin recargar). */
export const DOCS_NAV: DocsNavSection[] = byLocale(DOCS_NAV_ES, DOCS_NAV_EN);

/** Las páginas de un tipo de sección, en el orden del menú. */
export function docsNavItems(kinds: readonly DocsNavKind[], nav = DOCS_NAV): DocsNavItem[] {
  return nav.filter((s) => kinds.includes(s.kind)).flatMap((s) => s.items);
}

/** El nombre de un Block en el menú («Inicio de sesión»; D-4); si no está, su id. */
export function blockTitle(id: string, nav = DOCS_NAV): string {
  return docsNavItems(['blocks'], nav).find((item) => item.hint === id)?.title ?? id;
}

/** El título de la pestaña de un Block: «Inicio de sesión (login-01) · Blocks · Mimi». */
export function blockRouteTitle(id: string, nav = DOCS_NAV): string {
  return `${blockTitle(id, nav)} (${id}) · Blocks · Mimi`;
}

/**
 * El menú de una página: el de los Blocks en sus páginas; el de la documentación en el resto. Cada
 * uno, con su lista (`index`).
 */
export function docsNavFor(url: string, nav = DOCS_NAV): DocsNavSection[] {
  const blocks = url.split(/[?#]/)[0].startsWith(BLOCKS_INDEX);
  return nav
    .map((s) =>
      s.kind === 'index'
        ? { ...s, items: s.items.filter((i) => (i.path === BLOCKS_INDEX) === blocks) }
        : s,
    )
    .filter((s) => (s.kind === 'index' ? s.items.length > 0 : (s.kind === 'blocks') === blocks));
}

/** Sección y página de una ruta (para las migas). Ignora el fragmento y la query. */
export function findDocsNavEntry(
  url: string,
  nav: DocsNavSection[] = DOCS_NAV,
): { section: DocsNavSection; item: DocsNavItem } | null {
  const path = url.split(/[?#]/)[0];
  for (const section of nav) {
    const item = section.items.find((i) => i.path === path);
    if (item) return { section, item };
  }
  return null;
}

/**
 * La página anterior y la siguiente, en el orden del menú de la página (solo las que existen):
 * las guías se encadenan entre sí y los componentes también. Antes de la primera, la portada.
 */
export function docsNavNeighbors(
  url: string,
  nav: DocsNavSection[] = DOCS_NAV,
): { prev: DocsNavItem | null; next: DocsNavItem | null } {
  const path = url.split(/[?#]/)[0];
  const list = docsNavFor(path, nav)
    .flatMap((s) => s.items)
    .filter((i) => i.status === 'ready');
  const index = list.findIndex((i) => i.path === path);
  if (index < 0) return { prev: null, next: null };
  const home: DocsNavItem = { title: byLocale('Inicio', 'Home'), path: '/', status: 'ready' };
  return {
    prev: index > 0 ? list[index - 1] : home,
    next: list[index + 1] ?? null,
  };
}
