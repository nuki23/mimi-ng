import { InjectionToken, type Provider } from '@angular/core';

/** Textos de Sidebar: los nombres de sus dos botones. */
export interface MimiSidebarText {
  /** El botón de plegar, con la barra abierta. */
  collapse: string;
  /** El mismo botón, con la barra plegada. */
  expand: string;
  /** El botón que abre la hoja en el teléfono. */
  open: string;
}

/** Textos predeterminados (inglés). */
export const MIMI_SIDEBAR_TEXT_EN: MimiSidebarText = {
  collapse: 'Collapse menu',
  expand: 'Expand menu',
  open: 'Open menu',
};

/** Textos en español: `provideMimiSidebarText(MIMI_SIDEBAR_TEXT_ES)`. */
export const MIMI_SIDEBAR_TEXT_ES: MimiSidebarText = {
  collapse: 'Colapsar el menú',
  expand: 'Expandir el menú',
  open: 'Abrir el menú',
};

/** Textos activos. Sin `provideMimiSidebarText`, los predeterminados en inglés. */
export const MIMI_SIDEBAR_TEXT = new InjectionToken<MimiSidebarText>('MIMI_SIDEBAR_TEXT', {
  providedIn: 'root',
  factory: () => MIMI_SIDEBAR_TEXT_EN,
});

/** Cambia los textos de Sidebar. Lo que no definas sigue en inglés. */
export function provideMimiSidebarText(text: Partial<MimiSidebarText>): Provider {
  return { provide: MIMI_SIDEBAR_TEXT, useValue: { ...MIMI_SIDEBAR_TEXT_EN, ...text } };
}
