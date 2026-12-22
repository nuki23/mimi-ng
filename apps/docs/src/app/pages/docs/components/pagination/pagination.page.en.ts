import type { Translation } from '../../../../i18n/translate';
import type { PAGINATION_PAGE } from './pagination.page';

/** La página de Pagination en inglés (1.0-22): solo los textos, con la forma de `pagination.page.ts`. */
export const PAGINATION_PAGE_EN: Translation<typeof PAGINATION_PAGE> = {
  lead: 'Compact pill for moving between pages: previous, a page you can type, the total, next and the rows per page.',
  purpose: 'Goes through a long list page by page and changes how many records are shown',
  whenToUse: ['Search results or a grid of cards', 'A table built with your own HTML'],
  whenNotToUse: [
    { when: 'A data table: it already has its own pagination' },
    { when: 'Moving through the steps of a process' },
  ],
  keywords: ['pages', 'next', 'previous', 'results per page', 'paginator'],
  demo: {
    sentence:
      'Change page with the arrows or by typing. Changing the rows per page keeps the first visible row in view.',
  },
  usage: {
    note: '`total` is the number of rows, not pages; pages start at 1. `(paginate)` fires once per action.',
  },
  examples: {
    sizes: [
      {
        title: 'Sizes',
        sentence:
          '`sm` (the default), `md` and `lg`, on the height scale of Button and Input. All three share the page.',
      },
    ],
    variants: [
      {
        title: 'Floating',
        sentence:
          '`variant="floating"` adds the shadow; the position (bottom center) goes in `class`. The table leaves the end space free.',
      },
    ],
    advanced: [
      {
        title: 'Typing the page',
        sentence:
          'Type a page and press Enter. A page that does not exist shows an out-of-range message; Escape or leaving the field undoes it.',
      },
      {
        title: 'Controlled',
        sentence:
          'The page changes from outside with `[(page)]`; only actions on the pagination emit `(paginate)`.',
      },
      {
        title: 'With a table',
        sentence: 'Inline, on the right, below the table, with the range on the left.',
      },
    ],
  },
  accessibility: {
    points: [
      'It is a named navigation region (`role="navigation"`). Each control is a Tab stop, and the field uses its arrows: ↑ and ↓ change page.',
      'On the first and last page, ← and → become `aria-disabled`: focus is not lost when you get there, and Enter or Space do nothing.',
      'The field is called "Page, of 12"; the visible "/ 12" is not read twice. An invalid number is announced with the error bubble.',
      'When the page changes, a screen reader hears "Page 3 of 12"; changes from outside are not announced.',
      'On screens under 640px the rows selector is hidden: what remains is ← page / total →.',
      'With two paginations on the same page, give each one a different `aria-label`.',
    ],
  },
  api: {
    inputs: [
      {
        description:
          'The page, from 1, with `[(page)]`. Out of range, it is drawn clamped without rewriting it.',
      },
      { description: 'Rows per page, with `[(pageSize)]`.' },
      { description: 'Total number of rows (not pages). Required.' },
      {
        description: 'Sizes to pick. Empty: no selector (Select is not loaded). Hidden on mobile.',
      },
      {
        description:
          'The height, on the Button and Input scale; without it, that of a `[mimiSize]` above.',
      },
      { description: '`floating` only changes the shadow; the position is set with `class`.' },
      { description: 'Nothing changes (for example, while loading), without moving focus.' },
      { description: 'Region name (by default, the one from the texts).' },
      { description: 'Classes for the pill, merged with `cn()`: yours win.' },
      {
        name: 'pageCount (read-only)',
        description:
          'Number of pages, to read with `viewChild`; for example, to fix an out-of-range page.',
      },
    ],
    outputs: [
      {
        description:
          '`{ page, pageSize }` once per user action, with the final state. Changes from outside do not emit.',
      },
      { description: 'The page changed.' },
      { description: 'The page size changed.' },
    ],
  },
};
