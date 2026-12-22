import type { Translation } from '../../../../i18n/translate';
import type { SCROLL_AREA_PAGE } from './scroll-area.page';

/** La página de Scroll Area en inglés: solo los textos, con la forma de `scroll-area.page.ts`. */
export const SCROLL_AREA_PAGE_EN: Translation<typeof SCROLL_AREA_PAGE> = {
  lead: 'A scrolling area with the browser’s native scrollbar styled like Mimi: thin, without arrows, with the theme colors.',
  purpose: 'Gives a scrollable area a thin bar, with the colors of the theme',
  whenToUse: [
    'A long list inside a card or a panel, with a fixed height',
    'A horizontal row that does not fit the width',
  ],
  whenNotToUse: [
    { when: 'A table that does not fit on a phone: it can show each row as a card' },
    { when: 'Hundreds of records' },
    { when: 'A panel that opens at one side: it already scrolls' },
  ],
  keywords: ['scroll', 'scroll bar', 'overflow', 'scrollbar', 'fixed height'],
  demo: {
    sentence: 'A list of versions taller than its box, with its thin scrollbar.',
  },
  usage: {
    note: 'It goes on your element, which needs a fixed or maximum height (or width).',
  },
  examples: {
    variants: [
      {
        title: 'Horizontal',
        sentence:
          '`orientation="horizontal"` for a row that does not fit across; `both`, for both axes.',
      },
    ],
    advanced: [
      {
        title: 'Edge shadows',
        sentence:
          '`edges` shades the edge where more content remains, with CSS only. On a card, `--mimi-scrollbar-fade` takes its background.',
      },
    ],
    custom: [
      {
        title: 'Scrollbar colors',
        sentence:
          'The `--mimi-scrollbar-*` variables change the thumb and the track in one area, or across the app from the theme.',
      },
    ],
  },
  accessibility: {
    points: [
      'The scrollbar is the browser’s own: you can drag it, it responds to the wheel and to touch, and screen readers treat it as always.',
      'If the content does not fit, the area is a Tab stop and you scroll it with the arrow keys, Home and End; if it fits, it is not.',
      'With `aria-label` (or `aria-labelledby`) it is a named region. If it gets focus without a name, it warns in development.',
      'Focus shows with the buttons’ outline.',
    ],
  },
  api: {
    inputs: [
      { description: 'The axes that scroll; the other one is hidden.' },
      { description: 'A shadow on the edge where more content remains (vertical or horizontal).' },
      { description: 'The region’s name (or `aria-labelledby`).' },
      { description: 'Your own classes, merged with `cn()`: yours win.' },
    ],
  },
  related: [
    { text: 'A wide table already has its own horizontal scroll.' },
    { text: 'A side panel, with scrolling in its content.' },
  ],
};
