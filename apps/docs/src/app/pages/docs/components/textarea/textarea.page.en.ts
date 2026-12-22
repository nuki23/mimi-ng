import type { Translation } from '../../../../i18n/translate';
import type { TEXTAREA_PAGE } from './textarea.page';

/** La página de Textarea en inglés (1.0-22): solo los textos, con la forma de `textarea.page.ts`. */
export const TEXTAREA_PAGE_EN: Translation<typeof TEXTAREA_PAGE> = {
  lead: 'Multi-line text field on the native `<textarea>`: it works with any form and turns red only on error.',
  purpose: 'Takes a long text, with several lines',
  whenToUse: ['A comment, a description or a message', 'Notes without formatting'],
  whenNotToUse: [
    { when: 'A value on a single line' },
    { when: 'Several values separated by commas' },
  ],
  keywords: ['text area', 'comment', 'description', 'message', 'multiline', 'notes'],
  demo: {
    sentence:
      'A `<label for>` names the field and `rows` sets the initial height; you can stretch it downward.',
  },
  usage: {
    note: 'A directive on the native element. For a single line, use [Input](/docs/components/input).',
  },
  examples: {
    sizes: [
      {
        title: 'Sizes',
        sentence:
          '`sm`, `md` and `lg` set the minimum height (32, 40 and 48 px). With `rows="1"`, it matches Input and Button.',
      },
    ],
    states: [
      {
        title: 'States',
        sentence:
          'Disabled, read-only and with an error. With a form, the error shows automatically; for custom validation, use `showError`.',
      },
    ],
  },
  accessibility: {
    points: [
      'It is the native `<textarea>`: keyboard, focus, selection and screen readers work as usual.',
      'Name it with a `<label for>`, `aria-label` or `aria-labelledby`; inside `mimi-form-field`, the label links itself.',
      'With an error, it has `aria-invalid="true"`; the `mimi-form-field` message goes in its `aria-describedby`.',
      'The red shows when the field is invalid and has been touched or changed, not on page load.',
    ],
  },
  api: {
    inputs: [
      {
        default: "'md' (or the container’s, with mimiSize)",
        description:
          'Minimum height of 32, 40 or 48 px: with `rows="1"`, matching Input and Button. 14 px text.',
      },
      {
        description:
          '`undefined`: the form decides. `true`: shows the error. `false`: hides it even when invalid.',
      },
      { description: 'Your own classes. Merged with `cn()`: yours win.' },
    ],
    parts: [
      {
        description:
          '`fieldState`: `invalid`, `touched`, `dirty`, `disabled` and `showError`, as signals.',
      },
    ],
  },
};
