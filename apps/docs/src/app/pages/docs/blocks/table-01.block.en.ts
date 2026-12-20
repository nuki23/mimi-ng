import type { Translation } from '../../../i18n/translate';
import type { TABLE_01_BLOCK } from './table-01.block';

/** El Block table-01 en inglés (1.0-22): solo los textos, con la forma de `table-01.block.ts`. */
export const TABLE_01_BLOCK_EN: Translation<typeof TABLE_01_BLOCK> = {
  description:
    'The "Customers" screen: on desktop, a summary by status and the Data Table (search, filter, sort, paginate and select rows); on mobile, a card list with search, pills and an action bar.',
  purpose: 'Gives a screen to manage records, with a table on desktop and cards on the phone',
  whenToUse: [
    'Customers, orders or users, with a summary by status and actions',
    'Listings that are also used from the phone',
  ],
  whenNotToUse: [
    { when: 'Just the table, inside a page of yours' },
    { when: 'A few rows without filters or actions' },
    { when: 'Work that moves through statuses' },
  ],
  keywords: ['customers', 'listing', 'management', 'crud', 'filters', 'responsive table'],
  usage: {
    note: 'It is your page: paste the line into your routes, give it your customers with `customers` (without them, the example’s 36) and connect the actions to your service. For thousands of customers, switch the Data Table to server mode (`[total]`) in `table.html`. Change the width between the two views with the template’s `md` breakpoint.',
  },
  accessibility: [
    'A single `h1`; the Block does not add `main`.',
    'The hidden view (desktop or mobile) has `display: none`: it is not read twice.',
    'The Data Table is a native table (see its page); the mobile list uses named checkboxes ("Select Hotel Brisa 1") and the pills are buttons with `aria-pressed`.',
    'The result count and the selected rows are announced in status regions; the mobile action bar is a named `toolbar`.',
  ],
  states: [{ label: 'With selected rows' }, { label: 'Loading' }],
  inputs: [
    {
      default: 'the example’s 36',
      description: 'id, name, email, status, plan, mrr, users, country.',
    },
    { description: 'Currency (ISO 4217).' },
    { description: 'Number language (Intl.NumberFormat).' },
    { description: 'Ids of the selected rows. Supports [(selection)].' },
    { description: 'Merged with cn().' },
  ],
  outputs: [
    { description: '"New customer".' },
    { description: '"Import CSV" (desktop).' },
    { description: '"Export": the selected ids.' },
    { description: '"Delete": the selected ids. Remove them from customers yourself.' },
  ],
};
