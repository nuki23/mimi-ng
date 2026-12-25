/**
 * Navegación principal de la cabecera (5.10, D11; diseño nuevo, 08/12/2026): Docs · Componentes ·
 * Blocks. «Guías» no va. Componentes y Blocks llevan a su lista (`pages/docs/catalog/`).
 */
export type SiteSection = 'docs' | 'components' | 'blocks';

export interface SiteSectionLink {
  readonly section: SiteSection;
  readonly label: string;
  readonly path: string;
}

export const SITE_SECTIONS: readonly SiteSectionLink[] = [
  { section: 'docs', label: 'Docs', path: '/docs/introduction' },
  { section: 'components', label: 'Componentes', path: '/docs/components' },
  { section: 'blocks', label: 'Blocks', path: '/docs/blocks' },
];

/** La sección de una URL; null fuera de la documentación (la página de inicio, por ejemplo). */
export function siteSection(url: string): SiteSection | null {
  const path = url.split(/[?#]/)[0];
  if (/^\/docs\/components(\/|$)/.test(path)) return 'components';
  if (/^\/docs\/blocks(\/|$)/.test(path)) return 'blocks';
  if (/^\/docs(\/|$)/.test(path)) return 'docs';
  return null;
}
