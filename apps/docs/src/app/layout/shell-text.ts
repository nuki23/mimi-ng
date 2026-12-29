import { inject } from '@angular/core';
import { SITE_LOCALE } from '../i18n/locale';

/**
 * Los textos del marco del sitio (cabecera, menú del teléfono, menú lateral, buscador), en los dos
 * idiomas (1.0-22). Van en `main` con la cabecera: cortos, y aparte de `site.ts` (los textos de
 * las páginas, que no viajan en `main`).
 */
export const SHELL_TEXT = {
  es: {
    skip: 'Saltar al contenido',
    loading: 'Cargando la página',
    home: 'Mimi, inicio',
    main: 'Principal',
    navigation: 'Navegación',
    docs: 'Documentación',
    sections: { docs: 'Docs', components: 'Componentes', blocks: 'Blocks' },
    all: { components: 'Todos los componentes', blocks: 'Todos los Blocks' },
    search: 'Buscar componentes…',
    searchLabel: 'Buscar componentes',
    language: 'Idioma',
    /** El botón del idioma: «ES», y para los lectores, «ES, idioma: Español». */
    languageCode: 'ES',
    languageName: ', idioma: Español',
    current: '(actual)',
    soon: 'Pronto',
    theme: 'Tema',
    toLight: 'Cambiar a modo claro',
    toDark: 'Cambiar a modo oscuro',
    github: 'Repositorio de Mimi en GitHub',
    openMenu: 'Abrir menú',
    closeMenu: 'Cerrar menú',
    size: 'Tamaño',
    create: 'Crea el tuyo',
    notice: 'Aviso de versión',
    noticeText: (next: string, published: string) =>
      `Estás viendo la próxima versión, la ${next}. En npm está la ${published}, y algunas cosas pueden verse distintas.`,
    closeNotice: 'Cerrar el aviso',
    searchDialog: {
      placeholder: 'Buscar componentes, Blocks y guías…',
      label: 'Buscar en la documentación',
      noResultsHint:
        'Los componentes tienen nombre en inglés: prueba, por ejemplo, «Dialog» en vez de «diálogo».',
      groups: { components: 'Componentes', blocks: 'Blocks', guides: 'Guías', actions: 'Acciones' },
      copy: 'Copiar',
      copied: 'Copiado',
      copyFailed: 'No se pudo copiar',
    },
  },
  en: {
    skip: 'Skip to content',
    loading: 'Loading page',
    home: 'Mimi, home',
    main: 'Main',
    navigation: 'Navigation',
    docs: 'Documentation',
    sections: { docs: 'Docs', components: 'Components', blocks: 'Blocks' },
    all: { components: 'All components', blocks: 'All Blocks' },
    search: 'Search components…',
    searchLabel: 'Search components',
    language: 'Language',
    languageCode: 'EN',
    languageName: ', language: English',
    current: '(current)',
    soon: 'Soon',
    theme: 'Theme',
    toLight: 'Switch to light mode',
    toDark: 'Switch to dark mode',
    github: 'Mimi repository on GitHub',
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
    size: 'Size',
    create: 'Create your own',
    notice: 'Version notice',
    noticeText: (next: string, published: string) =>
      `You are viewing the next version, ${next}. npm has ${published}, and some things may look different.`,
    closeNotice: 'Close the notice',
    searchDialog: {
      placeholder: 'Search components, Blocks and guides…',
      label: 'Search the documentation',
      noResultsHint: 'Try a component name, for example "Dialog" or "Date Picker".',
      groups: { components: 'Components', blocks: 'Blocks', guides: 'Guides', actions: 'Actions' },
      copy: 'Copy',
      copied: 'Copied',
      copyFailed: 'Could not copy',
    },
  },
} as const;

export type ShellText = (typeof SHELL_TEXT)['es' | 'en'];

/** Los textos del marco en el idioma de la página (en un contexto de inyección). */
export function injectShellText(): ShellText {
  return SHELL_TEXT[inject(SITE_LOCALE)];
}
