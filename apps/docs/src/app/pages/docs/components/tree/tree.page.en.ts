import type { Translation } from '../../../../i18n/translate';
import type { TREE_PAGE } from './tree.page';

/** La página de Tree en inglés (1.0-22): solo los textos, con la forma de `tree.page.ts`. */
export const TREE_PAGE_EN: Translation<typeof TREE_PAGE> = {
  lead: 'Tree for hierarchies that expand and collapse, like files, categories or permissions: select one node or check several with checkboxes.',
  purpose: 'Browses and picks items with levels, opening only the branches that matter',
  whenToUse: [
    'Files and folders, categories or an org chart',
    'Permissions with checkboxes, where the parent reflects its children',
  ],
  whenNotToUse: [
    { when: 'A single level of sections' },
    { when: 'The main menu of the application' },
    { when: 'A flat list of options' },
  ],
  keywords: ['tree', 'hierarchy', 'folders', 'categories', 'permissions', 'levels'],
  demo: {
    sentence:
      'Click a folder to open it and a file to select it, or move through it with the arrows.',
  },
  usage: {
    note: 'Each `id` is unique in the tree and is what `value` holds (with `multiple`, the list of checked ones).',
    more: {
      summary: 'The fields of each node (`MimiTreeNode`) and lazy loading',
      items: [
        '`id`: unique in the whole tree; it is what `value` holds.',
        '`label`: the node text (also used for type-ahead search).',
        '`children`: the children already known.',
        '`meta`: a value on the right (size, count), in monospace.',
        '`disabled`: it takes focus and opens, but cannot be selected or checked.',
        '`data`: whatever you want to carry with the node; your template receives it.',
        '`hasChildren`: it has children that are requested the first time it opens, with `loadChildren`.',
        '`loadChildren` receives the node and returns a promise with its children, for example `firstValueFrom(this.http.get(…))`.',
        'While they arrive, the node shows "Loading…"; if loading fails, it shows the error and retries when opened again.',
        'With more than 150 open rows it only renders the visible ones, so thousands work well. The browser search (Ctrl+F) does not find the rest.',
      ],
    },
  },
  examples: {
    sizes: [
      {
        title: 'Sizes',
        sentence: '`sm`, `md` and `lg` change each row’s height (34, 40 and 46 px) and its text.',
      },
    ],
    states: [
      {
        title: 'Disabled',
        sentence:
          'A `disabled` node takes focus and opens, but cannot be selected; a `disabled` tree takes no focus and does not change.',
      },
    ],
    advanced: [
      {
        title: 'Files, with icons and lazy loading',
        sentence:
          'Each node renders with `<ng-template mimiTreeNode let-node>`. Open "assets": its children arrive after a moment.',
      },
      {
        title: 'Multiple selection with partial state',
        sentence:
          'With `multiple`, checking a parent checks everything below; if children are missing, its checkbox goes partial. The refund option is disabled.',
      },
    ],
  },
  accessibility: {
    points: [
      'A single Tab stop: ↓ and ↑ move through the visible nodes; Home and End go to the ends.',
      '→ opens a node (or enters its first child if it is already open); ← closes it (or goes up to the parent). In right-to-left they are reversed.',
      'Enter and Space select a leaf or open a node with children. With `multiple`, Space and click check; Enter opens.',
      '`*` opens the siblings; a letter goes to the next node starting with it.',
      'Each node states its level and position; the partial state reads as "partially checked" (`aria-checked="mixed"`).',
      'While the children load, the node is busy (`aria-busy`) and "Loading…" is announced.',
    ],
    more: [
      'The checkbox is only visual: there are no focusable controls inside a node.',
      'Name the tree with `aria-label` or `aria-labelledby`.',
    ],
  },
  api: {
    inputs: [
      { description: 'The top-level nodes (their fields, in "Usage").' },
      {
        description:
          'The selected id or, with `multiple`, the checked ids. A parent is checked when all its children are.',
      },
      {
        description: 'Checkboxes with partial state: checking a parent checks everything below.',
      },
      { description: 'The ids of the open nodes, with `[(expanded)]`.' },
      {
        description:
          'Requests the children of a node with `hasChildren` the first time it opens (steps in "Usage").',
      },
      {
        description:
          'Takes no focus, and cannot be selected or opened. Forms set it automatically.',
      },
      { description: 'Can be browsed and opened, but not selected.' },
      { description: 'The form sets them. The error shows when invalid and touched or changed.' },
      {
        default: "'md' (or the one from `mimiSize`)",
        description: 'The height of the rows and the text, following the theme scale.',
      },
      { description: 'Name of the tree.' },
      { description: 'Classes for the container, merged with `cn()`.' },
    ],
    outputs: [
      { description: 'The selected node or the checked ones changed.' },
      { description: 'A node was opened or closed.' },
      { description: 'Focus left the tree: marks the control as touched.' },
    ],
    parts: [
      {
        description:
          'Content of each node, with `let-node`, `let-level`, `let-expanded` and `let-selected`. Replaces the label and `meta`.',
      },
    ],
    dataAttributes: [
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      'data-state (on the node)',
      'data-selected (on the node)',
    ],
  },
};
