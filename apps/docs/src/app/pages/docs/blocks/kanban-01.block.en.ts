import type { Translation } from '../../../i18n/translate';
import type { KANBAN_01_BLOCK } from './kanban-01.block';

/** El Block kanban-01 en inglés (1.0-22): solo los textos, con la forma de `kanban-01.block.ts`. */
export const KANBAN_01_BLOCK_EN: Translation<typeof KANBAN_01_BLOCK> = {
  description:
    'A board with three columns ("To do", "In progress", "Done"): cards, with their tag and assignee, move between columns with the pointer, touch or the keyboard.',
  purpose: 'Gives a board where tasks move between columns according to their status',
  whenToUse: [
    'A team’s tasks, a sales pipeline or requests by status',
    'Columns with a work-in-progress limit',
  ],
  whenNotToUse: [
    { when: 'Reordering a single list' },
    { when: 'Many records to search, filter and compare' },
  ],
  keywords: ['board', 'kanban', 'tasks', 'columns', 'drag cards', 'pipeline'],
  usage: {
    note: 'It is your page: paste the line into your routes and give it your board with `[(columns)]` (without it, the example’s). The Block saves nothing: moving a card changes `columns` and `(moved)` tells you what moved and where, for your server. A column with `limit` accepts no more cards. On mobile, the columns scroll horizontally.',
  },
  accessibility: [
    'A single `h1`; each column, an `h2`, and its list is named with the title and the number of cards.',
    'With the keyboard: Space or Enter on the handle grabs the card, ↑ ↓ move it, ← → move it to another column and Escape puts it back; each step is announced.',
    '"Add card" is described by its column’s title. The assignee is an Avatar with their name (not just the initials).',
    'While loading, the board is inert, has `aria-busy` and is announced.',
  ],
  states: [{ label: 'An empty column' }, { label: 'Loading' }],
  inputs: [
    { default: 'the example’s', description: 'id, title, cards and limit. Supports [(columns)].' },
    { description: 'The title (h1).' },
    { default: 'the example’s', description: 'Below the title.' },
    { description: 'While the data loads: everything inert.' },
    { description: 'Merged with cn().' },
  ],
  outputs: [
    { description: 'A card moved to another column (from.list and to.list are the ids).' },
    { description: 'A card changed place within its column.' },
    { description: '"Add card": the column id.' },
  ],
};
