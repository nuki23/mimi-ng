import type { Translation } from '../../../../i18n/translate';
import type { SIDEBAR_PAGE } from './sidebar.page';

/** La página de Sidebar en inglés: solo los textos, con la forma de `sidebar.page.ts`. */
export const SIDEBAR_PAGE_EN: Translation<typeof SIDEBAR_PAGE> = {
  lead: 'An app’s side menu: groups with titles, badges and the current item; it collapses to icons and is a sheet on phones.',
  purpose: 'Takes people to the main sections of an application from a menu always at hand',
  whenToUse: [
    'A dashboard or a tool with several sections',
    'Navigation that collapses to icons and, on the phone, opens as a sheet',
  ],
  whenNotToUse: [
    { when: 'A few sections within the same page' },
    { when: 'A panel that opens to edit or filter' },
    { when: 'Folders and files with levels' },
    { when: 'The whole home screen, with a menu and metrics' },
  ],
  keywords: ['side menu', 'navigation', 'sidebar', 'admin panel', 'layout'],
  demo: {
    sentence:
      'Press the header button to collapse it: the icons stay, and each name shows in a tooltip.',
  },
  usage: {
    note: 'The items are your links or buttons; `[mimiSidebarTrigger]`, with the bar, opens it as a sheet on phones.',
  },
  examples: {
    states: [
      {
        title: 'Collapsed',
        sentence:
          'With `[(collapsed)]` set to `true` it starts collapsed; titles and badges stay for screen readers only.',
      },
    ],
    advanced: [
      {
        title: 'User at the bottom',
        sentence:
          'In `mimiSidebarFooter`, an item that is also the trigger of a Dropdown Menu, opening upwards.',
      },
    ],
    alternatives: [
      {
        title: 'As a sheet',
        sentence:
          'Below `breakpoint` (768 px) it is a sheet from the left; here, with a very high one so it always shows that way.',
      },
    ],
  },
  accessibility: {
    points: [
      'The bar is a navigation (`role="navigation"`) with your `aria-label`; each group, a `role="group"` named by its title.',
      'Items are your links or buttons, in the usual Tab order; the current one has `aria-current="page"`.',
      'The collapse button is always called “Side menu”; `aria-expanded` says whether it is open or collapsed.',
      'Collapsed, the texts stay on the page for screen readers and the name shows in a tooltip on focus.',
      'On phones it is a modal dialog (Sheet): focus stays inside, Escape closes it and focus returns to the trigger.',
      'Collapsing animates the width; with `prefers-reduced-motion`, no animation.',
    ],
  },
  api: {
    inputs: [
      { description: 'Collapsed to icons, on wide screens. Supports `[(collapsed)]`.' },
      { description: 'Open as a sheet, on phones. Supports `[(open)]`.' },
      { description: 'Width in px below which it is a sheet. `0`: never.' },
      { description: 'The navigation name. Required.' },
      {
        description: 'On `mimiSidebarItem`: the one for the current page (`aria-current="page"`).',
      },
      {
        default: 'its `mimiSidebarLabel`',
        description: 'On `mimiSidebarItem`: the tooltip text when collapsed.',
      },
      {
        description:
          'The bar the button opens: `[mimiSidebarTrigger]="barra"`, with `#barra="mimiSidebar"`. Required.',
      },
      { description: 'On every part. Merged with `cn()`: your classes win.' },
    ],
    parts: [
      { description: 'The bar. `toggle()` and `close()`, with `#x="mimiSidebar"`.' },
      { description: 'Collapses and expands; hidden on phones.' },
      { description: 'Opens the sheet on phones; hidden on wide screens.' },
      { description: 'Top: the logo, the name and the collapse button.' },
      { description: 'The middle, scrollable: the groups.' },
      { description: 'Bottom, with a line above: the user.' },
      { description: 'A group (`role="group"`), named by its title.' },
      { description: 'A group title. Hidden when collapsed.' },
      { description: 'An item: your icon, its text and its badge.' },
      { description: 'An item’s text. Hidden when collapsed.' },
      { description: 'A count on the right. Hidden when collapsed.' },
    ],
  },
  texts: [{ note: 'the names of the collapse button and of the one that opens the sheet' }],
  related: [{ text: 'On phones, the bar is a sheet.' }, { text: 'The user menu, at the bottom.' }],
};
