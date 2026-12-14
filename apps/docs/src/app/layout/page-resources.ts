/** Un enlace de «Recursos», en «En esta página». */
export interface PageResource {
  label: string;
  href: string;
}

const REPO = 'https://github.com/nuki23/mimi-ng';

/**
 * «Recursos» de una página (plantilla de 1.0-20): el código fuente (si es un componente o un
 * Block) y los cambios. Ignora el fragmento, la query y `/en`.
 */
export function pageResources(
  url: string,
  labels = { source: 'Código fuente', changelog: 'Cambios (CHANGELOG)' },
): PageResource[] {
  const path = url.split(/[?#]/)[0].replace(/^\/en(?=\/)/, '');
  const component = /^\/docs\/components\/([a-z0-9-]+)$/.exec(path)?.[1];
  const block = /^\/docs\/blocks\/([a-z0-9-]+)$/.exec(path)?.[1];
  const source = component
    ? `${REPO}/tree/main/packages/ui-core/src/lib/components/${component}`
    : block
      ? `${REPO}/tree/main/packages/ui-core/src/lib/blocks/${block}`
      : null;
  return [
    ...(source ? [{ label: labels.source, href: source }] : []),
    { label: labels.changelog, href: `${REPO}/blob/main/CHANGELOG.md` },
  ];
}
