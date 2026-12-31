import { COMPONENTS_INDEX, DOCS_NAV_ES } from '../../../layout/docs-nav';

/**
 * Los componentes que instala `ng g mimi` (nombre del registro → nombre visible), en orden
 * alfabético. Salen del menú: el que esté ahí está aquí (0.13.0).
 */
export const INTRODUCTION_COMPONENTS: readonly { id: string; name: string }[] = DOCS_NAV_ES.filter(
  (section) => section.kind === 'components',
)
  .flatMap((section) => section.items)
  .map(({ title, path }) => ({ id: path.slice(COMPONENTS_INDEX.length + 1), name: title }))
  .sort((a, b) => a.name.localeCompare(b.name, 'en'));
