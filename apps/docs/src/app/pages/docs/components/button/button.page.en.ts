import type { Translation } from '../../../../i18n/translate';
import type { BUTTON_PAGE } from './button.page';

/** La página de Button en inglés (1.0-22): solo los textos, con la forma de `button.page.ts`. */
export const BUTTON_PAGE_EN: Translation<typeof BUTTON_PAGE> = {
  lead: 'A button for the actions and links on a page, in five variants, six tones and three sizes.',
  purpose: 'Runs an action or goes to another page with a click, a tap or the keyboard',
  whenToUse: [
    'Submitting a form, saving, creating or deleting',
    'A link that should look like a button',
    'An action that takes time, with `loading` on the button itself',
  ],
  whenNotToUse: [
    { when: 'Choosing among several buttons and remembering which one is active' },
    { when: 'Many actions in little space' },
    { when: 'Turning a setting on or off' },
  ],
  keywords: ['button', 'action', 'submit', 'save', 'link', 'cta'],
  demo: {
    sentence:
      'Change the variant, tone and size in "Example options". Press the save button to see the loading state.',
  },
  usage: {
    note: 'Works on `<button>` and `<a>`: it keeps what the element already does (forms, keyboard and focus).',
  },
  examples: {
    sizes: [
      {
        title: 'Sizes',
        sentence:
          '`sm`, `md` and `lg`. `icon` is square: add an `aria-label`, since it lacks text.',
      },
    ],
    variants: [
      {
        title: 'Variants',
        sentence:
          '`variant` picks how it looks and `tone`, the color. Without `tone`, `outline` and `ghost` are neutral; the rest use `primary`.',
        more: {
          title: 'See the variant × tone matrix',
          sentence: 'The five variants with the six tones.',
        },
      },
    ],
    states: [
      {
        title: 'States',
        sentence:
          'Disabled and loading. Click save: it shows a spinner and does not respond, but keeps focus and width.',
      },
    ],
    advanced: [
      {
        title: 'With an icon',
        sentence:
          'Icons you put inside are sized to 16 px automatically. In the docs we use `@lucide/angular`.',
      },
      {
        title: 'As a link',
        sentence:
          'On an `<a>`, `disabled` sets `aria-disabled`, removes it from the tab order and cancels the click.',
      },
    ],
    custom: [
      {
        title: 'Customize with class',
        sentence:
          'Your classes are merged with the component’s using `cn()`: if they clash, yours win.',
      },
    ],
  },
  accessibility: {
    points: [
      'It is the native element: Enter and Space activate a `<button>`, Enter follows an `<a>` and focus shows as a ring.',
      '`disabled` uses the native attribute on `<button>`; on `<a>`, it sets `aria-disabled`, removes it from the tab order and cancels the click.',
      'With `loading`, a `<button>` has `aria-busy` and `aria-disabled`: it stays focusable, but does not respond to clicks, Enter or Space, nor submit the form.',
      'A `size="icon"` button has no text: give it an `aria-label`.',
    ],
    more: [
      'For a disabled button that stays focusable (for example, so focus is not lost when it gets disabled while focused), use `[attr.aria-disabled]` instead of `disabled`: it looks disabled and ignores pointer clicks, but Enter and Space still reach your `(click)`, so check the state there.',
      'Button keeps your `aria-disabled`, your `tabindex` and your `aria-busy`: it only changes them while it needs to (a disabled link or a loading button).',
    ],
  },
  api: {
    inputs: [
      { description: 'How it looks.' },
      {
        default: 'natural tone',
        description:
          'Which color it is. Without `tone`, `outline` and `ghost` use `secondary`; the rest, `primary`.',
      },
      {
        default: "'md' (or the container’s, with mimiSize)",
        description: 'Size. `icon` is square and needs `aria-label`.',
      },
      {
        description:
          'Disables: native `disabled` on `<button>`; `aria-disabled` and `tabindex="-1"` on `<a>`.',
      },
      {
        description:
          'Shows the spinner and blocks clicks and submits without removing focus (`aria-disabled`, `aria-busy`). Does not change the width.',
      },
      { description: 'Your own classes, merged with `cn()`: yours win.' },
    ],
  },
  related: [
    { text: 'Several buttons to pick one or more options.' },
    { text: 'A row of buttons with arrow-key navigation.' },
    { text: 'A button that opens a list of actions.' },
    { text: 'Asks for confirmation before a dangerous action.' },
  ],
};
