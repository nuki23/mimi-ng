import { inject } from '@angular/core';
import { SITE_LOCALE } from '../../../i18n/locale';

/**
 * Los textos de la galería de temas en los dos idiomas (1.0-22). Lo que dice de cada tema va también
 * al manifiesto (`llms/manifest.ts`) y al editor (`editor/`).
 */
export const THEME_TEXT = {
  es: {
    themes: {
      mimi: 'Luz que sigue al mouse y píldoras',
      mono: 'Mimi sin color: la luz y el movimiento siguen',
      simple: 'Plano, sin efectos',
      nube: 'Sombras de color; los botones se elevan',
      tinta: 'Papel y líneas; nada se mueve',
      pop: 'Borde negro, sombra dura y color',
    },
    sample: (theme: string) => `Muestra de ${theme}`,
    use: 'Usar',
    inUse: 'En uso',
    download: 'Descargar .css',
    command: (theme: string) => `Comando para agregar ${theme}`,
    copyCommand: (theme: string) => `Copiar código de ${theme}`,
    cssHeader: (theme: string) =>
      `/* Tema «${theme}» de Mimi (https://ng.mimiworks.dev/docs/theme).\n   Impórtalo en tu CSS global, después de theme-base.css. Sus letras las agrega tu app. */`,
    openEditor: 'Abrir el editor de temas',
    save: 'Guardar',
    cancel: 'Cancelar',
    name: 'Nombre',
    notices: 'Avisos',
    remember: 'Recordarme',
    done: 'Listo',
  },
  en: {
    themes: {
      mimi: 'Light that follows the mouse, and pills',
      mono: 'Mimi without color: the light and the motion stay',
      simple: 'Flat, no effects',
      nube: 'Colored shadows; the buttons lift',
      tinta: 'Paper and lines; nothing moves',
      pop: 'Black border, hard shadow and color',
    },
    sample: (theme: string) => `${theme} sample`,
    use: 'Use',
    inUse: 'In use',
    download: 'Download .css',
    command: (theme: string) => `Command to add ${theme}`,
    copyCommand: (theme: string) => `Copy code for ${theme}`,
    cssHeader: (theme: string) =>
      `/* Mimi's "${theme}" theme (https://ng.mimiworks.dev/en/docs/theme).\n   Import it in your global CSS, after theme-base.css. Your app adds its fonts. */`,
    openEditor: 'Open the theme editor',
    save: 'Save',
    cancel: 'Cancel',
    name: 'Name',
    notices: 'Notifications',
    remember: 'Remember me',
    done: 'Done',
  },
};

export type ThemeText = (typeof THEME_TEXT)['es'];

export function injectThemeText(): ThemeText {
  return THEME_TEXT[inject(SITE_LOCALE)];
}
