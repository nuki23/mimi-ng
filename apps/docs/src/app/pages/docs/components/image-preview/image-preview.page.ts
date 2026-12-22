import type { DocPage } from '../../../../doc-page/doc-page.types';
import { ImagePreviewCustomExample } from './examples/image-preview-custom.example';
import { ImagePreviewDemoExample } from './examples/image-preview-demo.example';
import { ImagePreviewOpenExample } from './examples/image-preview-open.example';
// El código de cada ejemplo se importa también como texto: la pestaña Código muestra el
// archivo real. TypeScript todavía no tipa los import attributes (spec, sección 10).
// @ts-expect-error
import customSource from './examples/image-preview-custom.example' with { loader: 'text' };
// @ts-expect-error
import demoSource from './examples/image-preview-demo.example' with { loader: 'text' };
// @ts-expect-error
import openSource from './examples/image-preview-open.example' with { loader: 'text' };

/** La página de Image Preview (G5.4), con la plantilla de página. */
export const IMAGE_PREVIEW_PAGE: DocPage = {
  name: 'Image Preview',
  lead: 'Una galería de miniaturas que abre un visor: acercar, girar, descargar y pasar de una imagen a otra con el teclado.',
  purpose: 'Muestra miniaturas y abre cada imagen en grande, para verla de cerca',
  whenToUse: [
    'Las fotos de un producto, de una propiedad o de un pedido',
    'Imágenes que conviene acercar, girar o descargar',
  ],
  whenNotToUse: [
    { when: 'La foto de una persona junto a su nombre', use: ['avatar'] },
    { when: 'Elegir imágenes para subirlas', use: ['file-upload'] },
  ],
  keywords: ['galería', 'fotos', 'lightbox', 'zoom', 'visor de imágenes', 'miniaturas'],
  demo: {
    id: 'demo',
    title: '',
    sentence: 'Pulsa una miniatura: el visor se abre en esa imagen, y ← y → pasan a las demás.',
    component: ImagePreviewDemoExample,
    source: demoSource as string,
  },
  install: 'image-preview',
  usage: {
    code: [
      "import { type MimiImage, MimiImagePreview } from '@/components/ui/image-preview';",
      '',
      '@Component({',
      "  selector: 'app-photos',",
      '  imports: [MimiImagePreview],',
      '  template: `<mimi-image-preview [images]="photos" />`,',
      '})',
      'export class PhotosComponent {',
      "  photos: MimiImage[] = [{ src: '/playa.jpg', alt: 'El sol sobre el mar' }];",
      '}',
    ].join('\n'),
    note: 'Cada imagen lleva su `alt`. En el visor, doble toque o pellizcar acercan; arrastrar mueve la imagen.',
  },
  examples: {
    advanced: [
      {
        id: 'open',
        title: 'Abrir desde el código',
        sentence:
          'Con `#gallery="mimiImagePreview"`, un botón llama a `gallery.open(0)`; al cerrar, el foco vuelve a ese botón.',
        component: ImagePreviewOpenExample,
        source: openSource as string,
      },
    ],
    custom: [
      {
        id: 'custom',
        title: 'Otra cuadrícula',
        sentence:
          '`galleryClass` cambia la cuadrícula y `--mimi-image-preview-radius` las esquinas de las miniaturas.',
        component: ImagePreviewCustomExample,
        source: customSource as string,
      },
    ],
  },
  accessibility: {
    points: [
      'Cada miniatura es un botón con nombre («Ver Atardecer»); su imagen es decorativa.',
      'El visor es un diálogo modal: el foco queda dentro, empieza en «Cerrar» y Escape cierra.',
      '← y → pasan de imagen; la imagen grande lleva su `alt` y una región de estado anuncia «2 de 6, Montañas».',
      'Con zoom, las flechas mueven la imagen y 0 vuelve al tamaño normal; lo dice la descripción de los botones.',
      'En los extremos, «Anterior» y «Siguiente» quedan con `aria-disabled`; la tira marca la actual con `aria-current`.',
      'Al cerrar, el foco vuelve a quien lo abrió: la miniatura o tu botón.',
    ],
  },
  api: {
    inputs: [
      {
        name: 'images',
        type: 'MimiImage[]',
        default: '— (obligatoria)',
        description: '`{ src, alt, thumbnail?, name? }` de cada imagen, en orden.',
      },
      {
        name: 'galleryClass',
        type: 'string',
        default: "''",
        description: 'Clases de la cuadrícula (por defecto, tres columnas), mezcladas con `cn()`.',
      },
      {
        name: 'class',
        type: 'string',
        default: "''",
        description: 'En `mimi-image-preview`. Se mezcla con `cn()`: tus clases ganan.',
      },
    ],
    parts: [
      {
        name: 'MimiImagePreview',
        selector: 'mimi-image-preview',
        description: 'La galería y su visor. `open(i)` y `close()`, con `#x="mimiImagePreview"`.',
      },
    ],
    dataAttributes: ['data-slot'],
  },
  texts: [
    {
      constant: 'MIMI_IMAGE_PREVIEW_TEXT_ES',
      provider: 'provideMimiImagePreviewText',
      path: 'image-preview/image-preview-texts',
      note: 'los nombres de las miniaturas y de los botones del visor',
    },
  ],
  tokens: 'imagePreview',
  related: [
    {
      name: 'Dialog',
      path: '/docs/components/dialog',
      text: 'El visor es un Dialog: el foco, Escape y las animaciones.',
    },
    {
      name: 'Avatar',
      path: '/docs/components/avatar',
      text: 'Para la foto de una persona, sin visor.',
    },
  ],
};
