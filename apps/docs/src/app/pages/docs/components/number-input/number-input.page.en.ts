import type { Translation } from '../../../../i18n/translate';
import type { NUMBER_INPUT_PAGE } from './number-input.page';

/** La página de Number Input en inglés (1.0-22): solo los textos, con la forma de `number-input.page.ts`. */
export const NUMBER_INPUT_PAGE_EN: Translation<typeof NUMBER_INPUT_PAGE> = {
  lead: 'Numeric field with − and + buttons, limits and the locale’s format: currency, decimals or units.',
  purpose: 'Asks for an exact quantity, with limits and the format of the language',
  whenToUse: [
    'Units in a cart, a price or a percentage',
    'Values adjusted little by little with − and +',
  ],
  whenNotToUse: [
    { when: 'An approximate value within a range' },
    { when: 'Numbers that are not quantities, such as a phone' },
    { when: 'Rating with stars' },
  ],
  keywords: ['number', 'quantity', 'currency', 'price', 'counter', 'percentage', 'decimals'],
  demo: {
    sentence:
      'Quantity, weight and price: with focus you see the raw number; on leaving, it rounds to the step and is formatted.',
  },
  usage: {
    note: 'The format uses the browser’s `Intl.NumberFormat`, with no dependencies. Typed text is read with the locale’s separators: "1.250,5" in `es-ES`.',
  },
  examples: {
    sizes: [
      {
        title: 'Sizes',
        sentence:
          '`size` changes the text and the box height: 34, 44 or 50 px, aligned with Input and Button.',
      },
    ],
    states: [
      {
        title: 'States',
        sentence: 'Disabled, read-only and empty: with no number, the value is `null`.',
      },
    ],
    custom: [
      {
        title: 'Customize with class',
        sentence:
          'Your classes are merged with the box’s using `cn()`: here, narrower, taller and rounder.',
      },
    ],
  },
  accessibility: {
    points: [
      'The field has `role="spinbutton"` with `aria-valuenow`, the limits and `aria-valuetext` with the formatted number: the screen reader says "$1,250.00", not "1250".',
      '↑ and ↓ add or subtract one step; Page Up and Page Down, ten; Home and End go to the limits; Enter confirms what you typed.',
      '− and + are for the pointer (they are not Tab stops): holding them down repeats. The mouse wheel does not change the value.',
      'At the limits, − and + have `aria-disabled`: so focus is never lost.',
      'Name it with `aria-label`, `aria-labelledby` or a `<label for>` with `id`; the name also names the buttons: "Decrease Quantity".',
      'With an error, the field has `aria-invalid="true"`; inside `mimi-form-field`, the message goes in its `aria-describedby`.',
    ],
  },
  api: {
    inputs: [
      {
        description:
          'The number; empty is `null`. Supports `[(value)]`, `[formField]`, `formControlName` and `[(ngModel)]`.',
      },
      {
        description:
          'Limits: they clamp the value when edited. With `[formField]` they go in the schema (`min()`, `max()`); here, NG8022.',
      },
      {
        description: 'Step for ↑/↓ and for − and +; on leaving the field, the value rounds to it.',
      },
      { description: 'Format without focus: currency, decimals, unit, percent…' },
      { description: 'Locale for formatting and reading (thousands and decimal separators).' },
      { description: 'Text for an empty field.' },
      {
        default: "'md' (or the container’s, with mimiSize)",
        description: 'Control size, on the same scale as the other fields.',
      },
      { description: 'Field name; also names the buttons: "Decrease Quantity".' },
      { description: 'The field’s `id`, for a `<label for>`.' },
      { description: 'Disabled or read-only.' },
      { description: 'Classes for the box, merged with `cn()`: yours win.' },
    ],
    outputs: [{ description: 'When focus leaves the box; the form marks it as touched.' }],
  },
};
