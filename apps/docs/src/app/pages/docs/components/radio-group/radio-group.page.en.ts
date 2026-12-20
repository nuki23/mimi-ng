import type { Translation } from '../../../../i18n/translate';
import type { RADIO_GROUP_PAGE } from './radio-group.page';

/** La página de Radio Group en inglés: solo los textos, con la forma de `radio-group.page.ts`. */
export const RADIO_GROUP_PAGE_EN: Translation<typeof RADIO_GROUP_PAGE> = {
  lead: 'One option among several, all in view: a list with circles, or cards with an icon and text.',
  purpose: 'Picks a single option among a few, all in view to compare them',
  whenToUse: [
    'Two to six options, such as shipping or the payment method',
    'Options that need a description or an icon, as cards',
  ],
  whenNotToUse: [
    { when: 'More options than fit in view' },
    { when: 'Checking several at once' },
    { when: 'Switching a view or a filter, with very short texts' },
  ],
  keywords: ['radio', 'single choice', 'option cards', 'payment method', 'pick one'],
  demo: { sentence: 'Three shipping methods, each with its description.' },
  usage: {
    note: 'Give the group a name with `aria-label` or with the Form Field label.',
  },
  examples: {
    sizes: [
      { title: 'Sizes', sentence: '`size` changes the circle and the text: `sm`, `md` and `lg`.' },
    ],
    variants: [
      {
        title: 'Cards',
        sentence:
          '`variant="card"`: each option is a card with an icon, a title and text; the selected one gets the `primary` border and its mark.',
      },
    ],
    states: [
      {
        title: 'Disabled and read-only',
        sentence:
          '`disabled` on an option makes the arrow keys skip it; on the group, it leaves the Tab order. `readonly` can be read but not changed.',
      },
    ],
    forms: [
      {
        title: 'In a form',
        sentence:
          'With Form Field, its label names the group and the error shows when you submit without choosing.',
      },
    ],
  },
  accessibility: {
    points: [
      'The group is a `radiogroup` and each option a `radio`, as in the APG Radio Group pattern.',
      'Tab goes to the selected option (or the first) and then leaves: the group is a single stop.',
      'The arrow keys move the focus and select, wrapping around and skipping disabled options; Space selects the focused one.',
      'Each option is named by its text; `mimiRadioGroupDescription` is its description.',
      'With an error, the group has `aria-invalid` and the Form Field message describes it.',
    ],
  },
  api: {
    inputs: [
      { description: 'The selected option. With `[(value)]` or a form.' },
      { description: 'Circles with text, or cards.' },
      { description: 'In a column or in a row; the arrow keys work the same.' },
      {
        default: "'md' (or the container’s, with mimiSize)",
        description: 'The size of the circle and the text.',
      },
      { description: 'The whole group. On `mimi-radio-group-item`, only that option.' },
      { description: 'Can be focused and read, but not changed.' },
      { description: 'Your own classes, merged with `cn()`: yours win.' },
    ],
    parts: [
      { description: 'One option: `value` (required), `disabled` and `class`.' },
      { description: 'The icon of a card. Decorative.' },
      { description: 'The supporting text of an option, which is its description.' },
    ],
  },
  related: [
    { text: 'A few short options, as joined buttons.' },
    { text: 'Many options in a list that opens.' },
  ],
};
