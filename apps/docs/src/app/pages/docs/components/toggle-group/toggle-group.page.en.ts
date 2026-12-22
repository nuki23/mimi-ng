import type { Translation } from '../../../../i18n/translate';
import type { TOGGLE_GROUP_PAGE } from './toggle-group.page';

/** La página de Toggle Group en inglés (1.0-22): solo los textos, con la forma de `toggle-group.page.ts`. */
export const TOGGLE_GROUP_PAGE_EN: Translation<typeof TOGGLE_GROUP_PAGE> = {
  lead: 'Segmented control to pick one option, like a radio, or several, like toggle buttons.',
  purpose: 'Switches between a few short options with one tap, and shows which one is active',
  whenToUse: [
    'List or grid, monthly or yearly, day, week or month',
    'Several active options at once, such as bold and italic',
  ],
  whenNotToUse: [
    { when: 'Options with long texts or a description' },
    { when: 'More than five options' },
    { when: 'Buttons that do something and keep no choice' },
    { when: 'Sections with their own content' },
  ],
  keywords: ['segmented buttons', 'segmented control', 'switch view', 'toggle', 'buttons'],
  demo: {
    sentence:
      'A period with `[(value)]`: one option at a time. The arrows move focus and select; the background slides to the selected one.',
  },
  usage: {
    note: 'The buttons are yours: give them `mimiToggleGroupItem` with their value. Icon-only ones need `aria-label`.',
  },
  examples: {
    sizes: [
      {
        title: 'Sizes',
        sentence: '`sm`, `md` and `lg` change each button’s height (28, 32 and 40 px) and padding.',
      },
    ],
    variants: [
      {
        title: 'Solid',
        sentence:
          '`variant="solid"` paints selected ones in `primary`. Here, with text and icon and multiple selection.',
      },
    ],
    states: [
      {
        title: 'States',
        sentence:
          'Disabled and read-only. Read-only shows the selection and the arrows move focus, but the value does not change.',
      },
    ],
    advanced: [
      {
        title: 'Icons only',
        sentence: 'Each button is 44 px wide and its `aria-label` is its name.',
      },
      {
        title: 'Multiple selection',
        sentence: 'With `multiple`, each button toggles on its own and the value is `T[]`.',
      },
    ],
    custom: [
      {
        title: 'Customize with class',
        sentence: '`class` goes to the group and to each button, and wins over Mimi’s classes.',
      },
    ],
  },
  accessibility: {
    points: [
      'Single: `role="radiogroup"` with `role="radio"` buttons. A single Tab stop (the selected one, or the first).',
      'In single mode, → and ↓ select the next one and ← and ↑ the previous one, wrapping around. Space selects the focused one.',
      'Multiple: `role="group"` with `aria-pressed` buttons; each is a Tab stop and toggles with Enter or Space.',
      'With an error it has `aria-invalid`; in single mode, `aria-required` and `aria-readonly` when they apply.',
      'In development it warns if the group name is missing, if a button without text has no `aria-label` or if the value does not match the mode.',
      'With reduced motion, the indicator jumps without animating and there is no scaling on press.',
    ],
    more: [
      'In right-to-left (`dir="rtl"` on `<html>` or the `Dir` directive), ← moves forward and the indicator moves the other way.',
    ],
  },
  api: {
    inputs: [
      { description: 'Group name (required: in development it warns if missing).' },
      {
        type: 'T | null (T[] with multiple)',
        description:
          'The selection or, with `multiple`, the selections. Supports `[(value)]` and forms. A value with no button is kept.',
      },
      {
        description:
          'Several selected at once (`aria-pressed`). Without it, only one: pressing the selected one again does not clear it.',
      },
      { description: '`solid`: the selected one in `primary`.' },
      {
        default: "'md' (or the container’s, with mimiSize)",
        description: 'Size, following the theme scale.',
      },
      { description: 'Disables the whole group (also from the form).' },
      {
        description:
          'Read-only: the selection shows and the arrows move focus, but it does not change.',
      },
      {
        description:
          'Set by the form. If invalid and touched or changed, the group gets `aria-invalid`.',
      },
      { description: 'Classes for the group, merged with `cn()`: your classes win.' },
      {
        name: 'mimiToggleGroupItem (on the button)',
        description: 'The button’s value (unique in the group). Goes on a `<button>`.',
      },
      {
        name: 'class (on the button)',
        description: 'Classes for the button, merged with `cn()`.',
      },
    ],
    outputs: [
      { description: 'The selection changed.' },
      {
        description: 'When focus leaves the whole group. The form uses it to mark it as touched.',
      },
    ],
    parts: [
      {
        description:
          'A button of the group, with its value. The content and the `aria-label` are yours.',
      },
    ],
  },
};
