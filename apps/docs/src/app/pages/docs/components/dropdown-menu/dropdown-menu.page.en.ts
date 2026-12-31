import type { Translation } from '../../../../i18n/translate';
import type { DROPDOWN_MENU_PAGE } from './dropdown-menu.page';

/** La página de Dropdown Menu en inglés (1.0-22): solo los textos, con la forma de `dropdown-menu.page.ts`. */
export const DROPDOWN_MENU_PAGE_EN: Translation<typeof DROPDOWN_MENU_PAGE> = {
  lead: 'A list of actions that opens from a button and is fully keyboard operable, with icons, shortcuts and submenus.',
  purpose: 'Keeps several actions behind one button, so the screen does not fill with buttons',
  whenToUse: [
    'The actions of a row or a card, in a “…” button',
    'The account menu, with submenus or shortcuts',
  ],
  whenNotToUse: [
    { when: 'Choosing the value of a field' },
    { when: 'Your own content or a small form' },
    { when: 'So many actions that searching is better' },
  ],
  keywords: ['menu', 'actions', 'three dots', 'more options', 'submenu', 'user menu'],
  demo: {
    sentence:
      'Items with `(selected)` and one disabled. The `class="w-52"` on `mimi-dropdown-menu` changes the panel width.',
  },
  usage: {
    note: 'Picking an item closes the menu and focus returns to the button. `shortcut` shows the shortcut, without registering it.',
  },
  examples: {
    sizes: [
      {
        title: 'Sizes',
        sentence:
          '`size` goes on `<mimi-dropdown-menu>`: the button inside inherits it and items are 34, 40 or 46 px tall.',
      },
    ],
    variants: [
      {
        title: 'Destructive',
        sentence:
          '`tone="danger"` for actions that delete something. The button is icon-only: it has `aria-label`, and the menu, its own on `<mimi-dropdown-menu>`.',
      },
    ],
    advanced: [
      {
        title: 'With icons and shortcuts',
        sentence:
          'The design’s project menu. With the menu open, type a letter to jump to the item starting with it.',
      },
      {
        title: 'Checkbox and radio',
        sentence:
          'Options checked with `[(checked)]` and exclusive options with `[(value)]`, bound to signals.',
      },
      {
        title: 'Submenu',
        sentence:
          'Opens with the pointer, →, Enter or Space; ← or Escape close it. If it does not fit on the right, it goes left.',
      },
      {
        title: 'On the phone',
        sentence:
          'Below 640 px it opens in a bottom sheet, each submenu a level with a back button; `presentation="sheet"` requests it here.',
      },
    ],
  },
  accessibility: {
    points: [
      'The button has `aria-haspopup="menu"`, `aria-expanded` and `aria-controls`. Enter, Space or ↓ open on the first item; ↑, on the last.',
      'In the menu, ↑ and ↓ move through the items (wrapping from the end to the start); Home and End go to the ends.',
      'A letter jumps to the item that starts with it.',
      'Enter or Space pick the item; on a checkbox item, Space checks it without closing. Escape closes and returns focus to the button.',
      'Tab or a click outside closes the menu without moving focus.',
      'Disabled items receive focus, but cannot be picked.',
    ],
    more: [
      'In a submenu, →, Enter or Space open it; ← or Escape close it and focus returns to its item.',
      'Items have `role="menuitem"`, `menuitemcheckbox` or `menuitemradio`; checkable ones, `aria-checked`.',
      'If an item is not plain text, `textValue` gives the text for jumping with a letter.',
      'It opens as a native popover (in the top layer), next to the button in the DOM. With reduced motion, no animation.',
    ],
  },
  api: {
    inputs: [
      { description: 'How it opens. `auto`: bottom sheet below 640 px and a panel above.' },
      { description: 'Sheet title. Without it, the `aria-label` or the trigger text.' },
      {
        description:
          'Classes for the phone sheet, merged with `cn()`: for example, to make it float again.',
      },
      { description: 'Open or closed. `[(open)]` controls it from outside.' },
      {
        description: 'Preferred side. If it won’t fit, it flips to the opposite, then the others.',
      },
      { description: 'Alignment with the button.' },
      {
        default: "'md' (or the container’s, with mimiSize)",
        description: 'Item height and text; the button inside without its own `size` inherits it.',
      },
      {
        description:
          'Menu accessible name (goes to the panel). Without it, the button text names it.',
      },
      { description: 'Panel classes, merged with `cn()`: yours win.' },
    ],
    outputs: [{ description: 'It opened or closed.' }],
    parts: [
      { description: 'The button that opens and closes the menu.' },
      { description: 'The items. Created on open and destroyed on close.' },
      {
        description:
          'An action: `(selected)` fires when picked. Inputs: `tone`, `shortcut`, `disabled`, `textValue`. An `svg` goes to the icon column.',
      },
      {
        description:
          'An option checked or unchecked with `[(checked)]`. Also `shortcut`, `disabled` and `textValue`.',
      },
      { description: 'Exclusive options with `[(value)]`; its name, in `aria-label`.' },
      { description: 'A group option: `value` (required), `disabled` and `textValue`.' },
      { description: 'Title of a group of items.' },
      { description: 'Line between groups.' },
      { description: 'Submenu: its item and its content. Its `class` goes to the submenu panel.' },
      { description: 'The item that opens the submenu: `disabled` and `textValue`.' },
      { description: 'The submenu items.' },
    ],
  },
};
