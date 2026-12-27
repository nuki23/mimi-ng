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
  quick: 'Ajustes rápidos',
  primary: 'Color principal',
  easyColors: {
    violet: 'Violeta',
    blue: 'Azul',
    teal: 'Petróleo',
    green: 'Verde',
    orange: 'Naranja',
    red: 'Rojo',
    pink: 'Rosa',
  },
  corners: 'Esquinas',
  cornerLevels: {
    straight: 'Recto',
    soft: 'Suave',
    medium: 'Medio',
    round: 'Redondo',
    pill: 'Píldora',
  },
  custom: 'A medida',
  space: 'Espacio',
  spaces: { compact: 'Compacto', normal: 'Normal', wide: 'Amplio' },
  textSize: 'Tamaño de letra',
  textSizes: { small: 'Pequeña', normal: 'Normal', large: 'Grande' },
  borders: 'Bordes',
  shadows: 'Sombras',
  shadowLevels: { none: 'Ninguna', soft: 'Suaves', color: 'De color', hard: 'Duras' },
  effects: 'Efectos',
  effectLevels: { all: 'Todos', few: 'Pocos', none: 'Ninguno' },
  font: 'Letra',
  exact: 'O escribe el valor que quieras',
  exactHint: 'En px o rem. Vacío = el valor del tema (lo ves en gris).',
  height: 'Alto',
  surprise: 'Sorpréndeme',
  unit: (label: string, unit: string, other: string) => `${unit}: ${label}, cambiar a ${other}`,
  resetValue: (label: string) => `${label}: volver al valor del tema`,
  contrast: 'Contraste',
  contrastHint: 'Texto 4,5:1 · campos y foco 3:1. Solo avisa.',
  contrastOk: 'Todo se lee bien, en claro y en oscuro.',
  contrastLow: (count: number) =>
    count === 1 ? 'Un color no llega al mínimo:' : `${count} colores no llegan al mínimo:`,
  contrastItem: (name: string, mode: string, ratio: string, min: string) =>
    `${name} (${mode}): ${ratio}:1, necesita ${min}:1`,
  colorNames: {
    background: 'Fondo de la página',
    foreground: 'Texto',
    card: 'Tarjeta',
    muted: 'Fondo suave',
    mutedForeground: 'Texto secundario',
    border: 'Bordes',
    input: 'Borde de los campos',
    ring: 'Foco',
    primary: 'Principal',
    primaryForeground: 'Texto sobre el principal',
    brandText: 'Acento en texto',
    destructive: 'Peligro',
    destructiveText: 'Texto de error',
    successText: 'Texto de éxito',
    selected: 'Texto de lo elegido',
  } as Readonly<Record<string, string>>,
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
  quick: 'Quick settings',
  primary: 'Primary color',
  easyColors: {
    violet: 'Violet',
    blue: 'Blue',
    teal: 'Teal',
    green: 'Green',
    orange: 'Orange',
    red: 'Red',
    pink: 'Pink',
  },
  corners: 'Corners',
  cornerLevels: {
    straight: 'Straight',
    soft: 'Soft',
    medium: 'Medium',
    round: 'Round',
    pill: 'Pill',
  },
  custom: 'Custom',
  space: 'Spacing',
  spaces: { compact: 'Compact', normal: 'Normal', wide: 'Wide' },
  textSize: 'Text size',
  textSizes: { small: 'Small', normal: 'Normal', large: 'Large' },
  borders: 'Borders',
  shadows: 'Shadows',
  shadowLevels: { none: 'None', soft: 'Soft', color: 'Colored', hard: 'Hard' },
  effects: 'Effects',
  effectLevels: { all: 'All', few: 'Few', none: 'None' },
  font: 'Font',
  exact: 'Or type the value you want',
  exactHint: 'In px or rem. Empty = the value of the theme (shown in gray).',
  height: 'Height',
  surprise: 'Surprise me',
  unit: (label: string, unit: string, other: string) => `${unit}: ${label}, change to ${other}`,
  resetValue: (label: string) => `${label}: back to the value of the theme`,
  contrast: 'Contrast',
  contrastHint: 'Text 4.5:1 · fields and focus 3:1. It only warns.',
  contrastOk: 'Everything reads well, in light and dark.',
  contrastLow: (count: number) =>
    count === 1 ? 'One color is below the minimum:' : `${count} colors are below the minimum:`,
  contrastItem: (name: string, mode: string, ratio: string, min: string) =>
    `${name} (${mode}): ${ratio}:1, needs ${min}:1`,
  colorNames: {
    background: 'Page background',
    foreground: 'Text',
    card: 'Card',
    muted: 'Soft background',
    mutedForeground: 'Secondary text',
    border: 'Borders',
    input: 'Field border',
    ring: 'Focus',
    primary: 'Primary',
    primaryForeground: 'Text on primary',
    brandText: 'Accent in text',
    destructive: 'Danger',
    destructiveText: 'Error text',
    successText: 'Success text',
    selected: 'Text of the selected item',
  },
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
