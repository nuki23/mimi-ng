import type { Translation } from '../../../../i18n/translate';
import type { BUTTON_GROUP_PAGE } from './button-group.page';

/** La página de Button Group en inglés: solo los textos, con la forma de `button-group.page.ts`. */
export const BUTTON_GROUP_PAGE_EN: Translation<typeof BUTTON_GROUP_PAGE> = {
  lead: 'Puts several buttons for related actions together in a row or a column, with their borders and corners joined.',
  purpose: 'Joins buttons with related actions so they read as a single block',
  whenToUse: [
    'Two or more actions on the same thing, such as “Save” and a menu with more options',
    'Previous and next buttons',
  ],
  whenNotToUse: [
    { when: 'Buttons that keep a choice' },
    { when: 'Tools with state and arrow key navigation' },
  ],
  keywords: ['joined buttons', 'button with menu', 'split button', 'related actions'],
  demo: {
    sentence: 'The actions of a draft, with a menu of more actions at the end of the group.',
  },
  usage: {
    note: 'A directive on your element: `[mimiButtonGroup]`. Give it a name with `aria-label`.',
  },
  examples: {
    sizes: [
      {
        title: 'Sizes',
        sentence: '`size` on the group reaches all its buttons; a button’s own `size` wins.',
      },
    ],
    variants: [
      {
        title: 'Orientation',
        sentence:
          '`orientation="vertical"` stacks them in a column, like the zoom controls of a map.',
      },
    ],
    advanced: [
      {
        title: 'Button with a menu',
        sentence:
          'The main action and an arrow that opens a [Dropdown Menu](/docs/components/dropdown-menu) to change it. Two solid buttons get a line between them.',
      },
    ],
    custom: [
      {
        title: 'Customize with class',
        sentence: 'Full width: `w-full` on the group and `flex-1` on each button.',
      },
    ],
    alternatives: [
      {
        title: 'Actions or choosing',
        sentence:
          'Button Group is for actions: each button does something. To pick an option that stays selected, use [Toggle Group](/docs/components/toggle-group).',
      },
    ],
  },
  accessibility: {
    points: [
      'The group has `role="group"`; its name is your `aria-label` (or `aria-labelledby`), which screen readers read on entering.',
      'Each button is still a Tab stop and is activated with Enter or Space: the group does not change the keyboard.',
      'A button with only an icon needs its own `aria-label`.',
      'The focused button sits above its neighbors, so its whole outline shows.',
      'For a bar with many actions you move through with the arrow keys, use [Toolbar](/docs/components/toolbar).',
    ],
  },
  api: {
    inputs: [
      { description: 'In a row or in a column.' },
      {
        default: "'md' (or the container’s, with mimiSize)",
        description: 'The size of the buttons inside; a button’s own wins.',
      },
      { description: 'Your own classes, merged with `cn()`: yours win.' },
    ],
  },
  related: [
    { text: 'Buttons to pick one or more options.' },
    { text: 'A row of controls with arrow-key navigation.' },
  ],
};
