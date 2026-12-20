import type { Translation } from '../../../../i18n/translate';
import type { ACCORDION_PAGE } from './accordion.page';

/** La página de Accordion en inglés (1.0-22): solo los textos, con la forma de `accordion.page.ts`. */
export const ACCORDION_PAGE_EN: Translation<typeof ACCORDION_PAGE> = {
  lead: 'Sections that open and close, one or several at a time, for FAQs, settings or long steps.',
  purpose: 'Groups content in sections that open and close, so people read only what they need',
  whenToUse: ['Frequently asked questions', 'Long settings or details, grouped by topic'],
  whenNotToUse: [
    { when: 'Moving between views of the same level, one at a time' },
    { when: 'Steps with a fixed order' },
    { when: 'Levels inside other levels, such as folders' },
  ],
  keywords: ['accordion', 'collapsible', 'frequently asked questions', 'faq', 'fold', 'sections'],
  demo: {
    sentence:
      'FAQs with one open. Opening another closes the last; with the keyboard, Tab or the arrows between headers.',
  },
  usage: {
    note: '`title` is the header shortcut; the item’s content goes in the panel. With `multiple`, `value` is a list.',
  },
  examples: {
    sizes: [
      {
        title: 'Sizes',
        sentence: '`size` changes the header height (44, 52 or 60 px), the padding and the text.',
      },
    ],
    variants: [
      {
        title: 'Several open',
        sentence:
          'With `multiple`, opening one does not close the others and `value` is the list; `indicator="plus"` shows a rotating plus.',
      },
    ],
    states: [
      {
        title: 'States',
        sentence:
          'Open, closed and disabled, per item or on the whole accordion. Disabled items stay focusable with Tab.',
      },
    ],
    advanced: [
      {
        title: 'Custom header',
        sentence:
          'The `mimiAccordionStart`, `mimiAccordionTitle` and `mimiAccordionEnd` parts add an icon, a rich title and a badge.',
      },
      {
        title: 'Controlled',
        sentence:
          '`[(value)]` opens and closes from your code: here, two buttons open or close all.',
      },
    ],
    custom: [
      {
        title: 'With class',
        sentence:
          '`class` is merged with `cn()` and yours wins: here, no box, only the lines between sections.',
      },
    ],
  },
  accessibility: {
    points: [
      'Each header is a `button` inside a heading (`role="heading"`, `aria-level` 3 or the one from `level`).',
      'The button has `aria-expanded` and `aria-controls`; with up to 6 items, the panel is a region with `aria-labelledby`.',
      'Enter and Space open or close; ↑ and ↓ move between headers, wrapping around; Home and End go to the first and the last.',
      'All headers are in the Tab order. A closed panel is `inert`: it does not receive focus.',
      'Disabled: `aria-disabled`, still focusable and does not open.',
      'With reduced motion, no animation when opening or when the icon rotates.',
    ],
  },
  api: {
    inputs: [
      {
        description:
          'What is open: an item’s `value` or, with `multiple`, the list. Supports `[(value)]`.',
      },
      { description: 'Several open at once.' },
      {
        default: "'md' (or the container’s, with mimiSize)",
        description: 'Header height, padding and text.',
      },
      { description: 'The icon: the chevron rotates 180° and the plus, 45°.' },
      { description: 'Heading level of each header (`aria-level`), from 2 to 6.' },
      {
        description:
          'Panels as regions: `auto`, only up to 6 items (WAI-ARIA); `true` or `false` force it.',
      },
      { description: 'The whole accordion disabled. Also available on each item.' },
      {
        description: 'Classes for the accordion (and each item), merged with `cn()`: yours win.',
      },
    ],
    outputs: [{ description: 'An item was opened or closed.' }],
    parts: [
      { description: 'The group: what is open, mode and size.' },
      {
        description:
          'An item: `value`, `title`, `disabled` and `class`. Its content fills the panel.',
      },
      { description: 'Rich header title, instead of `title`.' },
      { description: 'An icon before the title (decorative: `aria-hidden`).' },
      { description: 'Something at the header’s end, like a badge. No buttons inside.' },
    ],
  },
};
