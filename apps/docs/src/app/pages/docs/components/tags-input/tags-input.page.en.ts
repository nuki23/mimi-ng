import type { Translation } from '../../../../i18n/translate';
import type { TAGS_INPUT_PAGE } from './tags-input.page';

/** La página de Tags Input en inglés (1.0-22): solo los textos, con la forma de `tags-input.page.ts`. */
export const TAGS_INPUT_PAGE_EN: Translation<typeof TAGS_INPUT_PAGE> = {
  lead: 'Field for multiple tags: type them, see them as chips and remove them with the keyboard or pointer.',
  purpose: 'Collects several free texts in a single field, each one as a tag',
  whenToUse: ['Keywords, skills or topics', 'Several emails for an invitation, each one validated'],
  whenNotToUse: [
    { when: 'Values that come from a list' },
    { when: 'Showing labels that nobody edits' },
    { when: 'A single text' },
  ],
  keywords: ['labels', 'chips', 'keywords', 'several emails', 'invite', 'tags'],
  demo: {
    sentence:
      'With a limit of 5: try a duplicate tag or reach the maximum. The normalization (lowercase, no #) is the example’s own.',
  },
  usage: {
    note: 'The tags are the multiple [Combobox](/docs/components/combobox) chips. Typed text not yet added is not part of the value.',
  },
  examples: {
    sizes: [
      {
        title: 'Sizes',
        sentence:
          '`sm`, `md` and `lg` change the minimum height of the box (32, 40 and 48 px); the text stays at 14 px.',
      },
    ],
    states: [
      {
        title: 'States',
        sentence: 'Disabled and read-only: the chips have no remove button.',
      },
    ],
    advanced: [
      {
        title: 'Validating each tag',
        sentence:
          'With `validate`, a tag that fails is not added and its message appears below. Try "ana".',
      },
      {
        title: 'Custom separators',
        sentence:
          'With `separators`, comma, semicolon and space add a tag. Pasting "ana, luis, sol" adds all three.',
      },
    ],
    custom: [
      {
        title: 'Customize with class',
        sentence:
          'Your classes go to the box and are merged with `cn()`: if they clash, yours win.',
      },
    ],
  },
  accessibility: {
    points: [
      'Enter or a separator adds; Backspace on an empty field removes the last one.',
      'Tab goes through the field and the remove buttons, which are named after the tag: "Remove angular".',
      'When you add or remove, the screen reader announces it ("angular added").',
      'The message below (help, error or limit) is a `role="status"` and, with the counter, describes the field.',
      'When you remove with the button, focus returns to the field.',
      'Name it with `aria-label`, `aria-labelledby` or a `<label for>` with `id`; with an error, it has `aria-invalid="true"`.',
    ],
  },
  api: {
    inputs: [
      {
        description:
          'The tags. Supports `[(value)]`, `[formField]`, `formControlName` and `[(ngModel)]`.',
      },
      {
        description:
          'Maximum number of tags, with a counter. When reached, the field becomes read-only.',
      },
      { description: 'Characters that add the tag when typed (besides Enter).' },
      {
        default: 'trims spaces',
        description: 'Normalizes before adding (for example, lowercase).',
      },
      { description: 'Validates a tag: its message shows below and it isn’t added.' },
      { description: 'Allows repeated tags.' },
      {
        default: 'the help text',
        description: 'Text below the field when there’s no error or limit.',
      },
      {
        default: "'md' (or the container’s, with mimiSize)",
        description: 'Control size, on the same scale as the other fields.',
      },
      { description: 'Same as the text field’s.' },
      { description: 'Classes for the box, merged with `cn()`: yours win.' },
    ],
    outputs: [{ description: 'When focus leaves the control; the form marks it as touched.' }],
  },
  texts: [{}, { note: '"Remove …" and the announcements' }],
};
