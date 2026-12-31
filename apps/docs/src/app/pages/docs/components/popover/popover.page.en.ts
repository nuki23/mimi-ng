import type { Translation } from '../../../../i18n/translate';
import type { POPOVER_PAGE } from './popover.page';

/** La página de Popover en inglés (1.0-22): solo los textos, con la forma de `popover.page.ts`. */
export const POPOVER_PAGE_EN: Translation<typeof POPOVER_PAGE> = {
  lead: 'Floating panel next to a button, for short content or a small form, that closes with Escape or a click outside.',
  purpose: 'Opens a small panel next to a button, with content people can interact with',
  whenToUse: [
    'A form with one or two fields, such as renaming or filtering',
    'An explanation with links or buttons',
  ],
  whenNotToUse: [
    { when: 'Just a sentence of help' },
    { when: 'A list of actions' },
    { when: 'A task that needs full attention' },
  ],
  keywords: ['floating panel', 'bubble', 'filters', 'popup', 'small form'],
  demo: {
    sentence:
      'Title, description and a close button. On opening, focus moves to the first element in the panel.',
  },
  usage: {
    note: '`class` and `aria-label` go on `<mimi-popover>` and apply to the panel: in the `ng-template`, they are lost.',
  },
  examples: {
    sizes: [
      {
        title: 'Sizes',
        sentence:
          '`size` changes the panel width: `sm` (260 px), `md` (300 px, the default) and `lg` (360 px).',
      },
    ],
    advanced: [
      {
        title: 'Positions',
        sentence:
          '`side` picks the side and `align`, the alignment. If the panel doesn’t fit, it flips; the arrow always points at the button.',
      },
      {
        title: 'With a form',
        sentence:
          'The project invitation design. On submit, the form closes the popover with `[(open)]`.',
      },
      {
        title: 'Controlled',
        sentence:
          'With `[(open)]` you open or close it from code, and learn when the user closes it.',
      },
      {
        title: 'On the phone',
        sentence:
          'Popover doesn’t change on the phone: the content is yours. `presentation="sheet"` opens it in a bottom sheet, with title and X.',
      },
    ],
    custom: [
      {
        title: 'Customize with class',
        sentence:
          '`mimi-popover`’s `class` goes to the panel: an arrowless pill. Without a title, the accessible name goes in `aria-label`.',
      },
    ],
  },
  accessibility: {
    points: [
      'The button has `aria-haspopup="dialog"`, `aria-expanded` and `aria-controls`; a click opens and closes.',
      'The panel is a non-modal `role="dialog"`: Tab moves on to the rest of the page, which stays available, and the panel closes.',
      'On opening, focus goes to the element with `autofocus` or to the first focusable one in the panel.',
      'Escape or a click outside closes it, and focus returns to the button.',
      'It needs a name: mark it with `mimiPopoverTitle` or use `aria-label`. In development mode, it warns in the console if missing.',
      'With reduced motion, it opens and closes without animation.',
    ],
    more: [
      'It opens as a native browser popover (in the top layer), next to the button in the DOM: no `z-index` or `overflow` covers it, and the Tab order follows the button.',
    ],
  },
  api: {
    inputs: [
      {
        description: 'How it opens. `auto` stays a popover on phones; `sheet` requests the sheet.',
      },
      { description: 'What `auto` uses on phones; on wide screens it is still a popover.' },
      { description: 'Title of the sheet. Without it, the `aria-label`.' },
      { description: 'Open or closed. `[(open)]` controls it from outside.' },
      {
        description:
          'Preferred side. If it doesn’t fit, it tries the opposite, then the other two.',
      },
      { description: 'Alignment with the button.' },
      { description: 'Arrow toward the button. Decorative: `aria-hidden` and no focus.' },
      {
        description:
          'The button doesn’t open the panel (still focusable). An `open` set from outside still works.',
      },
      {
        default: "'md' (or the container’s, with mimiSize)",
        description: 'The panel width: 260, 300 or 360 px.',
      },
      {
        description:
          'Accessible name of the panel (not the host). Not needed with `mimiPopoverTitle`.',
      },
      {
        description:
          'Classes for the panel, merged with `cn()`: yours win. Also on `mimiPopoverTitle` and `mimiPopoverDescription`.',
      },
    ],
    outputs: [{ description: 'It opened or closed.' }],
    parts: [
      {
        description: 'Container: state, position, accessible name. Its `class` goes to the panel.',
      },
      { description: 'The button that opens and closes the panel.' },
      { description: 'The content. Created on open and destroyed on close.' },
      { description: 'Title: gives the panel its accessible name (`aria-labelledby`).' },
      { description: 'Secondary text (`aria-describedby`).' },
      { description: 'Closes on click and returns focus to the button.' },
    ],
  },
};
