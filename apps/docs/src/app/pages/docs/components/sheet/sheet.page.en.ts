import type { Translation } from '../../../../i18n/translate';
import type { SHEET_PAGE } from './sheet.page';

/** La página de Sheet en inglés (1.0-22): solo los textos, con la forma de `sheet.page.ts`. */
export const SHEET_PAGE_EN: Translation<typeof SHEET_PAGE> = {
  lead: 'Modal panel attached to a screen edge, to edit something or navigate without leaving the page. At the bottom, dragging the bar closes it.',
  purpose: 'Opens a panel from an edge of the screen to edit or see a detail',
  whenToUse: [
    'Viewing or editing a row without losing the list',
    'Filters or a cart',
    'A menu or some options on the phone, from the bottom',
  ],
  whenNotToUse: [
    { when: 'A decision or a short form, in the center' },
    { when: 'The fixed menu of an application' },
    { when: 'A simple yes or no' },
  ],
  keywords: ['side panel', 'drawer', 'slide-over', 'action sheet', 'bottom sheet', 'filters'],
  demo: {
    sentence:
      'From the right, with title, description, a form and the footer. On opening, focus moves to the first field.',
  },
  usage: {
    note: '`class` and `aria-label` go on `<mimi-sheet>` and apply to the sheet, the one panels use on the phone.',
  },
  examples: {
    sizes: [
      {
        title: 'Sizes',
        sentence:
          '`size` changes the side sheet’s width: `sm` (320 px), `md` (384 px, the default) and `lg` (512 px).',
      },
    ],
    advanced: [
      {
        title: 'Sides',
        sentence:
          '`side` picks the edge: `left`, `right` (the default) or `bottom`, with a grab bar to close by dragging.',
      },
      {
        title: 'Controlled',
        sentence:
          'With `[(open)]` you open it from code; with `disableClose`, neither Escape nor the backdrop closes it.',
      },
    ],
  },
  accessibility: {
    points: [
      'The sheet is a modal `role="dialog"` (`aria-modal`): the rest of the page is out of Tab and screen reader reach.',
      'The button has `aria-haspopup="dialog"` and `aria-expanded`.',
      'On opening, focus goes to the element with `autofocus` or to the first focusable one in the content; on closing, it returns to the button.',
      'Escape, a tap on the backdrop, the X or dragging the bar toward the edge closes it.',
      'It needs a name: mark it with `mimiSheetTitle` or use `aria-label`. In development mode, it warns if missing.',
      'With the mobile keyboard open, the sheet shrinks to the visible area. With reduced motion, no animation.',
    ],
  },
  api: {
    inputs: [
      { description: 'Open or closed. Supports `[(open)]`.' },
      { description: 'The screen edge. Bottom adds a grab bar.' },
      {
        default: "'md' (or the container’s, with mimiSize)",
        description: 'The side sheet’s width: 320, 384 or 512 px.',
      },
      { description: 'The X at the top right.' },
      { description: 'Neither Escape, the backdrop nor dragging closes it.' },
      { description: 'Accessible name of the sheet. Not needed with `mimiSheetTitle`.' },
      { description: 'Classes for the sheet, merged with `cn()`: yours win.' },
    ],
    outputs: [{ description: 'It opened or closed.' }],
    parts: [
      { description: 'Container: state, side and name. Its `class` goes to the sheet.' },
      { description: 'The button that opens and closes the sheet.' },
      { description: 'The content. Created on open and destroyed on close.' },
      { description: 'Header with the title and the description.' },
      { description: 'Title: the accessible name (`aria-labelledby`).' },
      { description: 'Secondary text (`aria-describedby`).' },
      { description: 'The body, with the design’s padding.' },
      { description: 'Bottom footer with the buttons.' },
      { description: 'Closes on click; focus returns to the button.' },
    ],
  },
};
