import type { Translation } from '../../../../i18n/translate';
import type { INPUT_GROUP_PAGE } from './input-group.page';

/** La página de Input Group en inglés: solo los textos, con la forma de `input-group.page.ts`. */
export const INPUT_GROUP_PAGE_EN: Translation<typeof INPUT_GROUP_PAGE> = {
  lead: 'A text field with icons, text and buttons inside the same box, without losing the native input.',
  purpose: 'Adds icons, text or buttons inside a text field',
  whenToUse: [
    'A currency, a unit or a domain next to the value',
    'An action on the field itself, such as copy, clear or search',
  ],
  whenNotToUse: [
    { when: 'Passwords with a show button' },
    { when: 'Quantities with minus and plus buttons' },
    { when: 'A fixed format, such as a phone number' },
  ],
  keywords: ['prefix', 'suffix', 'icon in the field', 'button in the field', 'addon', 'copy'],
  demo: {
    sentence: 'A command to copy: the button changes to “Copiado” (copied) for two seconds.',
  },
  usage: {
    note: 'The `<input mimiInput>` is yours, with its form. The pieces go in the order you write them.',
  },
  examples: {
    sizes: [
      {
        title: 'Sizes',
        sentence:
          '`size` goes on the group: the same height as Input and Button in `sm`, `md` and `lg`.',
      },
    ],
    variants: [
      {
        title: 'Text',
        sentence:
          'Loose text or, with `variant="filled"`, in its own box next to the edge of the field.',
      },
      {
        title: 'Buttons',
        sentence:
          'The button is soft by default; `variant="solid"` paints it with the primary color. With only an icon it is square.',
      },
    ],
    states: [
      {
        title: 'Error and disabled',
        sentence:
          'The box takes the state of the `<input>`: the error of its form (or `showError`), `disabled` and `readonly`.',
      },
    ],
    custom: [
      {
        title: 'Customize with class',
        sentence: 'Every piece takes `class`: a width on the group, and another font on the field.',
      },
    ],
  },
  accessibility: {
    points: [
      'The field’s name is the one of the `<input>`: its Form Field label or its `aria-label`.',
      'The text next to it is not read when entering the field. If it changes the meaning, include it in the name: “Price in dollars”.',
      'A button with only an icon needs its `aria-label`.',
      'Tab goes through the field and each button, in the order you write them.',
      'Clicking a loose text or icon moves the focus to the field.',
      'The buttons do not submit the form, unless you write `type="submit"`.',
    ],
  },
  api: {
    inputs: [
      {
        default: "'md' (or the container’s, with mimiSize)",
        description: 'On `mimiInputGroup`: the height and the text size, the same as Input.',
      },
      { description: 'On `mimiInputGroupText`: loose text or in its own box.' },
      { description: 'On `mimiInputGroupButton`: a soft background or the primary color.' },
      { description: 'Your own classes on any of the pieces: yours win.' },
    ],
    parts: [
      { description: 'Text next to the field, such as a currency or a domain.' },
      { description: 'A button inside the field. It is `type="button"` unless you write another.' },
    ],
  },
  related: [
    { text: 'The text field that goes inside.' },
    { text: 'Passwords, with the show button.' },
  ],
};
