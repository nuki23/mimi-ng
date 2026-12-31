import type { Translation } from '../../../../i18n/translate';
import type { TABLE_PAGE } from './table.page';

/** La página de Table en inglés (1.0-22): solo los textos, con la forma de `table.page.ts`. */
export const TABLE_PAGE_EN: Translation<typeof TABLE_PAGE> = {
  lead: 'Your `<table>` with `@for` and `@if`, styled by Mimi, plus a headless state to sort, search, paginate, select and expand rows.',
  purpose: 'Gives a table you write the Mimi look, with full control of the HTML',
  whenToUse: [
    'A few rows: a summary, an invoice or a comparison',
    'A table with its own structure that needs only part of the logic',
  ],
  whenNotToUse: [
    { when: 'Search, filters and pagination already built' },
    { when: 'A complete management screen' },
  ],
  keywords: ['table', 'rows', 'columns', 'html', 'comparison', 'invoice'],
  demo: {
    sentence:
      'Sort with the headers; each invoice’s status is an `@if` and the total, one more row.',
  },
  usage: {
    note: 'Directives only style it; the state is optional. With a built-in toolbar and filters: Data Table.',
  },
  examples: {
    sizes: [
      {
        title: 'Sizes',
        sentence:
          'With `size` on the table: rows of 34, 42 or 50 px and a header of 32, 38 or 44 px.',
      },
    ],
    advanced: [
      {
        title: 'Expanding rows',
        sentence:
          'A button with `mimiRowToggle` opens the detail row you write with `@if (row.expanded())`; here, one at a time.',
      },
      {
        title: 'Search, select and paginate',
        sentence:
          'The same state provides search, the page checkbox, per-row selection and pagination.',
      },
      {
        title: 'On phones',
        sentence:
          'Below 640 px: `scroll` (default) scrolls the table with the first column fixed; `mobile="stack"` shows each row as a card.',
      },
    ],
  },
  accessibility: {
    points: [
      'It is the native `<table>`: screen readers navigate it as a table. Name it with `<caption mimiCaption>` or `aria-label`.',
      '`mimiTh` has `scope="col"`; in a totals row, `scope="row"`.',
      'With `[sort]`, the header text goes in a button and the column has `aria-sort`.',
      '`mimiRowToggle` sets `aria-expanded` and, with `controls`, `aria-controls` pointing to the detail. The button’s name is up to you.',
      'Selection checkboxes need their own name: "Select Ana".',
      'On phones, with `scroll`, give the container `tabindex="0"`, `role="region"` and a name; with `stack`, it is still a table (explicit roles and visually hidden headers).',
    ],
  },
  api: {
    inputs: [
      {
        name: 'size (on the table)',
        default: "'md' (or the container’s, with mimiSize)",
        description: 'Height of the rows and the header.',
      },
      {
        name: 'mobile (on the table)',
        default: "'scroll' (or the one from provideMimiTable)",
        description:
          "Below 640 px: scrolling, or cards. For all of them, `provideMimiTable({ table: 'stack' })`, from `@/components/ui/table/table-config`.",
      },
      {
        name: 'scope (on mimiTh)',
        description: 'What it heads: its column, its row or a group.',
      },
      {
        name: 'label (on mimiTd)',
        default: 'the th text',
        description: 'The cell label in the `stack` card.',
      },
      {
        name: 'sort (on mimiTh)',
        description: 'From `table.sort(columna)`: the sorting button and `aria-sort`.',
      },
      { name: 'align (on mimiTh and mimiTd)', description: '`end` for numbers.' },
      {
        name: 'selected (on mimiTr)',
        description: 'The selected-row background (`data-selected`).',
      },
      {
        name: 'row / controls (on mimiRowToggle)',
        description: 'The row it opens and the `id` of its detail.',
      },
      { description: 'On every part. Merged with `cn()`: your classes win.' },
    ],
    parts: [
      { description: 'The table: width, text and `size`.' },
      { description: 'The sections (for `class`).' },
      { description: 'A row: hover and selected.' },
      { description: 'Header and cell, with the height, border and padding of the scale.' },
      { description: 'The title.' },
      { description: 'Opens or closes a `mimiTableState` row.' },
    ],
    service: [
      {
        description:
          '`columns`, `rowId`, `pageSize`, `expandMode` and `total` (server). Effect-free signals: no injection context needed.',
      },
      {
        description:
          'The page’s rows: `id`, `data`, `selected()`, `expanded()`, `toggle()` and `toggleSelected()`.',
      },
      { description: 'The state, to read or set it.' },
      {
        type: 'methods',
        description: 'They change the state and go back to page 1 when needed.',
      },
      { description: 'Computed: rows after search and filters, pages, the checkbox state.' },
    ],
  },
  playground: {
    inputs: [{ default: "'md' (or the container’s)" }],
  },
};
