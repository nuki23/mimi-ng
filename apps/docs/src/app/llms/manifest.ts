import { SITE_PRESETS } from '../core/site-preset.service';
import { copyable } from '../doc-page/copyable';
import { plainText } from '../doc-page/doc-text';
import type { PieceGuide } from '../doc-page/piece-guide';
import { pieceId, pieceName, piecesOf } from '../doc-page/piece-guide';
import { type SiteText, SITE_TEXT_ES } from '../i18n/es/site';
import { DOCS_NAV, type DocsNavItem, type DocsNavSection } from '../layout/docs-nav';
import { THEME_TEXT } from '../pages/docs/theme/theme-text';
import { aheadNotice } from './ahead';
import type { ContentEntry } from './content';
import { markdownPath } from './llms';

/**
 * El manifiesto (IA.1): una lista de los componentes y los Blocks para que una IA elija el que
 * conviene y lo use bien. Sale de las configuraciones de las páginas; nada se escribe dos veces.
 * `apps/docs/scripts/llms.mjs` lo escribe al compilar: en el sitio, como `/mimi.json` y
 * `/en/mimi.json`; dentro del paquete de la CLI, como `catalog.es.json` y `catalog.en.json` (ahí
 * no se llama `mimi.json` para no confundirse con la configuración que `init` escribe en la raíz
 * del proyecto). La app no lo importa.
 */

/** El número del formato: sube si un campo cambia de nombre o de forma, o se quita. */
export const MANIFEST_SCHEMA = 1;

export interface ManifestRow {
  name: string;
  type: string;
  default?: string;
  description: string;
}

export interface ManifestPart {
  name: string;
  selector: string;
  description: string;
}

export interface ManifestPiece {
  /** El nombre en la CLI: `ng g mimi <id>`. */
  id: string;
  name: string;
  purpose: string;
  whenToUse: readonly string[];
  /** Cada caso, con los ids de las piezas que sí convienen. */
  whenNotToUse: readonly { when: string; use: readonly string[] }[];
  keywords: readonly string[];
  install: string;
  /** La página, y la misma en Markdown. */
  url: string;
  markdown: string;
  inputs: readonly ManifestRow[];
  outputs: readonly ManifestRow[];
  /** Las directivas y los componentes que lo acompañan. */
  parts?: readonly ManifestPart[];
  /** Los miembros de su servicio, si también se usa por código. */
  service?: readonly ManifestRow[];
  /** Los componentes que instala un Block. */
  components?: readonly string[];
  /** El ejemplo mínimo. */
  example: string;
  accessibility: readonly string[];
}

/** Un tema (0.12.0). Los componentes son los mismos con todos. */
export interface ManifestTheme {
  /** El nombre en la CLI: `ng g mimi-theme <id>`. */
  id: string;
  name: string;
  purpose: string;
  /** Mimi es el de fábrica: llega con `ng add`. */
  install: string;
  url: string;
}

export interface Manifest {
  name: 'mimi';
  schema: number;
  /** La versión de `@mimi-ng/cli` con la que se generó. */
  version: string;
  /** Solo en el sitio y mientras va por delante de npm: la próxima versión, y qué hacer con eso. */
  next?: string;
  notice?: string;
  language: string;
  docs: string;
  components: readonly ManifestPiece[];
  blocks: readonly ManifestPiece[];
  themes: readonly ManifestTheme[];
}

const row = (r: ManifestRow): ManifestRow => ({
  name: r.name,
  type: r.type,
  ...(r.default === undefined ? {} : { default: plainText(r.default) }),
  description: plainText(r.description),
});

const guideOf = (page: PieceGuide) => ({
  purpose: plainText(page.purpose),
  whenToUse: page.whenToUse.map(plainText),
  whenNotToUse: page.whenNotToUse.map(({ when, use }) => ({
    when: plainText(when),
    use: [...use],
  })),
  keywords: [...page.keywords],
});

function piece(entry: ContentEntry, item: DocsNavItem, base: string): ManifestPiece | null {
  const id = pieceId(entry.path);
  if (!id || entry.kind === 'guide') return null;
  const common = {
    id,
    name: pieceName(item),
    ...guideOf(entry.page),
    install: `ng g mimi ${id}`,
    url: `${base}${entry.path}`,
    markdown: `${base}${markdownPath(entry.path)}`,
  };
  if (entry.kind === 'block') {
    const { page } = entry;
    return {
      ...common,
      inputs: page.inputs.map(row),
      outputs: page.outputs.map(row),
      components: [...page.components],
      example: copyable(page.usage.code).trim(),
      accessibility: page.accessibility.map(plainText),
    };
  }
  const { api, usage, accessibility } = entry.page;
  return {
    ...common,
    inputs: api.inputs.map(row),
    outputs: (api.outputs ?? []).map(row),
    ...(api.parts?.length
      ? {
          parts: api.parts.map((p) => ({
            name: p.name,
            selector: p.selector,
            description: plainText(p.description),
          })),
        }
      : {}),
    ...(api.service?.length ? { service: api.service.map(row) } : {}),
    example: copyable(usage.code).trim(),
    accessibility: [...accessibility.points, ...(accessibility.more ?? [])].map(plainText),
  };
}

/**
 * El manifiesto de un idioma, con las piezas en el orden del menú. `next`, la próxima versión si el
 * sitio va por delante de `version`, la publicada.
 */
export function buildManifest(
  entries: readonly ContentEntry[],
  version: string,
  {
    nav = DOCS_NAV as readonly DocsNavSection[],
    t = SITE_TEXT_ES as SiteText,
    next = '',
  }: { nav?: readonly DocsNavSection[]; t?: SiteText; next?: string } = {},
): Manifest {
  const base = t.markdown.base;
  const byId = new Map(entries.map((entry) => [pieceId(entry.path), entry]));
  const components: ManifestPiece[] = [];
  const blocks: ManifestPiece[] = [];
  for (const [id, item] of piecesOf(nav)) {
    const entry = byId.get(id);
    const built = entry && piece(entry, item, base);
    if (built) (entry.kind === 'block' ? blocks : components).push(built);
  }
  return {
    name: 'mimi',
    schema: MANIFEST_SCHEMA,
    version,
    ...(next ? { next, notice: aheadNotice(t.lang, version, next) } : {}),
    language: t.lang,
    docs: `${base}/llms.txt`,
    components,
    blocks,
    themes: SITE_PRESETS.map(({ id, name, load }) => ({
      id,
      name,
      purpose: THEME_TEXT[t.lang === 'en' ? 'en' : 'es'].themes[id],
      install: load ? `ng g mimi-theme ${id}` : 'ng add @mimi-ng/cli',
      url: `${base}/docs/theme`,
    })),
  };
}
