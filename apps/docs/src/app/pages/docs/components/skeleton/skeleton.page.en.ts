import type { Translation } from '../../../../i18n/translate';
import type { SKELETON_PAGE } from './skeleton.page';

/** La página de Skeleton en inglés (1.0-22): solo los textos, con la forma de `skeleton.page.ts`. */
export const SKELETON_PAGE_EN: Translation<typeof SKELETON_PAGE> = {
  lead: 'Block that pulses while content loads, with the size and shape of the content it will replace.',
  purpose: 'Holds the place of the content while it loads, so the page does not jump',
  whenToUse: [
    'The first load of a list, a card or a profile',
    'Content whose shape and size are known',
  ],
  whenNotToUse: [
    { when: 'Content that is already visible and refreshes' },
    { when: 'Progress that can be measured' },
    { when: 'It already loaded and there is no data' },
  ],
  keywords: ['loading', 'skeleton', 'placeholder', 'initial load', 'shimmer'],
  demo: {
    sentence: 'A card while it loads: avatar, two lines, a paragraph and a button.',
  },
  usage: {
    note: 'You set the size and shape with `class`.',
  },
  examples: {
    advanced: [
      {
        title: 'Shapes',
        sentence:
          'By default, the radius of text lines. For an avatar, `rounded-full`; for a button, `rounded-lg` with the control height.',
      },
      {
        title: 'While loading',
        sentence:
          'Press reload: the skeleton takes the content’s place and `aria-busy` changes with it.',
      },
    ],
    custom: [
      {
        title: 'Customize with class',
        sentence:
          'A cover image with the card radius. Your classes win; even `animate-none` keeps it still.',
      },
    ],
  },
  accessibility: {
    points: [
      'Each `mimi-skeleton` has `aria-hidden="true"`: it has nothing to announce.',
      'Put `aria-busy="true"` on the loading container and a text for screen readers: `<span class="sr-only">Cargando…</span>`.',
      'With reduced motion (`prefers-reduced-motion`) the block stays still.',
    ],
  },
  api: {
    inputs: [
      {
        description:
          'Size and shape of the block (`h-3 w-2/3`, `size-12 rounded-full`…). Merged with `cn()`: yours win.',
      },
    ],
  },
};
