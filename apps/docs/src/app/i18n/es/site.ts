/**
 * Los textos de la plantilla nueva de las páginas (1.0-20), en español (D12: fuera del código de
 * las páginas). El inglés irá en `i18n/en/site.ts` con la misma forma (1.0-22).
 */
export const SITE_TEXT_ES = {
  copyMarkdown: 'Copiar como Markdown',
  copiedMarkdown: 'Copiado',
  copiedMarkdownStatus: 'Página copiada como Markdown',
  copyFailed: 'No se pudo copiar',
  previous: 'Anterior',
  next: 'Siguiente',
  /** «Anterior: Introducción»: el nombre de las flechas redondas. */
  previousLabel: (title: string) => `Anterior: ${title}`,
  nextLabel: (title: string) => `Siguiente: ${title}`,
  pager: 'Páginas anterior y siguiente',
  showCode: 'Ver código',
  hideCode: 'Ocultar',
  moreDetails: 'Más detalles',
  whatIsCopied: 'Qué se copia a tu proyecto',
  /** El desplegable del teléfono encima del título («Componentes · Button»). */
  sectionMenu: {
    docs: 'Docs',
    components: 'Componentes',
    blocks: 'Blocks',
    /** El nombre del botón: «Componentes · Button. Ir a otra página». */
    label: (section: string, page: string) => `${section} · ${page}. Ir a otra página`,
    /** El buscador de la hoja (diseño, «Filtrar…»). */
    filter: 'Filtrar…',
    filterLabel: (section: string) => `Filtrar ${section.toLowerCase()}`,
    /** La marca de la página actual en la lista. */
    current: 'Actual',
  },
  /** Los controles de «Uso» (D-3): el botón, el grupo de los booleanos y el nombre de cada entrada. */
  playground: {
    toggle: 'Opciones del ejemplo',
    panel: 'Opciones del ejemplo',
    state: 'Estado',
    /** El Select de un control sin valor por defecto (`tone` de Button: el tono natural). */
    none: 'Por defecto',
    /** La primera opción del tamaño: la demo hereda el del contenedor y el código no lleva `size`. */
    auto: 'Auto',
    sizeHint: 'Hereda el tamaño del contenedor; en este sitio es sm.',
    labels: {
      variant: 'Variante',
      tone: 'Tono',
      size: 'Tamaño',
      orientation: 'Orientación',
      side: 'Lado',
      align: 'Alineación',
      type: 'Tipo',
      disabled: 'Desactivado',
      loading: 'Cargando',
      readonly: 'Solo lectura',
      invalid: 'Inválido',
      multiple: 'Varios',
      required: 'Obligatorio',
      checked: 'Activado',
      indeterminate: 'Indeterminado',
      showError: 'Mostrar el error',
      clearable: 'Con borrar',
      searchable: 'Con búsqueda',
      search: 'Con búsqueda',
      density: 'Densidad',
      indicator: 'Indicador',
      shape: 'Forma',
      interactive: 'Interactiva',
      showValue: 'Mostrar el valor',
      range: 'Rango',
      mimiTooltipSide: 'Lado',
      mimiTooltipAlign: 'Alineación',
      mimiTooltipSize: 'Tamaño',
    } as Readonly<Record<string, string>>,
  },
  sections: {
    usage: 'Uso',
    installation: 'Instalación',
    examples: 'Ejemplos',
    customization: 'Personalización',
    api: 'API',
    accessibility: 'Accesibilidad',
    related: 'Componentes relacionados',
    preview: 'Vista previa',
    components: 'Componentes que usa',
  },
} as const;

export type SiteText = typeof SITE_TEXT_ES;
