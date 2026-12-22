import type { Translation } from '../../../../i18n/translate';
import type { IMAGE_PREVIEW_PAGE } from './image-preview.page';

/** La página de Image Preview en inglés: solo los textos, con la forma de `image-preview.page.ts`. */
export const IMAGE_PREVIEW_PAGE_EN: Translation<typeof IMAGE_PREVIEW_PAGE> = {
  lead: 'A thumbnail gallery that opens a viewer: zoom, rotate, download and move from one image to the next with the keyboard.',
  purpose: 'Shows thumbnails and opens each image large, to see it up close',
  whenToUse: [
    'The photos of a product, a property or an order',
    'Images worth zooming, rotating or downloading',
  ],
  whenNotToUse: [
    { when: 'The photo of a person next to their name' },
    { when: 'Choosing images to upload' },
  ],
  keywords: ['gallery', 'photos', 'lightbox', 'zoom', 'image viewer', 'thumbnails'],
  demo: {
    sentence: 'Press a thumbnail: the viewer opens on that image, and ← and → move to the others.',
  },
  usage: {
    note: 'Each image needs its `alt`. In the viewer, double tap or pinch zooms in; dragging moves the image.',
  },
  examples: {
    advanced: [
      {
        title: 'Open from code',
        sentence:
          'With `#gallery="mimiImagePreview"`, a button calls `gallery.open(0)`; on close, focus returns to that button.',
      },
    ],
    custom: [
      {
        title: 'Another grid',
        sentence:
          '`galleryClass` changes the grid and `--mimi-image-preview-radius` the thumbnail corners.',
      },
    ],
  },
  accessibility: {
    points: [
      'Each thumbnail is a button with a name (“View Sunset”); its image is decorative.',
      'The viewer is a modal dialog: focus stays inside, starts on “Close” and Escape closes it.',
      '← and → move between images; the large image has its `alt` and a status region announces “2 of 6, Mountains”.',
      'When zoomed in, the arrow keys move the image and 0 goes back to normal size; the button descriptions say so.',
      'At the ends, “Previous” and “Next” get `aria-disabled`; the strip marks the current one with `aria-current`.',
      'On close, focus returns to whatever opened it: the thumbnail or your button.',
    ],
  },
  api: {
    inputs: [
      {
        default: '— (required)',
        description: '`{ src, alt, thumbnail?, name? }` for each image, in order.',
      },
      { description: 'Classes of the grid (three columns by default), merged with `cn()`.' },
      { description: 'On `mimi-image-preview`. Merged with `cn()`: your classes win.' },
    ],
    parts: [
      {
        description:
          'The gallery and its viewer. `open(i)` and `close()`, with `#x="mimiImagePreview"`.',
      },
    ],
  },
  texts: [{ note: 'the names of the thumbnails and of the viewer buttons' }],
  related: [
    { text: 'The viewer is a Dialog: focus, Escape and the animations.' },
    { text: 'For a person’s photo, without a viewer.' },
  ],
};
