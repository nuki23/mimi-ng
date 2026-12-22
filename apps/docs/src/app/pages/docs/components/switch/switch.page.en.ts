import type { Translation } from '../../../../i18n/translate';
import type { SWITCH_PAGE } from './switch.page';

/** La página de Switch en inglés (1.0-22): solo los textos, con la forma de `switch.page.ts`. */
export const SWITCH_PAGE_EN: Translation<typeof SWITCH_PAGE> = {
  lead: 'Yes-or-no switch that applies a setting instantly, with its text as the label and three sizes.',
  purpose: 'Turns a setting on or off, with immediate effect',
  whenToUse: [
    'Notifications, dark mode or another yes or no preference',
    'Changes that do not wait for a save button',
  ],
  whenNotToUse: [
    { when: 'An option that is confirmed on submit' },
    { when: 'Two options with their own names, such as “Month” and “Year”' },
  ],
  keywords: ['switch', 'enable', 'turn on', 'preference', 'yes or no', 'toggle'],
  demo: {
    sentence:
      'Two settings with `[(checked)]`. Turn on airplane mode: wifi stays disabled until you turn it off.',
  },
  usage: {
    note: 'The text inside is the label. For an option confirmed on submit, use [Checkbox](/docs/components/checkbox).',
  },
  examples: {
    sizes: [
      {
        title: 'Sizes',
        sentence:
          '`sm` (32×18 px), `md` (36×20 px) and `lg` (44×24 px). For a whole form, set it once on the container with `mimiSize`.',
      },
    ],
    states: [
      {
        title: 'States',
        sentence: 'Off, on, disabled and read-only. Tab reaches it; Space or Enter toggles it.',
      },
    ],
    advanced: [
      {
        title: 'Labels',
        sentence:
          'Without text inside, name it with `aria-label` or a `<label for>` pointing to its `id`: both pass to the inner button.',
      },
    ],
    custom: [
      {
        title: 'Customize with class',
        sentence:
          '`class` styles the control-and-text wrapper: here, a settings list with the switch on the right.',
      },
    ],
  },
  accessibility: {
    points: [
      'It is a `<button type="button">` with `role="switch"` and `aria-checked`: it never submits the form it is in.',
      'Tab reaches the control; Space or Enter toggles it. So does a click on the text.',
      'Name it with the text inside, `aria-label`, `aria-labelledby` or a `<label for>` pointing to its `id`.',
      'With an error it has `aria-invalid`; with `required`, `aria-required`; with `readonly`, `aria-readonly`, and it does not change.',
      'Disabled, it does not receive focus. Read-only, it takes focus, but neither click nor keyboard changes it.',
    ],
  },
  api: {
    inputs: [
      { description: 'On or off. Use it with `[(checked)]` or let the form handle it.' },
      {
        default: "'md' (or the container’s, with mimiSize)",
        description: 'Track of 32×18, 36×20 or 44×24 px, with the text at the scale size.',
      },
      { description: 'Disables the control. With a form, the form sets it.' },
      { description: 'Read-only: it shows and takes focus, but does not change.' },
      {
        default: 'automatic',
        description: 'Inner button `id`, so an external `<label for>` can name it.',
      },
      {
        description:
          'Accessible name without text or an external label. Passed to the inner button.',
      },
      {
        description:
          'Set by the form. If invalid and touched or changed, the control gets `aria-invalid`.',
      },
      { description: 'Classes for the wrapper (control and text). Merged with `cn()`: yours win.' },
    ],
    outputs: [
      { description: 'The state changed.' },
      { description: 'On blur. The form uses it to mark the field as touched.' },
    ],
  },
};
