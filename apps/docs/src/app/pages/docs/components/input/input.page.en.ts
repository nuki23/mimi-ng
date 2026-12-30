import type { Translation } from '../../../../i18n/translate';
import type { INPUT_PAGE } from './input.page';

/** La página de Input en inglés (1.0-22): solo los textos, con la forma de `input.page.ts`. */
export const INPUT_PAGE_EN: Translation<typeof INPUT_PAGE> = {
  lead: 'Single-line text field on the native `<input>`: it works with any form and turns red only when there is an error.',
  purpose: 'Takes a short text, on a single line',
  whenToUse: [
    'A name, an email, an address or a search',
    'The native text types: `email`, `url`, `tel` or `search`',
  ],
  whenNotToUse: [
    { when: 'Text with several lines' },
    { when: 'A password' },
    { when: 'A number with limits or a currency' },
    { when: 'A text that must come from a list' },
  ],
  keywords: ['text field', 'email', 'name', 'form', 'search', 'textbox'],
  demo: {
    sentence: 'A `<label for>` names the field; the rest is the usual `<input>`.',
  },
  usage: {
    note: 'A directive on the native element. For multiple lines, use [Textarea](/docs/components/textarea).',
  },
  examples: {
    sizes: [
      {
        title: 'Sizes',
        sentence: 'The same heights as Button, so a field and a button of the same size line up.',
      },
    ],
    states: [
      {
        title: 'Disabled and read-only',
        sentence:
          'With `disabled`, the field cannot be focused or edited. With `readonly`, it can be focused and copied, but not changed.',
      },
      {
        title: 'Manual error',
        sentence:
          'With a form the error shows by itself. For custom validation, use `showError` and write the message in `mimi-form-error`.',
      },
    ],
    advanced: [
      {
        title: 'In a row',
        sentence:
          'Input, Textarea with `rows="1"` and Button match in height: aligned to the pixel.',
      },
    ],
    custom: [
      {
        title: 'Customize with class',
        sentence:
          'Your classes are merged with the field’s using `cn()`: if they clash, yours win.',
      },
    ],
  },
  accessibility: {
    points: [
      'It is the native `<input>`: keyboard, focus, autofill and the screen reader work as usual.',
      'Name it with a `<label for>`, `aria-label` or `aria-labelledby`; inside `mimi-form-field`, the label is linked for you.',
      'With an error, it has `aria-invalid="true"`; the `mimi-form-field` message goes in its `aria-describedby`. Besides the red, a 1px inner edge; on a field with no border, remove it with `aria-invalid:inset-ring-0`.',
      'The red shows when the field is invalid and was already touched or modified, not on page load.',
    ],
  },
  api: {
    inputs: [
      {
        default: "'md' (or the container’s, with mimiSize)",
        description:
          'Height and text, those of Button. Replaces the native `size` (width in characters): for width, `class`.',
      },
      {
        description:
          '`undefined`: the form decides. `true`: shows the error. `false`: hides it even if invalid.',
      },
      { description: 'Your own classes. Merged with `cn()`: yours win.' },
    ],
    parts: [
      {
        selector: '#field="mimiInput"',
        description:
          '`fieldState`: `invalid`, `touched`, `dirty`, `disabled` and `showError`, as signals.',
      },
    ],
  },
};
