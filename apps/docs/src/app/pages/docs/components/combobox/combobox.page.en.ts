import type { Translation } from '../../../../i18n/translate';
import type { COMBOBOX_PAGE } from './combobox.page';

/** La página de Combobox en inglés (1.0-22): solo los textos, con la forma de `combobox.page.ts`. */
export const COMBOBOX_PAGE_EN: Translation<typeof COMBOBOX_PAGE> = {
  lead: 'A text field that filters a list as you type, to pick one or more options, create values or search the server.',
  purpose: 'Finds one or several options in a list by typing part of their name',
  whenToUse: [
    'Long lists where people know what they want: customers, products or cities',
    'Several options at once, shown as chips',
    'Creating an option that is not in the list, or searching on the server',
  ],
  whenNotToUse: [
    { when: 'A short list that can be scanned at a glance' },
    { when: 'Free tags, without a list of options' },
    { when: 'Running an action instead of storing a value' },
  ],
  keywords: ['autocomplete', 'searchable select', 'multi select', 'chips', 'filter list'],
  demo: {
    sentence: 'Type "mede": the filter ignores accents and case. "Lima" is disabled.',
  },
  usage: {
    note: 'The same API as [Select](/docs/components/select). What you type is not the value until you pick an option.',
  },
  examples: {
    sizes: [
      {
        title: 'Sizes',
        sentence:
          '`sm`, `md` and `lg` change the field height (34, 44 and 50 px), aligned with Input and Button.',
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
        title: 'On the phone',
        sentence:
          'Below 640 px it opens full screen with its search box; `presentation="fullscreen"` requests it here. Options and groups go in the template.',
      },
      {
        title: 'Multiple with chips',
        sentence:
          'Enter adds or removes without closing, and Backspace on an empty field removes the last chip. On leaving, the first one and "+N" show.',
      },
      {
        title: 'Create a new value',
        sentence:
          'With `creatable`, if the text is not listed, a create option appears; your app gets `(create)` and adds it.',
      },
      {
        title: 'Server search',
        sentence:
          'With `searchMode="server"` your server filters on `(searchChange)`. Try "sa" (loading) and "Tokio" (no results).',
      },
    ],
    custom: [
      {
        title: 'Custom option, class and panelClass',
        sentence:
          'A `mimiComboboxOption` template changes each option; `class` goes to the field box and `panelClass`, to the panel.',
      },
    ],
    alternatives: [
      {
        title: 'Alternative: [options] for code-generated lists',
        sentence:
          'If your code already builds the list, pass it with `[options]`: options `{ label, value }` and groups `{ label, options }`, as in Select.',
      },
    ],
  },
  accessibility: {
    points: [
      'Typing opens the list and activates the first match; ↓ and ↑ open and move through it, Enter picks and Escape closes.',
      'Focus stays in the field: the active option is announced with `aria-activedescendant`, and the number of results, in a status region.',
      'On leaving, unpicked text is discarded and the picked option’s text returns; with the field empty, the value is cleared.',
      'With `clearable`, Delete or Backspace clear the picked value; while typing, they delete letters.',
      'In multiple mode, the list is `aria-multiselectable` and each chip has its own remove button; the screen reader announces what is added and removed.',
      'Name it with a `<label for>`, `aria-label` or `aria-labelledby`.',
    ],
    more: [
      'Alt+↓ opens and Alt+↑ closes. With the list closed, Escape empties the field.',
      'Page Up and Page Down move by ten options; Home and End move the text cursor.',
      'In multiple mode, Delete on an empty field removes all chips; Escape when closed only clears the typed text; removing a chip returns focus to the field. The hint below describes the field.',
      'The clear X shows on hover, with focus inside or with the panel open; on touch screens, whenever there is a value.',
    ],
  },
  api: {
    inputs: [
      { description: 'How it opens. `auto`: full screen below 640 px and a panel above.' },
      { description: 'Title of the full screen. Without it, the field’s name.' },
      {
        description: 'The picked option or, with `multiple`, options. With `[(value)]` or a form.',
      },
      { description: 'Several options, as chips. Closed and unfocused, the first chip and "+N".' },
      {
        default: 'the hint',
        description: 'Hint below the field in multiple mode; empty, no hint.',
      },
      {
        description:
          'Alternative to `<mimi-option>` for lists built in code, shaped like Select. If given, it wins.',
      },
      {
        default: "'md' (or the container’s, with mimiSize)",
        description: 'Size: the same height as Input and Button.',
      },
      { description: 'Shows the clear button when there is a value.' },
      {
        description:
          'Offers a create option if the text matches no option. Emits `(create)`; your app adds the option.',
      },
      { description: 'Spinner in the field and loading state in the panel.' },
      { description: 'The value is visible and focusable, but you cannot type or open the panel.' },
      {
        default: 'ignoring accents and case',
        description: "Custom filter. Only applies with `searchMode='client'`.",
      },
      {
        description:
          'Where filtering happens. With `server`, your app filters on `(searchChange)` and the Combobox shows what arrives.',
      },
      {
        description: 'Compares object values: a function or a field name (`"id"`).',
      },
      { description: 'Panel side and alignment, like Popover.' },
      { description: 'Those of the text field.' },
      { description: 'Classes for the field box and the panel, merged with `cn()`.' },
    ],
    outputs: [
      { description: 'The value changed.' },
      { description: 'What is typed, to search the server.' },
      { description: 'The create option was picked: the text, trimmed.' },
    ],
    parts: [
      {
        description: 'An option: the text is the label; `value`, `hint` and `disabled` are inputs.',
      },
      { description: 'Groups options under its `label`.' },
      { description: 'An icon at the field’s start.' },
      { description: 'Custom content for each option.' },
      { description: 'Highlights the typed text in an option’s text (from `option-list`).' },
    ],
  },
  texts: [{}, { note: 'multiple: remove labels and announcements' }],
};
