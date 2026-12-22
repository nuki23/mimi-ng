import type { Translation } from '../../../../i18n/translate';
import type { INPUT_MASK_PAGE } from './input-mask.page';

/** La página de Input Mask en inglés (1.0-22): solo los textos, con la forma de `input-mask.page.ts`. */
export const INPUT_MASK_PAGE_EN: Translation<typeof INPUT_MASK_PAGE> = {
  lead: 'Field that formats as you type, like a phone, a date or a card, and stores only the digits.',
  purpose: 'Asks for a number with a fixed format that fills in as people type the digits',
  whenToUse: [
    'A phone number, a card or an ID number',
    'A date people know by heart, such as a birthday',
  ],
  whenNotToUse: [
    { when: 'Quantities, prices or percentages' },
    { when: 'The code that arrives by SMS or email' },
    { when: 'A date chosen by looking at the calendar' },
  ],
  keywords: ['mask', 'phone', 'credit card', 'format', 'id number', 'mobile'],
  demo: {
    sentence:
      'A fixed prefix, an icon and a placeholder for what is missing; below, the digits the model receives.',
  },
  usage: {
    note: 'In the mask, `0` is a digit and the rest are literals. The form receives only the digits.',
    more: {
      summary: 'Validating an incomplete mask',
      items: [
        'With Signal Forms, an incomplete mask makes the field invalid by itself, with the `mask` error.',
        'With Reactive Forms and `ngModel`, add your own validator; for example, `Validators.minLength(10)` for a 10-digit phone number.',
        'A custom rule (that the date exists, a card’s checksum) is your own validator on the digits.',
      ],
    },
  },
  examples: {
    sizes: [
      {
        title: 'Sizes',
        sentence:
          '`size` changes the box height: 32, 40 or 48 px, aligned with Input and Button. The text stays at 14 px.',
      },
    ],
    states: [
      {
        title: 'States',
        sentence:
          'Disabled and read-only; the value arrives without literals and is drawn with the mask.',
      },
    ],
    advanced: [
      {
        title: 'Card with brand',
        sentence:
          'With `mimiMaskEnd`, the brand and a valid icon at the end of the box. Try 4242 4242 4242 4242.',
      },
    ],
    custom: [
      {
        title: 'Customize with class',
        sentence:
          'Your classes go to the box and are merged with `cn()`: here, narrower and rounder.',
      },
    ],
  },
  accessibility: {
    points: [
      'The keyboard is the text field’s. When you type or delete in the middle, the cursor stays after the same digit.',
      'Deleting over a literal deletes the digit next to it.',
      'Pasting works with or without literals ("55 1234 5678" or "(55) 1234-5678"). During text composition (IME) it does not reformat until you finish.',
      'Ctrl+Z is the browser’s: after a reformat it may only undo up to the last change.',
      'State the expected format in text (`aria-describedby` to a hint), not only with the mask: the placeholder is decorative.',
      'With an error, the field has `aria-invalid="true"`; the name and the `id` go to the inner field.',
    ],
  },
  api: {
    inputs: [
      {
        description:
          '`0` is a digit; everything else, literals: `(00) 0000 0000`, `00/00/0000`… Required.',
      },
      {
        description:
          'Only the digits. Supports `[(value)]`, `[formField]`, `formControlName` and `[(ngModel)]`.',
      },
      {
        description:
          'Placeholder for what is missing (`DD/MM/AAAA`), under the typed text. Decorative: state the format in text.',
      },
      { description: 'Mobile keyboard.' },
      { description: 'The field’s: `tel-national`, `cc-number`, `bday`…' },
      { description: 'Text for an empty field.' },
      {
        default: "'md' (or the container’s, with mimiSize)",
        description: 'Control size, on the same scale as the other fields.',
      },
      { description: 'Applied to the inner field (with `id`, a `<label for>` works).' },
      { description: 'Disabled or read-only.' },
      { description: 'Classes for the box, merged with `cn()`: yours win.' },
    ],
    outputs: [{ description: 'On leaving the field; the form marks it as touched.' }],
    parts: [
      { description: 'A fixed prefix inside the box, like "+52".' },
      { description: 'Content at the box’s start, like an icon.' },
      { description: 'Something at the end of the box: a card brand, a valid icon.' },
      { description: 'The field and its three parts, imported together.' },
      {
        selector: '(functions)',
        description: 'They apply the mask to digits, remove it from text and count its digits.',
      },
    ],
  },
};
