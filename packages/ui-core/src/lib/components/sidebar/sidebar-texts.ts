import { InjectionToken, type Provider } from '@angular/core';

/** Textos de Sidebar: los nombres de sus dos botones. */
export interface MimiSidebarText {
  /**
   * El botón de plegar: un nombre fijo, porque el estado ya lo dice `aria-expanded` («Menú lateral,
   * contraído»). Si no lo defines y sí `collapse`, se usa ese.
   */
  toggle?: string;
  /** El nombre del botón de plegar si no hay `toggle`. */
  collapse: string;
  /** Ya no se usa: el nombre del botón no cambia al plegar. */
  expand: string;
  /** El botón que abre la hoja en el teléfono. */
  open: string;
}

/** Textos predeterminados (inglés). */
export const MIMI_SIDEBAR_TEXT_EN: MimiSidebarText = {
  toggle: 'Side menu',
  collapse: 'Collapse menu',
  expand: 'Expand menu',
  open: 'Open menu',
};

/** Textos en español: `provideMimiSidebarText(MIMI_SIDEBAR_TEXT_ES)`. */
export const MIMI_SIDEBAR_TEXT_ES: MimiSidebarText = {
  toggle: 'Menú lateral',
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
  // Con tu `collapse` y sin `toggle`, el nombre es el tuyo y no el inglés.
  const toggle = text.toggle ?? text.collapse ?? MIMI_SIDEBAR_TEXT_EN.toggle;
  return { provide: MIMI_SIDEBAR_TEXT, useValue: { ...MIMI_SIDEBAR_TEXT_EN, ...text, toggle } };
}
