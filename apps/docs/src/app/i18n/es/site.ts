/**
 * Los textos de la plantilla nueva de las páginas (1.0-20), en español (D12: fuera del código de
 * las páginas). El inglés irá en `i18n/en/site.ts` con la misma forma (1.0-22).
 */
export const SITE_TEXT_ES = {
  /** El idioma de estos textos. */
  lang: 'es',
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
      edges: 'Sombras en los bordes',
      showValue: 'Mostrar el valor',
      range: 'Rango',
      meter: 'Medidor',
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
    code: 'Código',
  },
  /** Las dos cajas de debajo de la descripción de un componente (`doc-page/when-to-use.ts`). */
  when: { use: 'Cuándo usarlo', not: 'Cuándo no' },
  /** La frase de «Personalización», encima de las tablas de variables. */
  customization: (name: string) =>
    `Cambia estas variables en tu CSS para ajustar todos los ${name} sin tocar su código. También puedes editar sus archivos: son tuyos.`,
  /** Las de las piezas que usa por dentro (Tags Input usa las del chip). */
  tokensOf: (name: string) => `También las de \`${name}\`, que usa por dentro:`,
  forms: {
    labels: { signal: 'Signal Forms', reactive: 'Reactive Forms', template: 'Plantilla (ngModel)' },
    kind: 'Tipo de formulario',
    code: 'Código del formulario',
    title: 'Formularios',
    sentence:
      'El mismo campo con Signal Forms, Reactive Forms y una plantilla con `ngModel`, sin adaptadores.',
  },
  /** Las columnas de las tablas de la API y de las variables CSS. */
  columns: {
    input: 'Entrada',
    output: 'Salida',
    part: 'Pieza',
    member: 'Miembro',
    type: 'Tipo',
    default: 'Por defecto',
    description: 'Descripción',
    purpose: 'Para qué',
    selector: 'Selector',
    variable: 'Variable',
    inherits: 'Hereda de',
  },
  /** Los h3 de la API, en el orden de `DOC_API_SECTIONS`. */
  api: {
    inputs: 'Entradas',
    outputs: 'Salidas',
    parts: 'Piezas',
    service: 'Servicio',
    texts: 'Textos',
    tokens: 'Variables CSS',
  },
  /** Instalación: las pestañas del comando y «Qué instala». */
  install: {
    how: 'Forma de instalar',
    command: 'Comando de instalación',
    long: 'Forma larga',
    what: 'Qué instala',
    onlyFiles: 'Solo sus archivos: lo demás ya lo trajo ',
    besides: 'Además de sus archivos, si tu proyecto no los tiene:',
    copies: 'Copia',
    installs: 'Instala',
    versions: 'Las versiones, en Fundamentos.',
    css: 'Agrega a tu CSS global, después del tema:',
  },
  /** La tabla de variables CSS (`code/css-variables.ts`). */
  tokens: {
    before: 'Se definen en tu styles.css o con el preset (',
    after:
      '), salvo las de «Solo en CSS». Si no las defines, se usa la de «Hereda de» y, al final, el valor por defecto.',
    cssOnly: 'Solo en CSS.',
    colors:
      'Los colores cambian entre claro y oscuro, así que no van en el preset: defínelos en tu styles.css.',
  },
  /** «Textos» de la API: la frase, «y» de la lista y el comentario del código. */
  texts: {
    sentence: (list: string, many: boolean) =>
      `Los textos propios están en inglés por defecto. ${list} ${many ? 'traen' : 'trae'} el español; lo que no definas sigue en inglés.`,
    and: 'y',
    some: 'o solo algunos',
  },
  /** El número de un paso de una guía, para los lectores de pantalla. */
  step: (n: number | undefined) => `Paso ${n}`,
  usageCode: 'Cómo se usa',
  textsCode: 'Textos en español',
  dataAttributes: 'Atributos de estado',
  accessibilityMore: 'Más detalles de teclado y accesibilidad',
  /** La vista previa de un Block: ancho, modo, estado y «Abrir en una pestaña». */
  blockFrame: {
    width: 'Ancho de la vista previa',
    desktop: 'Escritorio',
    mobile: 'Móvil',
    mode: 'Modo de la vista previa',
    light: 'Claro',
    dark: 'Oscuro',
    state: 'Estado del Block',
    normal: 'Normal',
    open: 'Abrir en una pestaña',
    /** El título del iframe. */
    preview: (name: string) => `Vista previa de ${name}`,
  },
  /** El índice de la página (`docs-toc`) y el menú lateral. */
  toc: {
    onThisPage: 'En esta página',
    resources: 'Recursos',
    links: { source: 'Código fuente', changelog: 'Cambios (CHANGELOG)' },
  },
  nav: { docs: 'Documentación', soon: 'Pronto', available: 'Disponible' },
  /** Solo en el `.md` (1.0-18). */
  markdown: {
    /** La dirección de las páginas en este idioma, para los enlaces absolutos. */
    base: 'https://ng.mimiworks.dev',
    more: 'En el sitio',
    files: 'Archivos',
    /** Los cuatro campos de una pieza (`doc-page/piece-guide.ts`). */
    purpose: 'Para qué sirve',
    whenToUse: 'Cuándo usarlo',
    whenNotToUse: 'Cuándo no usarlo',
    keywords: 'Palabras clave',
    /** Lo que solo se ve en el sitio (el editor del tema, la tabla de estados). */
    live: (label: string) => `_(${label}: interactivo, en el sitio.)_`,
  },
} as const;

/** La forma de los textos, sin los literales (`'Copiar como Markdown'` → `string`). */
type Widen<T> = T extends string
  ? string
  : T extends (...args: infer A) => infer R
    ? (...args: A) => R
    : T extends object
      ? { readonly [K in keyof T]: Widen<T[K]> }
      : T;

export type SiteText = Widen<typeof SITE_TEXT_ES>;
