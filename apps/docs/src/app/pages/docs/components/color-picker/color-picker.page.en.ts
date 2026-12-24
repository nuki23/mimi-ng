import type { Translation } from '../../../../i18n/translate';
import type { COLOR_PICKER_PAGE } from './color-picker.page';

/** La página del Color Picker en inglés (1.0-22): solo los textos, con la forma de `color-picker.page.ts`. */
export const COLOR_PICKER_PAGE_EN: Translation<typeof COLOR_PICKER_PAGE> = {
  lead: 'A color picker with a saturation and brightness area, hue, typed HEX or OKLCH value and palette, standalone or in a panel.',
  purpose: 'Picks any color, by eye or by typing its value, and stores it as hexadecimal',
  whenToUse: [
    'The color of a brand, a tag or a calendar',
    'A suggested palette that also accepts other colors',
  ],
  whenNotToUse: [
    { when: 'A few fixed colors, with no other choice' },
    { when: 'A named theme from a list' },
  ],
  keywords: ['color', 'palette', 'hexadecimal', 'oklch', 'colour picker', 'brand'],
  demo: {
    sentence:
      '`<mimi-color-input>` opens the picker in a panel. With `[swatches]`, the palette; with `format="oklch"`, the field starts in OKLCH.',
  },
  usage: {
    note: 'The value is always 6-digit lowercase hex (`#4f46e5`), even when typed in OKLCH.',
  },
  examples: {
    sizes: [
      {
        title: 'Sizes',
        sentence:
          'With `size` on the trigger: a height of 34, 44 or 50 px, like Input and Button; the panel picker takes the same size.',
      },
    ],
    states: [
      {
        title: 'States',
        sentence:
          'Disabled, read-only (focusable, but does not open the panel) and with an error, as a form leaves it.',
      },
    ],
    advanced: [
      {
        title: 'The standalone panel, with palette and preview',
        sentence:
          '`<mimi-color-picker>` without a trigger, with `[(recent)]` to keep recent colors. The preview and contrast are the example’s.',
      },
      {
        title: 'On the phone',
        sentence:
          'Below 640 px `mimi-color-input` opens its panel in a bottom sheet; `presentation="sheet"` requests it here.',
      },
    ],
  },
  accessibility: {
    points: [
      'Name the trigger with a `<label for>`, `aria-label` or `aria-labelledby`.',
      'The area is a group with two `slider`, saturation and brightness: each with its value and the arrows, in steps of 2 %.',
      'Hue: arrows in steps of 3°, Page Up and Page Down in steps of 30°, Home and End.',
      'The format is a radio group with arrows. The field is confirmed with Enter or on leaving; if it cannot be parsed, it stays invalid.',
      'Palette and recent colors: one Tab stop each and arrows between the swatches, which have `aria-pressed`.',
      'Dragging with the pointer or a finger moves focus to the control.',
    ],
  },
  api: {
    inputs: [
      {
        description: 'Only on `mimi-color-input`: how it opens. `auto`: bottom sheet below 640 px.',
      },
      {
        description:
          'Only on `mimi-color-input`: the sheet title. By default, the `aria-label` or the `<label for>`.',
      },
      {
        description: 'The color, in 6-digit lowercase hex. With `[(value)]` or a form.',
      },
      { description: 'The palette (hex). Without one, it is hidden.' },
      {
        description: 'Recent colors (up to 8, newest first). `[(recent)]` keeps them.',
      },
      { description: 'Shows the recent colors section.' },
      { description: 'The field’s starting format. The value is still hex.' },
      { description: 'Trigger text with no color (only `mimi-color-input`).' },
      { description: 'Disables the trigger and the panel. A form sets it automatically.' },
      {
        description:
          'The color is visible and focusable, but does not change: the panel does not open.',
      },
      {
        description:
          'Set by the form. The error shows if it is invalid and was touched or modified.',
      },
      {
        description: 'The trigger’s: `id` for an external `<label for>`, or the accessible name.',
      },
      {
        default: "'md' (or the container’s, with mimiSize)",
        description: 'On both. On `mimi-color-input`, the trigger height and the panel picker.',
      },
      {
        description: 'Classes for the trigger (or standalone panel) and the trigger’s panel.',
      },
    ],
    outputs: [
      {
        description:
          'The panel closed (or a color was picked in the standalone one): the form marks the field as touched.',
      },
    ],
    parts: [
      {
        description:
          'The standalone picker, without a trigger: the same color inputs, also with a form.',
      },
    ],
  },
};
