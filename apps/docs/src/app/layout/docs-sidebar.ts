import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { type IsActiveMatchOptions, RouterLink, RouterLinkActive } from '@angular/router';
import type { DocsNavSection } from './docs-nav';
import { NavPill, navLinkStyles } from './nav-pill';
import { injectShellText } from './shell-text';

/**
 * Navegación de la documentación, generada desde DOCS_NAV. Se usa en escritorio (DocsLayout) y
 * en el panel móvil. Recibe las secciones (no importa DOCS_NAV): así el panel móvil, que vive
 * en main, las carga al abrirse y DOCS_NAV no viaja en main (M.13).
 */
@Component({
  selector: 'app-docs-sidebar',
  imports: [NavPill, RouterLink, RouterLinkActive],
  templateUrl: './docs-sidebar.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DocsSidebar {
  readonly sections = input.required<DocsNavSection[]>();
  protected readonly t = injectShellText();
  /** Las listas, con un nombre que dice adónde van: «Todos los Blocks». */
  protected readonly all: Readonly<Record<string, string | undefined>> = {
    '/docs/components': this.t.all.components,
    '/docs/blocks': this.t.all.blocks,
  };
  protected readonly link = `flex min-h-8 w-full items-center justify-between gap-2 px-2.5 py-1 text-[0.8125rem] leading-[1.35] text-muted-foreground active:scale-(--mimi-press-scale) ${navLinkStyles}`;
  /** La actual es una sola: `/docs/ai/manifest` no marca también `/docs/ai`. */
  protected readonly samePage: IsActiveMatchOptions = {
    paths: 'exact',
    queryParams: 'ignored',
    matrixParams: 'ignored',
    fragment: 'ignored',
  };
  /** Prefijo de los id de los títulos: el menú está a la vez en escritorio y en el panel móvil. */
  protected readonly uid = `docs-nav-${nextId++}`;
}

let nextId = 0;
