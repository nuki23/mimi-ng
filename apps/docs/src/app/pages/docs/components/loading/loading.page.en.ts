import type { Translation } from '../../../../i18n/translate';
import type { LOADING_PAGE } from './loading.page';

/** La página de Loading en inglés (1.0-22): solo los textos, con la forma de `loading.page.ts`. */
export const LOADING_PAGE_EN: Translation<typeof LOADING_PAGE> = {
  lead: 'A loading overlay for the whole view or for a container: what lies below cannot be clicked or focused, and it is announced.',
  purpose: 'Covers an area or the whole view while something finishes, so nobody uses it halfway',
  whenToUse: [
    'Refreshing a card or a form that is already visible',
    'An operation that allows no other action meanwhile, such as a payment',
  ],
  whenNotToUse: [
    { when: 'The first load, when the shape of the content is known' },
    { when: 'A long task whose progress can be measured' },
    { when: 'Only the pressed button is waiting' },
  ],
  keywords: ['loading', 'spinner', 'block', 'loading layer', 'overlay', 'wait'],
  demo: {
    sentence:
      'Press the save report button: the overlay covers the page meanwhile, and focus returns to the button afterwards.',
  },
  usage: {
    note: 'Under 200 ms it never appears, and once visible it stays at least 400 ms: no flicker.',
  },
  examples: {
    sizes: [
      {
        title: 'Sizes',
        sentence:
          'With `mimiBlockSize` or `size` in `show()`: the ring and the message in `sm`, `md` or `lg`.',
      },
    ],
    advanced: [
      {
        title: 'Loading a card',
        sentence:
          'With `[mimiBlock]`, the overlay covers only that element: its content becomes inert and the rest of the page stays the same.',
      },
    ],
  },
  accessibility: {
    points: [
      'What lies below gets `inert` and `aria-busy`: it cannot be focused or clicked, and screen readers know it is loading.',
      'The message is announced at the start and "Done." at the end, with `LiveAnnouncer` (the overlay itself is `aria-hidden`).',
      'Focus returns to the control that had it when the overlay goes away.',
      'With "reduce motion", the ring does not spin; the message is always visible.',
      'It is not a dialog: it does not trap focus. To ask the user for something, use Dialog or Confirm.',
    ],
  },
  api: {
    inputs: [
      { description: 'On the container: shows the overlay while `true`.' },
      { description: 'The message, and what is announced.' },
      { description: 'The delays in ms (those of `provideMimiLoading`).' },
      { description: 'Size of the ring and the text.' },
    ],
    parts: [{ description: 'Loading for a container (if it is `static`, it gets `relative`).' }],
    service: [
      {
        description:
          'Starts a whole-view loading, tied to your component: `hide()` and `update(message)`.',
      },
      {
        description: 'Global service, with a counter: the overlay stays until the last `hide()`.',
      },
      { description: 'Default `delay`, `minDuration` and `size` for the whole app.' },
    ],
    dataAttributes: ['data-size (on the overlay)', 'aria-busy and inert (on the blocked content)'],
  },
};
