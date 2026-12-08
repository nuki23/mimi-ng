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
