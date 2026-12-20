import type { Translation } from '../../../../i18n/translate';
import type { TOOLBAR_PAGE } from './toolbar.page';

/** La página de Toolbar en inglés (1.0-22): solo los textos, con la forma de `toolbar.page.ts`. */
export const TOOLBAR_PAGE_EN: Translation<typeof TOOLBAR_PAGE> = {
  lead: 'Toolbar in a pill, horizontal or vertical: active tool, toggles, actions, separators and counters.',
  purpose: 'Gathers the tools of an editor or a canvas in a single bar',
  whenToUse: [
    'A text, image or floor plan editor',
    'The active tool, toggles and actions in the same row',
  ],
  whenNotToUse: [
    { when: 'Two or three related actions' },
    { when: 'Choosing an option in a form' },
    { when: 'The navigation of the application' },
  ],
  keywords: ['toolbar', 'editor', 'canvas', 'tools', 'formatting'],
  demo: {
    sentence:
      '`kind="toggle"` toggles in `[(pressed)]` (gray background) and `kind="tool"` picks just one in `[(value)]` (the disc).',
  },
  usage: {
    note: 'The buttons are yours: you add `mimiToolbarItem` with their value, the content and the `aria-label`.',
  },
  examples: {
    sizes: [
      {
        title: 'Sizes',
        sentence:
          '`sm`, `md` and `lg` change the button (32, 40 and 48 px) and the icon (16, 18 and 20 px).',
      },
    ],
    variants: [
      {
        title: 'Actions',
        sentence:
          'Standalone actions: each click, Enter or Space emits `(activate)` with the button’s value.',
      },
      {
        title: 'Vertical',
        sentence:
          'With `orientation="vertical"`, ↑ and ↓ move between buttons. The lock button is disabled: focusable, not activatable.',
      },
    ],
    advanced: [
      {
        title: 'Tooltips and counters',
        sentence:
          'Moving from one button to another, the tooltip opens without delay. The counter is decorative: the number also goes in the `aria-label`.',
      },
      {
        title: 'Floating',
        sentence:
          'The toolbar does not position itself: place it anywhere with `class`, as on a canvas. On the vertical one, tooltips go right.',
      },
    ],
  },
  accessibility: {
    points: [
      'A single Tab stop: it enters the first button or the last one you used. The arrows move through the buttons, wrapping around; Home and End go to the ends.',
      '`role="toolbar"` with `aria-orientation`; tools and toggles have `aria-pressed`.',
      'Disabled ones take focus with the arrows, so they are read, but the click reaches neither your `(click)` nor `(activate)`.',
      'Icon-only buttons need `aria-label`; in development, a toolbar without a name warns in the console.',
      'The arrows of a field or menu inside the toolbar still belong to it.',
      'With reduced motion, no scaling on press and no ring animation.',
    ],
    more: [
      'Enter and Space are the native button’s. The active tool is not deselected when pressed again.',
      'If you move focus with code, the toolbar continues from there.',
      'In right-to-left (`dir="rtl"` on `<html>` or the `Dir` directive), ← moves forward. A loose `dir` on a container does not change it.',
      'The buttons must be written inside `<mimi-toolbar>` (also inside an `@if` or a `div`), not in another component’s template.',
    ],
  },
  api: {
    inputs: [
      { description: 'Toolbar name (required: in development it warns if missing).' },
      { description: 'Direction of the row and of the arrows (←→ or ↑↓).' },
      {
        description:
          'The active tool (`kind="tool"`), with `[(value)]`. Reselecting it does not deselect it.',
      },
      { description: 'The pressed toggles (`kind="toggle"`), with `[(pressed)]`.' },
      { description: 'Arrows wrap to the start from the last button.' },
      {
        default: "'md' (or the container’s, with mimiSize)",
        description: 'Size of the buttons and their icons, following the theme scale.',
      },
      {
        description:
          'Classes for the pill, merged with `cn()`: yours win (for example, to position it).',
      },
      {
        name: 'mimiToolbarItem (on the button)',
        description: 'The button’s value (unique and not empty). Goes on a `<button>`.',
      },
      {
        name: 'kind (on the button)',
        description:
          '`tool`: one at a time (`value`). `toggle`: on/off (`pressed`). `action`: only `(activate)`.',
      },
      {
        name: 'disabled (on the button)',
        description: 'Focusable with the arrows, but does not activate.',
      },
      {
        name: 'class (on the button)',
        description: 'Classes for the button, merged with `cn()`.',
      },
    ],
    outputs: [
      {
        description:
          'The button’s value on each activation, after updating `value` or `pressed`. Never on a disabled one.',
      },
      { description: 'The active tool changed.' },
      { description: 'The toggles changed.' },
    ],
    parts: [
      { description: 'A toolbar button, with its value and its `kind`.' },
      { description: 'Separates groups, perpendicular to the toolbar. Accepts `class`.' },
      { description: 'The counter on a button (decorative). Accepts `class`.' },
    ],
    dataAttributes: [undefined, undefined, 'data-state (on the button)'],
  },
};
