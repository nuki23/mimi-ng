import type { Translation } from '../../../../i18n/translate';
import type { COMMAND_PAGE } from './command.page';

/** La página de Command en inglés (1.0-22): solo los textos, con la forma de `command.page.ts`. */
export const COMMAND_PAGE_EN: Translation<typeof COMMAND_PAGE> = {
  lead: 'A command palette that opens with ⌘K or Ctrl+K, filters as you type and runs your choice with Enter; it also fits inside the page.',
  purpose: 'Finds and runs any action or page of the app from the keyboard',
  whenToUse: [
    'A global search with Ctrl+K or ⌘K',
    'Many actions spread across the app, for people who use it daily',
  ],
  whenNotToUse: [
    { when: 'Choosing the value of a form field' },
    { when: 'A few actions on a specific item' },
  ],
  keywords: ['command palette', 'ctrl k', 'global search', 'shortcuts', 'launcher'],
  demo: {
    sentence:
      '`mimi-command` is the palette alone, on the page. Escape clears the query; `keywords` match too ("ocultar"); `mimiCommandEmpty` shows without results.',
  },
  usage: {
    note: '⌘K (Mac) or Ctrl+K open and close the palette across the page. `mimi-command` is the same palette, without a dialog.',
    more: {
      summary: 'Each command: MimiCommandItem',
      items: [
        '`id` and `label` are required; `label` is what gets searched and highlighted.',
        '`keywords`: other words that find the command; they are not shown.',
        "`shortcut`: the shortcut on the right (`['⌘', 'N']`). It is only displayed: register it yourself if you want it.",
        '`tone`: the icon color (`info`, `success`, `warning` or `danger`, which also turns the text red).',
        '`disabled`: visible but it cannot run. `data`: your data, for `(run)`.',
        "`current`: the page or step you are on (`'page'`, `'step'`, `'location'` or `true`): it gets `aria-current` and a mark on the right.",
        'A group is `{ label, items }`; `[items]` takes single commands and groups.',
      ],
    },
  },
  examples: {
    sizes: [
      {
        title: 'Sizes',
        sentence:
          '`sm`, `md` and `lg` change the search box and command heights, and the text. Same in the dialog.',
      },
    ],
    advanced: [
      {
        title: 'Dialog with shortcut, icons and tones',
        sentence:
          '`mimi-command-dialog` listens for ⌘K or Ctrl+K across the page. The icon goes in `<ng-template mimiCommandIcon let-item>`, with the `tone` color.',
      },
      {
        title: 'On the phone',
        sentence:
          'Below 640 px the dialog fills the screen, search box on top and, on touch, an X to close it; `presentation="fullscreen"` requests it here.',
      },
    ],
  },
  accessibility: {
    points: [
      'The search box is an always-open combobox with its list: focus stays in the field and the active command is set with `aria-activedescendant`.',
      '↑ and ↓ move the active one (wrapping around), Home and End go to the ends, Enter runs it. Disabled commands are skipped.',
      'Each group has its name; the number of results is announced as you type.',
      'The dialog traps focus, moves it to the search box on open and returns it on close. Escape closes it; in the standalone palette, it clears the query.',
    ],
  },
  api: {
    inputs: [
      { description: 'The commands, single or in groups (`{ label, items }`).' },
      { description: 'Only `mimi-command-dialog`. Open or closed; supports `[(open)]`.' },
      {
        description:
          'Only `mimi-command-dialog`. `auto`: full screen below 640 px and centered above.',
      },
      {
        description:
          'Only `mimi-command-dialog`. Letter that, with ⌘ (Mac) or Ctrl, toggles the palette. Empty: no shortcut.',
      },
      { description: 'Only `mimi-command`. Typed text; supports `[(query)]`.' },
      { description: 'Empty search box text.' },
      { description: 'Name of the dialog and the list.' },
      {
        default: "the container’s, or 'md'",
        description: 'Size of the search box and commands.',
      },
      {
        description:
          'Merged with `cn()`: on `mimi-command`, the palette; on the dialog, the panel.',
      },
    ],
    outputs: [
      {
        description:
          'A command ran (Enter or click; disabled ones do not). The dialog closes first.',
      },
      {
        description:
          'Only `mimi-command`. Escape with an empty search box: to close the sheet or panel containing it.',
      },
    ],
    parts: [
      { description: 'The palette alone (search box, list and footer), to place inside the page.' },
      { description: 'The palette in a dialog, with the ⌘K or Ctrl+K shortcut.' },
      {
        description: 'Each command’s icon (`let-item`), with the `tone` color.',
      },
      { description: 'What goes below the no-results message (for example, a button).' },
    ],
  },
};
