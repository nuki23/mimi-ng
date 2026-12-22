import type { Translation } from '../../../i18n/translate';
import type { DASHBOARD_01_BLOCK } from './dashboard-01.block';

/** El Block dashboard-01 en inglés (1.0-22): solo los textos, con la forma de `dashboard-01.block.ts`. */
export const DASHBOARD_01_BLOCK_EN: Translation<typeof DASHBOARD_01_BLOCK> = {
  description:
    'An app’s home screen: side menu (a Sheet on phones), greeting, four metrics, monthly revenue, activity and recent customers.',
  purpose: 'Gives an application its home screen, with a side menu, metrics and activity',
  whenToUse: [
    'Starting an admin panel or the home of a SaaS product',
    'Seeing at a glance how a business is doing',
  ],
  whenNotToUse: [{ when: 'Only the side menu is needed' }, { when: 'Managing a list of records' }],
  keywords: ['panel', 'dashboard', 'metrics', 'admin', 'home', 'kpi'],
  usage: {
    note: 'It is your page: paste the line into your routes and give it your data through its inputs (without them, the example’s). The menu changes `[(active)]`: connect it to your routes. The numbers are static and the activity is a list: when Number Ticker and Timeline arrive, you can swap them.',
  },
  accessibility: [
    'A single `h1`; each card, an `h2` that names its region or its table.',
    'The menu is a named `nav`; the active item has `aria-current="page"`. On phones, "Open menu" opens a Sheet: focus moves in and returns to the button on close.',
    'The revenue bars are decorative; their values are in a list for screen readers.',
    'While loading, the screen is inert, has `aria-busy` and is announced.',
  ],
  states: [{ label: 'No customers or activity' }, { label: 'Loading' }],
  inputs: [
    { default: 'the example’s', description: 'label, value (formatted), change and tone.' },
    { default: 'the example’s', description: 'month and value (in thousands).' },
    { default: 'the example’s', description: 'id, name, plan, status and mrr.' },
    { default: 'the example’s', description: 'id, who, what and when.' },
    { default: 'the example’s', description: 'Menu groups with their items.' },
    { description: 'Active item: [(active)].' },
    { description: 'Who uses the app (greeting and menu footer).' },
    { description: 'Menu name.' },
    { description: 'MRR currency.' },
    { description: 'While the data loads: everything inert.' },
    { description: 'Merged with cn().' },
  ],
  outputs: [
    { description: '"New customer".' },
    { description: '"View all" for recent customers.' },
    { description: 'Another item was chosen.' },
  ],
};
