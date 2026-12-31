import type { Translation } from '../../../../i18n/translate';
import type { DATA_TABLE_PAGE } from './data-table.page';

/** La página de Data Table en inglés (1.0-22): solo los textos, con la forma de `data-table.page.ts`. */
export const DATA_TABLE_PAGE_EN: Translation<typeof DATA_TABLE_PAGE> = {
  lead: 'A data table that searches, filters, sorts and paginates your rows: you give the data and columns, it does the rest.',
  purpose: 'Shows many records and lets people search, filter, sort, page through and select them',
  whenToUse: [
    'Customers, orders or invoices that people look up and manage',
    'Actions on several rows at once',
    'Data that comes in pages from the server',
  ],
  whenNotToUse: [
    { when: 'A few fixed rows, or a table with your own HTML' },
    { when: 'Work that moves between columns by status' },
    { when: 'Records with levels inside other levels' },
  ],
  keywords: ['data table', 'datagrid', 'filter', 'sort', 'paginate', 'listing', 'records'],
  demo: {
    sentence:
      'Search, sort with the header, filter the status with the funnel and select rows: the top checkbox selects the page.',
  },
  usage: {
    note: 'Each column is a `MimiTableColumn`, with its fields below. Custom cells are `mimiTableCell` templates.',
    more: {
      summary: 'The fields of each column (`MimiTableColumn`)',
      items: [
        '`id`: the identifier; also the row property, if there is no `value`.',
        '`header`: the header text.',
        '`value`: `(row) => unknown`, the value to display, search, filter and sort.',
        '`sortable`: sorted with the header (ascending, descending, unsorted).',
        '`filterOptions`: `{ label, value }[]`, a menu with checkboxes; each selected value is a chip.',
        '`searchable`: included in the global search (by default, `true`).',
        "`align`: `'start'` or `'end'` (for numbers).",
        '`width`: a CSS width; required on sticky columns.',
        '`sticky`: fixed to the left when scrolling; only leading columns with `width`.',
      ],
    },
  },
  examples: {
    sizes: [
      {
        title: 'Sizes and density',
        sentence:
          '`size` sets the base (text, controls and row height); `density` only removes or adds vertical padding, also from the toolbar.',
      },
    ],
    states: [
      {
        title: 'Minimal, loading and empty',
        sentence:
          'No toolbar (`[toolbar]="false"`), with `loading` (skeleton rows) and with no data, with your button in `mimiTableEmpty`.',
      },
    ],
    advanced: [
      {
        title: 'Custom cells, filters and a sticky column',
        sentence:
          'Customer, status and MRR are `mimiTableCell` templates. Filter with the funnel (each value is a chip) and scroll: the first column stays fixed.',
      },
      {
        title: 'Selection, detail and actions',
        sentence:
          'Select rows to see your `mimiTableBulk` bar; the arrow opens `mimiTableDetail` and each row’s menu is `mimiTableActions`.',
      },
      {
        title: 'Server data',
        sentence:
          'With `[total]`, `data` is already the page: listen to `query`, `sort`, `filters`, `page` and `pageSize`, fetch that page and show `loading` meanwhile.',
      },
      {
        title: 'On the phone',
        sentence:
          'Below 640 px, each row is a card with a checkbox and actions; search, filter and sort go in a sheet.',
      },
    ],
  },
  accessibility: {
    points: [
      'It is a native `<table>` with `scope="col"` headers: the buttons inside are reached with Tab, with no cell navigation.',
      'If the table scrolls, its area is a region with the table’s name; Tab enters it and the arrows move it.',
      'The sorted column has `aria-sort`; the detail arrow, `aria-expanded` and `aria-controls`.',
      'Each checkbox is named with a select label plus the first column’s value; the header one selects the page, with a partial state.',
      'The selected rows, the sort order, the range when searching or filtering and the loading message are announced in a status region; while loading, the table has `aria-busy`.',
      'Name it with `aria-label`; icon-only buttons in your templates need one too. On the phone, the card is still a table (explicit roles and visually hidden headers).',
    ],
    more: [
      'The selected row has `data-selected` (for your CSS), not `aria-selected`: the table is not a `grid` and its checkbox, which is checked, announces the state.',
    ],
  },
  api: {
    inputs: [
      { description: 'The rows; with `total`, only those of the current page.' },
      { description: 'The columns (their fields, in "Usage").' },
      {
        default: 'row.id, or the row',
        description:
          'Stable row identifier. Without it or `id`, the object is used and it warns in development.',
      },
      { description: 'Checkboxes on each row and a selection bar.' },
      { description: 'Toolbar with search, filter chips and density.' },
      {
        default: "'stack' (or the one from provideMimiTable)",
        description:
          "Below 640 px: cards, or scrolling. For all of them, `provideMimiTable({ dataTable: 'scroll' })`, from `@/components/ui/table/table-config`.",
      },
      { description: 'Skeleton rows and `aria-busy`.' },
      { description: 'Server mode: `data` is already the page and the table only emits changes.' },
      { description: 'The page sizes the footer offers.' },
      {
        default: 'the one from the theme',
        description:
          'The pagination floats over the rows, bottom center (Mimi theme), or sits in a bar below (Simple theme).',
      },
      { description: 'Search box text (and name).' },
      {
        default: "'md' (or the one from `mimiSize`)",
        description:
          'Scales the row and header height with the theme scale, like the other controls.',
      },
      {
        description:
          'Padding on top of the `size` base: compact removes 4px, comfortable adds 8px. The toolbar button changes it.',
      },
      {
        description:
          'Ids of the selected rows, with `[(selection)]`. Without `total`, searching or filtering drops the hidden ones.',
      },
      { description: 'Ids of the rows with the detail open, with `[(expanded)]`.' },
      { description: 'With `single`, opening a row closes the open one.' },
      { description: 'The sort, with `[(sort)]`: ascending, descending or none.' },
      { description: 'The global search (ignoring accents and case), with `[(query)]`.' },
      { description: 'The values selected in each column’s filter, with `[(filters)]`.' },
      { description: 'The page and its size, with `[(page)]` and `[(pageSize)]`.' },
      { description: 'Name of the table and its scroll region.' },
      { description: 'Container classes, merged with `cn()`.' },
    ],
    outputs: [
      {
        type: 'the new value',
        description:
          'Server mode: they request another page; listen (or use `[(…)]`) and return `data` and `total`.',
      },
      {
        type: 'the new value',
        description: 'The selection, the open detail or the density changed.',
      },
    ],
    parts: [
      {
        selector: 'ng-template[mimiTableCell="<column>"]',
        description: 'Custom cell for a column, with `let-row` and `let-value="value"`.',
      },
      {
        description:
          'Expandable row detail (`let-row`, `let-toggle="toggle"` to close it); adds the arrow column.',
      },
      {
        description:
          'Each row’s actions (`let-row`); with `let-toggle`, `let-open="expanded"` and `let-detailId`, your button opens the detail: give it `aria-expanded` and `aria-controls`.',
      },
      { description: 'Toolbar actions when rows are selected (`let-ids`).' },
      { description: 'What goes below the no-data or no-results message, like a button.' },
    ],
  },
  texts: [{}, { note: 'the footer: pages and rows per page' }],
};
