import type { Translation } from '../../../../i18n/translate';
import type { CONTEXT_MENU_PAGE } from './context-menu.page';

/** La página de Context Menu en inglés (1.0-22): solo los textos, con la forma de `context-menu.page.ts`. */
export const CONTEXT_MENU_PAGE_EN: Translation<typeof CONTEXT_MENU_PAGE> = {
  lead: 'A menu that appears on right-click over an area, a list or a table, at the pointer position.',
  purpose: 'Offers, on right click, the actions for whatever is under the pointer',
  whenToUse: [
    'Shortcuts on files, rows or a canvas, for people who already know the app',
    'Actions that are also available somewhere visible',
  ],
  whenNotToUse: [
    { when: 'The only way to those actions: nobody would see them' },
    { when: 'Actions on several selected rows' },
  ],
  keywords: ['right click', 'context menu', 'secondary button', 'quick actions'],
  demo: {
    sentence:
      'Items with icons and shortcuts, one disabled and one destructive action. It opens at the click point and flips if it does not fit.',
  },
  usage: {
    note: 'Uses the same items as [Dropdown Menu](/docs/components/dropdown-menu). Picking an item or Escape closes the menu and returns focus.',
  },
  examples: {
    sizes: [
      {
        title: 'Sizes',
        sentence: 'Right-click each area: `sm`, `md` and `lg` change the item height and text.',
      },
    ],
    states: [
      {
        title: 'Disabled',
        sentence: 'With `disabled`, right-click shows the browser menu.',
      },
    ],
    advanced: [
      {
        title: 'With a submenu',
        sentence:
          'With focus on the area, Shift+F10 or the menu key open the menu next to it, and → opens the submenu.',
      },
      {
        title: 'With a checkbox',
        sentence: '`[(checked)]` bound to a signal. Checking it closes the menu.',
      },
      {
        title: 'On the phone',
        sentence:
          'Below 640 px, on long press, the menu shows in a bottom sheet, not at the point; `presentation="sheet"` requests it here.',
      },
      {
        title: 'On a table',
        sentence:
          'One menu for all rows: each `tr` passes its file with `[mimiContextMenuTriggerData]` and the content gets it in `let-file`. Each row has its button.',
      },
    ],
  },
  accessibility: {
    points: [
      'With focus on an area, Shift+F10 or the menu key open the menu next to it: the area must be able to receive focus.',
      'Inside the menu, the keyboard is that of [Dropdown Menu](/docs/components/dropdown-menu): arrows, Home and End, a letter, Enter, Space, → and ←.',
      'Escape or picking an item closes the menu and returns focus to the element that had it. Tab or a click outside, without moving it.',
      'Opened with the pointer, it closes on scroll, like the system menu; opened with the keyboard, it follows the element.',
      'On Android, a long press opens it; on iPhone and iPad without a trackpad, it does not. Keep the same actions in a visible button.',
      'It needs a name in `aria-label`: in development mode, it warns in the console if missing.',
    ],
    more: [
      'On iPhone and iPad the system keeps the long press for selecting text: the context menu is a shortcut, not the only way.',
      'With the mouse, focus is usually on the page (not on the area) when opening: on close, it returns there.',
      'Items have `role="menuitem"`, `menuitemcheckbox` or `menuitemradio`; checkable ones, `aria-checked`.',
      'It opens as a native popover (in the top layer). With reduced motion, no animation.',
    ],
  },
  api: {
    inputs: [
      { description: 'How it opens. `auto`: bottom sheet below 640 px and at the point above.' },
      { description: 'Sheet title. Without it, the menu’s `aria-label`.' },
      {
        description:
          'Classes for the phone sheet, merged with `cn()`: for example, to make it float again.',
      },
      { description: 'Open or closed. Opened from code, it sits by the first trigger.' },
      {
        description:
          'Accessible name of the menu (goes to the panel). Required: no button names it.',
      },
      { description: 'No custom menu: right-click shows the browser’s.' },
      {
        default: "'md' (or the container’s, with mimiSize)",
        description: 'Item height (28, 32 or 36 px) and text size.',
      },
      { description: 'Panel classes, merged with `cn()`: yours win.' },
      { description: 'On the trigger: the data the content receives (`let-dato`).' },
    ],
    outputs: [{ description: 'It opened or closed.' }],
    parts: [
      {
        description:
          'The area that opens the menu. It can go on several elements, like each table row.',
      },
      { description: 'The items. Created on each opening; `let-dato` receives the trigger data.' },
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
