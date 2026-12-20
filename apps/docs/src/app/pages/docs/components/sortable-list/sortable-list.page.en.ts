import type { Translation } from '../../../../i18n/translate';
import type { SORTABLE_LIST_PAGE } from './sortable-list.page';

/** La página de Sortable List en inglés (1.0-22): solo los textos, con la forma de `sortable-list.page.ts`. */
export const SORTABLE_LIST_PAGE_EN: Translation<typeof SORTABLE_LIST_PAGE> = {
  lead: 'List you reorder by dragging its handle, with a finger or the keyboard, that announces where each item ended up.',
  purpose: 'Lets people put items in the order they want, or move them between lists',
  whenToUse: [
    'Priorities, the order of a menu or of a playlist',
    'Items that move from one list to another',
  ],
  whenNotToUse: [
    { when: 'Sorting records by a column' },
    { when: 'A board with columns, already built' },
    { when: 'Items with levels' },
  ],
  keywords: ['drag', 'reorder', 'drag and drop', 'priority', 'order', 'move'],
  demo: {
    sentence:
      'Drag from ⋮⋮, or focus the handle and use Space and ↑ ↓: the new order is written to `[(items)]`.',
  },
  usage: {
    note: 'With objects, set `itemLabel`: it names the handle and announcements. Without a template, each item renders as text.',
  },
  examples: {
    sizes: [
      {
        title: 'Sizes',
        sentence:
          '`size` changes each item’s height and the gap between them. The three lists share the same `[(items)]`.',
      },
    ],
    states: [
      {
        title: 'Disabled',
        sentence: 'With `disabled`, the handles are disabled: no item can be grabbed or dragged.',
      },
    ],
    advanced: [
      {
        title: 'Priorities, with your own content',
        sentence:
          'Everything next to the handle is yours, in `<ng-template mimiSortableItem let-item let-index="index">`. `(reordered)` says what moved.',
      },
      {
        title: 'Board: connected lists',
        sentence:
          'Inside `<mimi-sortable-group>`, cards move from one column to another; with the keyboard, ← → while you hold one. The in-progress column accepts three.',
      },
    ],
  },
  accessibility: {
    points: [
      'Each handle is a button: "Reorder …" with the `itemLabel` name, and the instructions in its description.',
      'Space or Enter grabs the item; ↑ and ↓ move it, Home and End take it to one end. Focus follows the handle.',
      'Space or Enter drops it and Escape returns it to its place; if focus leaves the handle, it drops where it is.',
      'Each step is announced ("Design Tabs: position 3 of 5") in the line below the list, which is also visible.',
      'Without dragging: tap the handle to grab, then another handle (or the empty area of a list) to put it there.',
      'Name the list with `aria-label` or `aria-labelledby`: in a group, it is the name announced on a move ("… moved to In progress, position 2 of 4").',
    ],
    more: [
      'In a group, ← and → move the grabbed item to the next column (reversed in RTL) and Escape returns it to its place, in its own list.',
    ],
  },
  api: {
    inputs: [
      { description: 'The items, in order, with `[(items)]`: reordering writes a new array.' },
      {
        description: 'The name of each item on its handle ("Reorder …") and in the announcements.',
      },
      {
        default: 'the item',
        description:
          'Stable key for each item, such as its id, for the animation. Without it, duplicates are identified by position.',
      },
      { description: 'Cannot be reordered.' },
      {
        default: "'md' (or the one from `mimiSize`)",
        description: 'The height of each item and the gap, following the theme scale.',
      },
      { description: 'In a group, the list name in `moved` (`from.list`, `to.list`).' },
      {
        description:
          'Whether it accepts an item from another list, by pointer, finger or keyboard.',
      },
      {
        description: 'Items in a column or a row; in a row, ← → reorder and ↑ ↓ switch lists.',
      },
      { description: 'List name.' },
      { description: 'Host classes, merged with `cn()`.' },
    ],
    outputs: [
      {
        description:
          'The new order; with the keyboard, on each step (Escape restores the previous).',
      },
      {
        description:
          '`{ item, previousIndex, currentIndex }` when an item is dropped elsewhere, by pointer, finger or keyboard.',
      },
      {
        description:
          '`{ item, from, to }` (each with `list` and `index`) when arriving from another list; also on the group.',
      },
    ],
    parts: [
      {
        description:
          'Content of each item, next to the handle: `let-item`, `let-index="index"` and `let-grabbed="grabbed"`.',
      },
      {
        description:
          'Connects the lists inside: emits `moved`. The column layout is yours, with `class`.',
      },
      {
        description:
          'What goes before and after the items, inside the drop zone: the whole list accepts the item.',
      },
    ],
    dataAttributes: [
      undefined,
      undefined,
      undefined,
      'data-grabbed (on the item)',
      'data-index (on the item)',
    ],
  },
};
