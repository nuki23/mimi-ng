import type { Translation } from '../../../../i18n/translate';
import type { TABS_PAGE } from './tabs.page';

/** La página de Tabs en inglés (1.0-22): solo los textos, con la forma de `tabs.page.ts`. */
export const TABS_PAGE_EN: Translation<typeof TABS_PAGE> = {
  lead: 'Tabs to switch between sections of the same content, with an indicator that slides to the selected one.',
  purpose: 'Splits the content of a page into sections of the same level, one in view',
  whenToUse: [
    'The parts of a profile, a product or some settings',
    'Sections visited in any order',
  ],
  whenNotToUse: [
    { when: 'Steps with a fixed order' },
    { when: 'Changing how the same data looks' },
    { when: 'The main sections of the application' },
    { when: 'Reading several sections at once' },
  ],
  keywords: ['tabs', 'sections', 'tabbed content', 'tab', 'in-page navigation'],
  demo: {
    sentence:
      'An account’s sections, underlined and with a counter. The arrows switch tabs; Home and End go to the first and the last.',
  },
  usage: {
    note: 'Without `value`, the first enabled tab is selected. `<ng-template mimiTab>` creates its panel only on selecting the tab.',
  },
  examples: {
    sizes: [
      {
        title: 'Sizes',
        sentence:
          '`sm`, `md` and `lg`: the underlined tab is 36, 44 or 52 px tall; the pill, 30, 34 or 40 px.',
      },
    ],
    variants: [
      {
        title: 'Pill with icons',
        sentence:
          '`variant="pill"`. An icon label goes in `<ng-template mimiTabLabel>`; for icon-only, `label` is its accessible name.',
      },
    ],
    states: [
      {
        title: 'Disabled',
        sentence: 'The arrows can focus it, so it is read, but it cannot be selected.',
      },
    ],
    advanced: [
      {
        title: 'Shortcut <mimi-tab label>',
        sentence:
          'The content goes inside `<mimi-tab>`, with no template. Without `value`, the value comes from the text: "Avisos" → `avisos`.',
      },
      {
        title: 'Controlled',
        sentence:
          'Change the value from outside with `[(value)]`. A value that arrives before its tab is kept until the tab appears.',
      },
      {
        title: 'Preserved content',
        sentence:
          '`preserveContent` keeps the panels when switching tabs: typed text and scroll are still there when you return.',
      },
      {
        title: 'Vertical',
        sentence:
          'With `orientation="vertical"`: tabs in a column, panel beside, ↑/↓. Here it switches live: vertical from 768 px, horizontal on small screens.',
      },
    ],
    custom: [
      {
        title: 'Customize with class',
        sentence: '`class` goes to the tab row and `panelClass`, to the panels. Your classes win.',
      },
    ],
  },
  accessibility: {
    points: [
      'Roles `tablist`, `tab` and `tabpanel`, each tab linked to its panel. Name them with `aria-label` or `aria-labelledby`.',
      'Tab enters the selected tab and then moves to the panel, even if it has fields (one more stop).',
      'The arrows switch tabs, wrapping around: ←/→ when horizontal, ↑/↓ when vertical (`aria-orientation`). Home and End go to the first and the last.',
      'A disabled tab takes focus with the arrows, so it is read, but it cannot be selected.',
      'With reduced motion, the indicator moves without sliding.',
    ],
    more: [
      'Tabs have equal widths; the indicator repositions itself when the window or text size changes. Different widths per tab are not supported yet.',
    ],
  },
  api: {
    inputs: [
      {
        default: 'the first enabled one',
        description: 'The selected tab. Supports `[(value)]`.',
      },
      { description: 'Underlined or pill.' },
      {
        description:
          'Vertical: tabs on one side, the panel on the other, with ↑/↓. It can change live.',
      },
      {
        description:
          'Keeps the panels when switching tabs. Without it, each panel is destroyed when hidden.',
      },
      {
        default: "'md' (or the container’s, with mimiSize)",
        description: 'Size, following the theme scale.',
      },
      { description: 'Name of the tab row.' },
      { description: 'Classes for the tab container, merged with `cn()`: your classes win.' },
      { description: 'Classes for the panels.' },
      {
        name: 'mimiTab / value (on the tab)',
        description:
          'Unique value of the tab. Optional on `<mimi-tab>`: without it, it comes from `label` in lowercase with hyphens.',
      },
      {
        name: 'label (on the tab)',
        description: 'The tab text. With an icon-only label, it is its accessible name.',
      },
      { name: 'count (on the tab)', description: 'Counter next to the text.' },
      {
        name: 'disabled (on the tab)',
        description: 'Focusable with the arrows, but not selectable.',
      },
    ],
    outputs: [{ description: 'The selected tab changed.' }],
    parts: [
      { description: 'A tab with its content inside, created with the page.' },
      { description: 'A tab whose panel is created on selection.' },
      { description: 'Custom label (with an icon) for the tab with that value.' },
    ],
  },
};
