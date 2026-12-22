import type { Translation } from '../../../../i18n/translate';
import type { CONFIRM_PAGE } from './confirm.page';

/** La página de Confirm en inglés (1.0-22): solo los textos, con la forma de `confirm.page.ts`. */
export const CONFIRM_PAGE_EN: Translation<typeof CONFIRM_PAGE> = {
  lead: 'A dialog that asks before an action and awaits the answer: two buttons, no X, with `if (await confirm(…))` in your code.',
  purpose: 'Asks for a yes or a no before an action and waits for the answer in your code',
  whenToUse: [
    'Actions that are hard to undo: deleting, canceling a subscription or leaving without saving',
  ],
  whenNotToUse: [
    { when: 'A form or your own content inside the window' },
    { when: 'Telling that something already finished, or offering to undo it' },
  ],
  keywords: ['confirm', 'delete', 'alert', 'are you sure?', 'dangerous action'],
  demo: {
    sentence:
      "With `tone: 'danger'` the confirm button is red and focus starts on the cancel button, so Enter does not delete anything by accident.",
  },
  usage: {
    note: '`confirm()` returns a promise: `true` if confirmed, `false` if not. Call `injectMimiConfirm()` when declaring the property.',
    more: {
      summary: 'The promise and the injection context',
      items: [
        'The promise gives `true` if confirmed and `false` in any other case: cancel, Escape or a navigation.',
        'It resolves once the dialog has closed and focus is back in place.',
        '`injectMimiConfirm()` is called when declaring the property (or in the constructor): that way it takes the texts and providers of your component and its route.',
        'Inside a method it fails with NG0203, because there is no injection context. The function it returns does work in any method.',
      ],
    },
  },
  examples: {
    variants: [
      {
        title: 'Primary tone',
        sentence: 'Title and description, no icon. Focus starts on confirm: Enter confirms.',
      },
      {
        title: 'With an icon',
        sentence:
          'The icon is optional: without `icon` there is no circle. In the primary tone, the circle uses the info colors.',
      },
    ],
    sizes: [
      {
        title: 'Sizes',
        sentence:
          'The Dialog widths: `sm` (360px, default), `md` (420px) and `lg` (560px). `--mimi-confirm-width` wins if you set it.',
      },
    ],
    advanced: [
      {
        title: 'Custom texts',
        sentence:
          '`confirmText` and `cancelText` change one question’s buttons. For all, use `provideMimiConfirmText` (in "Texts", below).',
      },
      {
        title: 'From a menu',
        sentence:
          'A Dropdown Menu item asks before deleting. On close, focus returns to the menu button.',
      },
      {
        title: 'From a Dialog',
        sentence:
          'The confirm opens over the Dialog. Escape closes only the confirm and focus returns to the Dialog.',
      },
    ],
    custom: [
      {
        title: 'Customize with class',
        sentence: '`class` goes to the panel and wins over its classes, the width included.',
      },
    ],
  },
  accessibility: {
    points: [
      '`role="alertdialog"` with `aria-modal`, named by the title and described by the description. The icon is hidden from screen readers.',
      "Focus starts on the confirm button, or on the cancel button with `tone: 'danger'`. Enter and Space activate the focused button; Tab moves to the other.",
      'Escape cancels. Clicking the backdrop does not close it, as in an AlertDialog.',
      'On close, focus returns to the element that opened it.',
    ],
  },
  api: {
    inputs: [
      { description: 'The question (required). It is the dialog’s accessible name.' },
      {
        description:
          'What happens if confirmed. Recommended: the screen reader announces it along with the title.',
      },
      { description: 'Text of the confirm button. Wins over `provideMimiConfirmText`.' },
      { description: 'Text of the cancel button. Wins over `provideMimiConfirmText`.' },
      {
        description:
          '`danger`: confirm is red and focus starts on cancel. With `primary` it starts on confirm.',
      },
      {
        description: 'A template with an `<svg>` for the colored circle. Without it, no circle.',
      },
      {
        description: 'Width, with the Dialog sizes. `--mimi-confirm-width` wins if you set it.',
      },
      {
        description: 'Panel classes, merged with `cn()`: your classes win, the width too.',
      },
      {
        description:
          'Async action: confirm loads until done. On failure it stays open: report the error with a Toast.',
      },
    ],
    service: [
      {
        description:
          'Returns the `confirm` function. Call it when declaring the property: it takes your component’s texts and providers.',
      },
      {
        name: 'confirm(options)',
        description:
          'Opens the dialog with the options from Inputs. `true` if confirmed; `false` on cancel, Escape or a navigation.',
      },
    ],
  },
};
