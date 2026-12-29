import type { Translation } from '../../../../i18n/translate';
import type { SLIDER_PAGE } from './slider.page';

/** La página de Slider en inglés (1.0-22): solo los textos, con la forma de `slider.page.ts`. */
export const SLIDER_PAGE_EN: Translation<typeof SLIDER_PAGE> = {
  lead: 'Control to pick a value or a range by dragging or with the keyboard, with marks and the value in a bubble.',
  purpose: 'Adjusts a value or a range within limits, seeing the effect while it moves',
  whenToUse: [
    'Volume, brightness or zoom, where an approximate value is enough',
    'A price range filter',
  ],
  whenNotToUse: [
    { when: 'A quantity that must be exact' },
    { when: 'A period between two dates' },
    { when: 'Showing progress that nobody changes' },
  ],
  keywords: ['slider', 'range', 'volume', 'price range', 'range input'],
  demo: {
    sentence:
      '`[format]` gives the value text in the bubble and for screen readers; with `showValue="always"`, the bubble stays visible.',
  },
  usage: {
    note: 'With `range`, the value is `[desde, hasta]` and the two thumbs do not cross.',
  },
  examples: {
    sizes: [
      {
        title: 'Sizes',
        sentence:
          'In `sm`, a 4 px track and a 16 px thumb; in `md` (default) and `lg`, 8 and 24 px.',
      },
    ],
    states: [
      {
        title: 'States',
        sentence:
          'Disabled, read-only (the thumb gets focus but doesn’t move) and invalid, as a form sets it.',
      },
    ],
    forms: [
      {
        title: 'Range and minimum distance',
        sentence:
          'The minimum distance between thumbs is a validator in your form: the age range requires 15 years and shows the error.',
      },
    ],
    advanced: [
      {
        title: 'Marks',
        sentence:
          '`[marks]` draws marks on the track, with their text below. With `[formField]`, the limits come from the schema (`min` and `max`).',
      },
    ],
  },
  accessibility: {
    points: [
      'Name it with `aria-label` or `aria-labelledby`; in a range, each thumb adds "Minimum" or "Maximum": "Price, Minimum".',
      'Each thumb is a `role="slider"` with its value and `aria-valuetext` (the `format` text).',
      'Arrows: one step; Page Up and Page Down: ten; Home and End: the limits. In right-to-left, ← increases.',
      'Tapping the track moves the nearest thumb there, focuses it and lets you drag it (also with a finger).',
      'The bubble is not announced: the value is already on the thumb.',
      'With `readonly`, the thumb takes focus and has `aria-readonly`, but does not move with the pointer or the keyboard.',
    ],
  },
  api: {
    inputs: [
      {
        description:
          'A number or, with `range`, `[desde, hasta]`. Values outside the limits are drawn clamped, without changing the model.',
      },
      { description: 'Two thumbs that do not cross ("Minimum" and "Maximum").' },
      { description: 'Limits. With `[formField]`, they come from the schema (`min` and `max`).' },
      {
        description:
          'Both limits together; they win over `min` and `max`. For a `range` with `[formField]`, whose schema does not give them.',
      },
      { description: 'Arrow-key step; Page Up and Page Down move ten steps.' },
      { description: 'Marks on the track, with their text below if they have one.' },
      { default: 'the number', description: 'Value text: `aria-valuetext` and the bubble.' },
      { description: 'The bubble: while dragging and on focus, always or never.' },
      {
        default: "'md' (or the container’s, with mimiSize)",
        description: 'Track of 4 px and thumb of 16 px in `sm`; 8 and 24 px in `md` and `lg`.',
      },
      { description: 'Does not move or take focus. Forms set it automatically.' },
      { description: 'The value shows and the thumb takes focus, but does not move.' },
      { description: 'The form sets them. The error shows when invalid and touched or changed.' },
      { description: 'Accessible name; in a range, each thumb’s is "Price, Minimum".' },
      { description: 'Classes for the container, merged with `cn()`: yours win.' },
    ],
    outputs: [
      {
        description: 'The thumb was released or focus left: the form marks the field as touched.',
      },
    ],
  },
};
