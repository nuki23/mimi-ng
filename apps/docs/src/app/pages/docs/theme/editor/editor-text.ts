import { type InjectionToken, type Provider, inject } from '@angular/core';
import { SITE_LOCALE } from '../../../../i18n/locale';

const es = {
  title: 'Editor de temas',
  back: 'Temas',
  backLabel: 'Temas, volver a la página',
  panel: 'Ajustes del tema',
  canvas: 'Vista previa del tema',
  scroller: 'Ejemplos; se desplaza en las dos direcciones',
  loading: 'Cargando el ejemplo…',
  loadError: 'No se pudo cargar esta página de ejemplos. Recarga para intentarlo otra vez.',
  base: 'Punto de partida',
  mode: 'Modo',
  modes: { light: 'Claro', dark: 'Oscuro' },
  size: 'Tamaño',
  zoom: {
    group: 'Zoom',
    out: 'Alejar',
    in: 'Acercar',
    reset: (percent: string) => `${percent}, volver a 100 %`,
    fit: 'Ajustar',
  },
  pages: 'Páginas de ejemplos',
  page: [
    {
      name: 'Componentes',
      text: 'Cada pieza en sus estados: normal, foco, desactivado y con error. Sirve para revisar el tema pieza por pieza.',
    },
    {
      name: 'Pantallas',
      text: 'Varias piezas juntas, como en el panel de una app real: así se ve tu tema cuando todo convive.',
    },
    {
      name: 'Formularios y datos',
      text: 'Formularios completos con sus mensajes de error, y maneras de mostrar y ordenar datos.',
    },
  ],
};

const en: typeof es = {
  title: 'Theme editor',
  back: 'Themes',
  backLabel: 'Themes, back to the page',
  panel: 'Theme settings',
  canvas: 'Theme preview',
  scroller: 'Examples; scrolls in both directions',
  loading: 'Loading the example…',
  loadError: 'This page of examples could not be loaded. Reload to try again.',
  base: 'Starting point',
  mode: 'Mode',
  modes: { light: 'Light', dark: 'Dark' },
  size: 'Size',
  zoom: {
    group: 'Zoom',
    out: 'Zoom out',
    in: 'Zoom in',
    reset: (percent: string) => `${percent}, back to 100%`,
    fit: 'Fit',
  },
  pages: 'Example pages',
  page: [
    {
      name: 'Components',
      text: 'Each piece in its states: normal, focus, disabled and with an error. Use it to review the theme piece by piece.',
    },
    {
      name: 'Screens',
      text: 'Several pieces together, like in a real app: this is how your theme looks when everything lives side by side.',
    },
    {
      name: 'Forms and data',
      text: 'Complete forms with their error messages, and ways to show and sort data.',
    },
  ],
};

/** Los textos del editor en los dos idiomas. Los de los ejemplos van con cada página de ejemplos. */
export const EDITOR_TEXT = { es, en };
export type EditorText = typeof es;

export const injectEditorText = (): EditorText => EDITOR_TEXT[inject(SITE_LOCALE)];

/** Un número con la coma o el punto del idioma. */
export function injectDecimal(): (value: number, digits?: number) => string {
  const locale = inject(SITE_LOCALE);
  return (value, digits = 1) =>
    value.toLocaleString(locale, { minimumFractionDigits: 0, maximumFractionDigits: digits });
}

/** Los textos de un componente de Mimi en el idioma de la página: en inglés vienen puestos. */
export const localText = <T>(token: InjectionToken<T>, english: T, spanish: T): Provider => ({
  provide: token,
  useFactory: () => (inject(SITE_LOCALE) === 'es' ? spanish : english),
});
