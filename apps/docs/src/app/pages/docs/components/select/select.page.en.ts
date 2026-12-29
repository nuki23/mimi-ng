import type { Translation } from '../../../../i18n/translate';
import type { SELECT_PAGE } from './select.page';

/** La página de Select en inglés (1.0-22): solo los textos, con la forma de `select.page.ts`. */
export const SELECT_PAGE_EN: Translation<typeof SELECT_PAGE> = {
  lead: 'Dropdown list for picking one option, with search, groups, a clear button and a loading state.',
  purpose: 'Picks an option from a list that opens, taking no more space than a field',
  whenToUse: [
    'A value from a known list: country, category or status',
    'Forms and filters where not all the options fit',
  ],
  whenNotToUse: [
    { when: 'One option among a few, always in view' },
    { when: 'Several options at once, or creating one that is not in the list' },
    { when: 'Running an action' },
  ],
  keywords: ['drop-down list', 'choose', 'options', 'dropdown', 'country', 'category'],
  demo: {
    sentence:
      'Groups with `<mimi-optgroup>`, search and a clear button. Type "mex": the filter ignores accents and case.',
  },
  usage: {
    note: 'Each option’s text is what you see and `value`, what you receive. To type and filter, [Combobox](/docs/components/combobox).',
  },
  examples: {
    sizes: [
      {
        title: 'Sizes',
        sentence: '`sm`, `md` and `lg`, with the same height as Input and Button of each size.',
      },
    ],
    states: [
      {
        title: 'States',
        sentence: 'With a clear button, disabled, read-only, loading and with an error.',
      },
    ],
    advanced: [
      {
        title: 'Server-side search',
        sentence:
          'With `searchMode="server"` your server filters: listen to `(searchChange)`, show `loading` meanwhile and compare objects with `compareWith="id"`.',
      },
      {
        title: 'Custom option content',
        sentence:
          'A `mimiSelectOption` template changes each option, in the list and the trigger; `mimi-select-highlight` highlights the search.',
      },
      {
        title: 'On the phone',
        sentence:
          'Below 640 px it opens in a bottom sheet with the list; `presentation="sheet"` requests it here and `"popover"` avoids it.',
      },
      {
        title: 'Many options',
        sentence:
          'The list scrolls inside and opens at the chosen option; in the sheet, the title and search stay fixed at the top.',
      },
    ],
    custom: [
      {
        title: 'Customize with class',
        sentence:
          '`class` goes to the trigger and `panelClass`, to the panel. The panel takes the trigger’s width unless you set another.',
      },
    ],
    alternatives: [
      {
        title: 'Alternative: [options] for code-generated lists',
        sentence:
          'If your code already builds the list, pass it with `[options]`: each option is `{ label, value }` and each group, `{ label, options }`.',
      },
    ],
  },
  accessibility: {
    points: [
      'Name it with a `<label for>` (which also opens it), `aria-label` or `aria-labelledby`.',
      'On the trigger, Enter, Space, ↓ or ↑ open the panel at the chosen option.',
      'In the list, ↑ and ↓ move through the enabled options, Home and End go to the ends, Page Up and Page Down move by ten, and a letter jumps to the option starting with it.',
      'Enter picks and Escape closes without changing anything; focus returns to the trigger. Tab closes without picking.',
      'With `clearable`, Delete or Backspace on the trigger clears the value.',
      'With search, focus stays in the field and the active option is announced with `aria-activedescendant`.',
    ],
    more: [
      'Alt+↓ also opens the panel, and Alt+↑ picks the active option and closes.',
      'The arrows wrap to the start at the end. Disabled options are skipped; `hint` explains why.',
      'The clear X shows on hover, with focus inside or with the panel open; on touch screens, whenever there is a value.',
      'The panel opens as a native popover (in the top layer), next to the trigger in the DOM. With reduced motion, no animation.',
    ],
  },
  api: {
    inputs: [
      { description: 'How it opens. `auto`: bottom sheet below 640 px and panel from there up.' },
      { description: 'Title of the sheet. Without it, the field’s name.' },
      { description: 'Value of the chosen option. With `[(value)]` or a form.' },
      {
        description:
          'Alternative to `<mimi-option>` for lists built in code. If set, it wins over the `<mimi-option>`.',
      },
      { description: 'Text shown without a value.' },
      {
        default: "'md' (or the container’s, with mimiSize)",
        description: 'Size: the same height as Input and Button.',
      },
      { description: 'Shows the search inside the panel.' },
      {
        description: 'Search placeholder and accessible name. Without it, the `search` text.',
      },
      {
        description:
          'Custom filter. By default, the label contains the search, ignoring accents and case.',
      },
      {
        description:
          'Where filtering happens. With `server`, your app filters on `(searchChange)` and the Select shows what arrives.',
      },
      {
        description: 'Compares values that are objects: a function or a field name (`"id"`).',
      },
      { description: 'Shows the clear button when there is a value.' },
      {
        description:
          'Spinner in the trigger and a loading state in the panel, instead of the list.',
      },
      { description: 'Cannot be opened. A form sets it.' },
      { description: 'The value is visible and focusable, but does not change or open the panel.' },
      {
        description:
          'The form passes them. The error shows if it is invalid and was touched or modified.',
      },
      { default: 'automatic', description: 'The trigger’s `id`, for an external `<label for>`.' },
      { description: 'Accessible name, if there is no visible label.' },
      { description: 'Classes for the trigger, merged with `cn()`: yours win.' },
      { description: 'Panel classes.' },
      { description: 'Preferred panel side. If it doesn’t fit, it flips.' },
      { description: 'Panel alignment with the trigger.' },
      {
        description:
          'The panel is at least the trigger’s width. With `false`, whatever its content needs.',
      },
    ],
    outputs: [
      { description: 'The value changed.' },
      {
        description: 'Search text, for server-side search. Emitted empty on close.',
      },
      { description: 'Focus left the Select (trigger and panel). The form uses it.' },
    ],
    parts: [
      {
        description: 'An option: its text is the label; `value`, `hint` and `disabled` are inputs.',
      },
      { description: 'Groups options under its `label`.' },
      {
        description: 'Custom content for each option, in the list and the trigger (`trigger`).',
      },
      { description: 'Highlights the search (`query`) in `text`.' },
    ],
  },
};
