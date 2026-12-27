import { inject } from '@angular/core';
import { SITE_LOCALE } from '../../../i18n/locale';

/**
 * Los textos del editor del tema (`theme-live.ts`, `theme-editor.ts`) y de la galería en los dos
 * idiomas (1.0-22). Lo que dice de cada tema va también al manifiesto (`llms/manifest.ts`).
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
    cssHeader: (theme: string) =>
      `/* Tema «${theme}» de Mimi (https://ng.mimiworks.dev/docs/theme).\n   Impórtalo en tu CSS global, después de theme-base.css. Sus letras las agrega tu app. */`,
    save: 'Guardar',
    name: 'Nombre',
    remember: 'Recordarme',
    done: 'Listo',
    primary: 'Color principal',
    custom: 'Otro color',
    radius: 'Radio',
    density: 'Densidad',
    siteDark:
      'El sitio está en modo oscuro, así que la vista previa también. Para verla en claro, cambia el modo del sitio con el botón del encabezado.',
    previewMode: 'Modo de la vista previa',
    light: 'Claro',
    dark: 'Oscuro',
    card: {
      title: 'Crear proyecto',
      description: 'Así se ven los componentes con tu tema.',
      name: 'Nombre del proyecto',
      new: 'Nuevo',
      public: 'Público',
      notices: 'Avisos',
      visibility: 'Visibilidad de ejemplo',
      me: 'Solo yo',
      team: 'Equipo',
      all: 'Todos',
      cancel: 'Cancelar',
      create: 'Crear',
    },
    lowContrast: (ratio: string) =>
      `El texto sobre este color llega a ${ratio}:1, por debajo de 4,5:1 (WCAG AA). Los botones con este color se leerán mal: elige un color más claro o más oscuro antes de exportar.`,
    contrast: (ratio: string) => `Texto sobre el color principal: ${ratio}:1 (AA desde 4,5:1).`,
    copyPreset: 'Copiar preset',
    presetCode: 'Preset del tema',
    copyCss: 'Copiar CSS',
    cssCode: 'CSS del tema',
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
    cssHeader: (theme: string) =>
      `/* Mimi's "${theme}" theme (https://ng.mimiworks.dev/en/docs/theme).\n   Import it in your global CSS, after theme-base.css. Your app adds its fonts. */`,
    save: 'Save',
    name: 'Name',
    remember: 'Remember me',
    done: 'Done',
    primary: 'Primary color',
    custom: 'Other color',
    radius: 'Radius',
    density: 'Density',
    siteDark:
      'The site is in dark mode, so the preview is too. To see it in light mode, switch the site mode with the button in the header.',
    previewMode: 'Preview mode',
    light: 'Light',
    dark: 'Dark',
    card: {
      title: 'Create project',
      description: 'This is how the components look with your theme.',
      name: 'Project name',
      new: 'New',
      public: 'Public',
      notices: 'Notifications',
      visibility: 'Sample visibility',
      me: 'Only me',
      team: 'Team',
      all: 'Everyone',
      cancel: 'Cancel',
      create: 'Create',
    },
    lowContrast: (ratio: string) =>
      `Text on this color reaches ${ratio}:1, below 4.5:1 (WCAG AA). Buttons with this color will be hard to read: pick a lighter or darker color before exporting.`,
    contrast: (ratio: string) => `Text on the primary color: ${ratio}:1 (AA from 4.5:1).`,
    copyPreset: 'Copy preset',
    presetCode: 'Theme preset',
    copyCss: 'Copy CSS',
    cssCode: 'Theme CSS',
  },
};

export type ThemeText = (typeof THEME_TEXT)['es'];

export function injectThemeText(): ThemeText {
  return THEME_TEXT[inject(SITE_LOCALE)];
}

/** Si la página está en inglés (para los párrafos con formato, en dos ramas). */
export function injectIsEnglish(): boolean {
  return inject(SITE_LOCALE) === 'en';
}
