import type { Translation } from '../../../../i18n/translate';
import type { CHECKBOX_PAGE } from './checkbox.page';

/** La página de Checkbox en inglés (1.0-22): solo los textos, con la forma de `checkbox.page.ts`. */
export const CHECKBOX_PAGE_EN: Translation<typeof CHECKBOX_PAGE> = {
  lead: 'A checkbox for an option confirmed later, like accepting the terms when submitting a form.',
  purpose: 'Checks or unchecks an option that is confirmed later, on submit',
  whenToUse: [
    'Accepting the terms or “remember me”',
    'Several short options in view, with “select all”',
  ],
  whenNotToUse: [
    { when: 'A setting that applies right away' },
    { when: 'A single option among several' },
    { when: 'Several options from a long list' },
  ],
  keywords: ['checkbox', 'check', 'accept terms', 'select all', 'multiple choice'],
  demo: {
    sentence: 'Two checkboxes with `[(checked)]`. Check the terms to enable the button.',
  },
  usage: {
    note: 'The text inside is the label. For a setting that applies instantly, use [Switch](/docs/components/switch).',
  },
  examples: {
    sizes: [
      {
        title: 'Sizes',
        sentence:
          '`sm`, `md` (default) and `lg`. For a whole form, set it once on the container with `mimiSize`.',
      },
    ],
    states: [
      {
        title: 'States',
        sentence:
          'Unchecked, checked, mixed, disabled and read-only. Space toggles it; Enter does nothing.',
      },
    ],
    advanced: [
      {
        title: 'Select all',
        sentence:
          'With `indeterminate`, the main checkbox shows a dash when only some are checked. Click it to check them all.',
      },
    ],
  },
  accessibility: {
    points: [
      'It is a `<button type="button">` with `role="checkbox"`: it never submits the form it is in.',
      '`aria-checked` is `true`, `false` or `mixed`; the check mark and the dash are decorative.',
      'Tab reaches the checkbox and Space toggles it; Enter does nothing, as the checkbox pattern requires. A click on the text toggles it too.',
      'Name it with the text inside, `aria-label`, `aria-labelledby` or a `<label for>` pointing to its `id`.',
      'With an error it has `aria-invalid`; with `required`, `aria-required`; with `readonly`, `aria-readonly`, and it does not change.',
      'When disabled it does not receive focus. When read-only it gets focus, but neither click nor keyboard changes it.',
    ],
  },
  api: {
    inputs: [
      {
        description: 'Checked or not. Use it with `[(checked)]` or let the form handle it.',
      },
      {
        description:
          'Mixed state (`aria-checked="mixed"`): wins over `checked`. Clicking checks it and ends the mixed state.',
      },
      {
        default: "'md' (or the container’s, with mimiSize)",
        description: 'An 18, 22 or 26 px box, with the text at the scale size.',
      },
      { description: 'Disables the control. With a form, the form sets it.' },
      { description: 'Read-only: visible and focusable, but it does not change.' },
      {
        default: 'automatic',
        description: 'Inner button `id`, so an external `<label for>` can name it.',
      },
      {
        description: 'Accessible name with no text or external label. Passed to the inner button.',
      },
      {
        description:
          'Set by the form. When invalid and touched or modified, the control has `aria-invalid`.',
      },
      {
        description: 'Classes for the wrapper (box and text). Merged with `cn()`: yours win.',
      },
    ],
    outputs: [
      { description: 'The state changed.' },
      { description: 'It stopped being mixed on click (becomes checked).' },
      { description: 'On blur. The form uses it to mark the field as touched.' },
    ],
  },
};
