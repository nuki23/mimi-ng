import type { CatalogItem } from '../../../doc-page/catalog-grid';
import { BLOCK_THUMBS } from '../../../doc-page/block-thumbs';
import { COMPONENT_THUMBS } from '../../../doc-page/catalog-thumbs';
import type { GuidePage, GuideSection } from '../../../guide-page/guide-page.types';
import type { Translation } from '../../../i18n/translate';
import { DOCS_NAV_EN, DOCS_NAV_ES, type DocsNavSection } from '../../../layout/docs-nav';
import { CATALOG_EN } from './catalog.en';
import { CATALOG_ES } from './catalog.es';

/**
 * Las listas de componentes y de Blocks (1.0-20, la parte que faltaba; diseño del 24/12/2026):
 * dos guías hechas con el menú, un grupo por sección. Así una pieza nueva del menú sale en su
 * lista; si no tiene su frase (`catalog.es.ts`) o su miniatura, falla `catalog.spec.ts`.
 */
function sections(
  nav: readonly DocsNavSection[],
  kind: 'components' | 'blocks',
  texts: Readonly<Record<string, string>>,
  groups: readonly string[] = [],
): GuideSection[] {
  const thumbs = kind === 'blocks' ? BLOCK_THUMBS : COMPONENT_THUMBS;
  return nav
    .filter((section) => section.kind === kind)
    .map((section, i): GuideSection => {
      const items = section.items
        .filter((item) => item.status === 'ready')
        .map((item): CatalogItem => {
          const id = item.path.split('/').pop()!;
          return {
            id,
            title: item.title,
            text: texts[id],
            path: item.path,
            thumb: thumbs[id],
          };
        });
      return {
        id: `${kind}-${i + 1}`,
        title: section.title,
        count: items.length,
        blocks: [
          ...(groups[i] ? [{ kind: 'text' as const, text: groups[i] }] : []),
          { kind: 'catalog', wide: kind === 'blocks', items },
        ],
      };
    });
}

const components = (nav: readonly DocsNavSection[], name: string, texts: typeof CATALOG_ES) => ({
  name,
  lead: texts.components.lead,
  sections: sections(nav, 'components', texts.components.items),
});

const blocks = (nav: readonly DocsNavSection[], texts: typeof CATALOG_ES) => ({
  name: 'Blocks',
  lead: texts.blocks.lead,
  intro: [{ kind: 'code' as const, lang: 'bash' as const, code: 'ng g mimi login-01' }],
  sections: sections(nav, 'blocks', texts.blocks.items, texts.blocks.groups),
});

export const COMPONENTS_ES: GuidePage = components(DOCS_NAV_ES, 'Componentes', CATALOG_ES);
export const COMPONENTS_EN = components(
  DOCS_NAV_EN,
  'Components',
  CATALOG_EN,
) as Translation<GuidePage>;
export const BLOCKS_ES: GuidePage = blocks(DOCS_NAV_ES, CATALOG_ES);
export const BLOCKS_EN = blocks(DOCS_NAV_EN, CATALOG_EN) as Translation<GuidePage>;
