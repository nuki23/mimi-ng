import { InjectionToken, type Provider } from '@angular/core';

/** Textos de Image Preview: los nombres de los botones del visor y de las miniaturas. */
export interface MimiImagePreviewText {
  /** Nombre de cada miniatura: «Ver Atardecer». */
  view: (name: string) => string;
  /** Nombre del visor, si la imagen no tiene nombre. */
  viewer: string;
  /** El contador: «2 de 6». */
  counter: (index: number, total: number) => string;
  previous: string;
  next: string;
  zoomIn: string;
  zoomOut: string;
  rotate: string;
  download: string;
  close: string;
  /** Nombre de la tira de miniaturas del visor. */
  thumbnails: string;
}

/** Textos predeterminados (inglés). */
export const MIMI_IMAGE_PREVIEW_TEXT_EN: MimiImagePreviewText = {
  view: (name) => `View ${name}`,
  viewer: 'Image viewer',
  counter: (index, total) => `${index} of ${total}`,
  previous: 'Previous image',
  next: 'Next image',
  zoomIn: 'Zoom in',
  zoomOut: 'Zoom out',
  rotate: 'Rotate',
  download: 'Download',
  close: 'Close',
  thumbnails: 'Images',
};

/** Textos en español: `provideMimiImagePreviewText(MIMI_IMAGE_PREVIEW_TEXT_ES)`. */
export const MIMI_IMAGE_PREVIEW_TEXT_ES: MimiImagePreviewText = {
  view: (name) => `Ver ${name}`,
  viewer: 'Visor de imágenes',
  counter: (index, total) => `${index} de ${total}`,
  previous: 'Imagen anterior',
  next: 'Imagen siguiente',
  zoomIn: 'Acercar',
  zoomOut: 'Alejar',
  rotate: 'Girar',
  download: 'Descargar',
  close: 'Cerrar',
  thumbnails: 'Imágenes',
};

/** Textos activos. Sin `provideMimiImagePreviewText`, los predeterminados en inglés. */
export const MIMI_IMAGE_PREVIEW_TEXT = new InjectionToken<MimiImagePreviewText>(
  'MIMI_IMAGE_PREVIEW_TEXT',
  { providedIn: 'root', factory: () => MIMI_IMAGE_PREVIEW_TEXT_EN },
);

/** Cambia los textos de Image Preview. Lo que no definas sigue en inglés. */
export function provideMimiImagePreviewText(text: Partial<MimiImagePreviewText>): Provider {
  return {
    provide: MIMI_IMAGE_PREVIEW_TEXT,
    useValue: { ...MIMI_IMAGE_PREVIEW_TEXT_EN, ...text },
  };
}
