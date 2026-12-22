import type { Translation } from '../../../../i18n/translate';
import type { RATING_PAGE } from './rating.page';

/** La página de Rating en inglés: solo los textos, con la forma de `rating.page.ts`. */
export const RATING_PAGE_EN: Translation<typeof RATING_PAGE> = {
  lead: 'A star rating: editable, like a group of options, or read-only to show an average with fractions.',
  purpose: 'Asks for or shows a rating with stars',
  whenToUse: [
    'The opinion about a product, a service or a visit',
    'A read-only average, with fractions',
  ],
  whenNotToUse: [
    { when: 'Answers with text, such as “Agree”' },
    { when: 'An exact numeric grade' },
  ],
  keywords: ['stars', 'rating', 'review', 'opinion', 'score', 'rate'],
  demo: {
    sentence: 'A rating from 1 to 5. With the pointer over it, you see the one you would pick.',
  },
  usage: {
    note: 'The value is a number from 1 to `max` (5 by default), or `null` when unrated.',
  },
  examples: {
    sizes: [{ title: 'Sizes', sentence: '`size` changes the stars: 16, 20 or 24 px.' }],
    states: [
      {
        title: 'States',
        sentence: 'Disabled, with another `max` and with an error, as a form leaves it.',
      },
    ],
    advanced: [
      {
        title: 'Read-only average',
        sentence:
          'With `readonly` it is an image with its text and accepts fractions: 4.5 fills half a star.',
      },
    ],
  },
  accessibility: {
    points: [
      'Editable, it is a radio group (`radiogroup`) with a `radio` star per point, each with its name (“3 stars”).',
      'A single Tab stop; the arrow keys move focus and select, wrapping around. Right to left, ← and → are swapped.',
      'Name it with `aria-label`, `aria-labelledby` or the label of a Form Field.',
      'Read-only, it is an image (`role="img"`) whose name is the value: “Average: 4.5 out of 5 stars”.',
      'Filled stars have a dark outline, so they also differ from empty ones by their shape.',
    ],
  },
  api: {
    inputs: [
      {
        description:
          'From 1 to `max`. Read-only, it accepts fractions. With `[(value)]` or a form.',
      },
      { description: 'How many stars.' },
      {
        default: "'md' (or the container’s, with mimiSize)",
        description: 'The size of the stars.',
      },
      { description: 'An image with the value: it does not take focus or change.' },
      { description: 'It cannot be changed. A form passes it automatically.' },
      {
        description:
          'The form passes them. The error shows if it is invalid and was touched or changed.',
      },
      { description: 'The group’s name. Read-only, it goes before the value.' },
      { description: 'Your own classes, merged with `cn()`: yours win.' },
    ],
    outputs: [{ description: 'Focus left the group: the form marks the field as touched.' }],
  },
  texts: [{ note: 'the name of each star and of the average' }],
  related: [{ text: 'The same pattern, with text options.' }],
};
