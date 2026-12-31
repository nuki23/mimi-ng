import type { Translation } from '../../../../i18n/translate';
import type { BADGE_PAGE } from './badge.page';

/** La página de Badge en inglés (1.0-22): solo los textos, con la forma de `badge.page.ts`. */
export const BADGE_PAGE_EN: Translation<typeof BADGE_PAGE> = {
  lead: 'Short label for statuses, categories or counts, in three variants and six tones, on the native `<span>`.',
  purpose: 'Marks something with a short label: a status, a category or a count',
  whenToUse: [
    'The status of a row or an order (“Paid”, “Overdue”)',
    'A number next to a title or a menu item',
  ],
  whenNotToUse: [
    { when: 'Something people click' },
    { when: 'Tags that people type and remove' },
    { when: 'A message that appears and goes away' },
  ],
  keywords: ['label', 'status', 'badge', 'counter', 'pill', 'tag'],
  demo: {
    sentence: 'The status of each order in a list, with `variant="soft"` and one tone per status.',
  },
  usage: {
    note: 'A directive on the native `<span>`: `span[mimiBadge]`.',
  },
  examples: {
    sizes: [
      {
        title: 'Sizes',
        sentence:
          '`sm`, `md` and `lg` change the height (18, 22 and 26 px) and padding; in `sm`, the text too (11 px).',
      },
    ],
    variants: [
      {
        title: 'Variants',
        sentence:
          '`variant` picks the look and `tone`, the color. `outline` with a tone has a dot in that color; without `tone`, neutral.',
        more: {
          title: 'See the variant × tone matrix',
          sentence: 'The three variants with the six tones.',
        },
      },
    ],
    advanced: [
      {
        title: 'With an icon',
        sentence:
          'Icons you put inside are sized to 12 px, the size of the text, and do not get distorted.',
      },
    ],
    custom: [
      {
        title: 'Customize with class',
        sentence:
          'A counter: minimum width, centered text and same-width numbers. Your classes win over the component’s.',
      },
    ],
  },
  accessibility: {
    points: [
      'It is a `<span>` with no role or focus: screen readers read its text along with what surrounds it.',
      'Color is not enough: the text has to name the status ("Active", "Error"). The `outline` dot is decorative and is not read.',
      'A counter with just a number needs context: put it next to its label, like "Notifications 12".',
      'It is not interactive: for removable tags, use [Tags Input](/docs/components/tags-input).',
    ],
  },
  api: {
    inputs: [
      { description: 'How it looks.' },
      {
        default: 'natural tone',
        description:
          'Which color it is. Without `tone`, `outline` uses `secondary` (neutral, no dot); `solid` and `soft`, `primary`.',
      },
      {
        default: "'md' (or the container’s, with mimiSize)",
        description: 'Height of 18, 22 or 26 px, following the theme scale.',
      },
      { description: 'Your own classes, merged with `cn()`: yours win.' },
    ],
  },
};
