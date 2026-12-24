import type { Translation } from '../../../../i18n/translate';
import type { TOAST_PAGE } from './toast.page';

/** La página de Toast en inglés (1.0-22): solo los textos, con la forma de `toast.page.ts`. */
export const TOAST_PAGE_EN: Translation<typeof TOAST_PAGE> = {
  lead: 'Brief notices that appear in a corner and leave on their own, triggered from your code with nothing in the template.',
  purpose: 'Tells the result of an action without interrupting what people are doing',
  whenToUse: ['“Saved”, “Link copied” or “Could not send”', 'Offering to undo what was just done'],
  whenNotToUse: [
    { when: 'A question that needs an answer' },
    { when: 'The error of a field' },
    { when: 'An error that leaves the screen without content' },
  ],
  keywords: ['notification', 'notice', 'snackbar', 'message', 'saved', 'undo'],
  demo: {
    sentence: 'Title and description. It closes after 6 seconds; hovering opens the stack.',
  },
  usage: {
    note: 'Call `injectMimiToast()` when declaring the property, not inside a method. The stack creates itself.',
    more: {
      summary: 'Position, duration and key: provideMimiToast()',
      items: [
        'There is a single stack per application, living at the root: toasts survive navigation.',
        "`provideMimiToast({ position: 'top-center', duration: 5000, hotkey: 'F8' })` in `app.config.ts` changes the position, duration and key for all of them. It is optional.",
        'Positions: `top-left`, `top-center`, `top-right`, `bottom-left`, `bottom-center` and `bottom-right` (the default).',
        'Import `provideMimiToast` from `@/components/ui/toast/toast-config`: that keeps Toast out of the initial JS.',
      ],
    },
  },
  examples: {
    sizes: [
      {
        title: 'Sizes',
        sentence:
          '`size` on each toast (`sm`, `md` or `lg`), or for all with `provideMimiToast({ size })`.',
      },
    ],
    variants: [
      {
        title: 'Tones',
        sentence:
          'Each tone has its icon. `icon` sets your own (a template with an `<svg>`), or none with `false`.',
      },
      {
        title: 'Solid',
        sentence: "`variant: 'solid'`: the toast takes the tone’s color.",
      },
    ],
    advanced: [
      {
        title: 'With an action',
        sentence:
          'With an action it stays open, so the keyboard can reach it: F8 moves focus to the toasts and Escape returns it.',
      },
      {
        title: 'With a promise',
        sentence: '`toast.promise` shows a loading toast and replaces it with success or error.',
      },
      {
        title: 'From a Dialog',
        sentence:
          'With a dialog open, the toast stays above the dialog and its backdrop, and is still announced.',
      },
    ],
    custom: [
      {
        title: 'Customize with class',
        sentence: '`class` goes to the toast and wins over its classes.',
      },
    ],
  },
  accessibility: {
    points: [
      'Screen readers announce each toast (title and description); error toasts, with priority. The announcement region exists before the first toast.',
      'F8 moves focus to the newest toast and opens the stack; Tab goes through its buttons; Escape returns focus to where it was.',
      'The timer pauses with the pointer over it, with focus inside and with the tab hidden. Toasts with an action do not close on their own.',
      'The X has a name ("Close notification"). Toasts stay above dialogs.',
      'With reduced motion, no sliding.',
      'The region name ("Notifications (F8)") is read at the root: put `provideMimiToastText` in `app.config.ts`, not in a component.',
    ],
  },
  api: {
    inputs: [
      { description: 'Text below the title.' },
      {
        description:
          'Action button. Clicking it closes the toast. With one, it never closes by itself.',
      },
      { description: 'Milliseconds until closing. `Infinity`: never closes itself.' },
      {
        default: "the one from provideMimiToast, or 'md'",
        description:
          'Size of this toast (padding, text and icon). The stack width comes from `provideMimiToast({ size })`.',
      },
      {
        default: 'the tone’s',
        description: 'Your own icon (a template with an `<svg>`), or `false` to show none.',
      },
      {
        description:
          '`outline` and `neutral`: only the colored icon; `solid`: tone background. In the Simple theme, `outline` tints the toast.',
      },
      { description: 'Replaces the open toast with that id.' },
      { description: 'Classes for the toast, merged with `cn()`: your classes win.' },
    ],
    service: [
      {
        description:
          'Returns the `toast` function. Call it when declaring the property: inside a method it fails with NG0203.',
      },
      {
        name: 'toast(title, options?)',
        description: 'Neutral toast, with the Inputs options. Returns its id.',
      },
      {
        description:
          'With the tone and its icon. `error` uses the danger tone and is announced with priority.',
      },
      {
        name: 'toast.promise(promise, { loading, success, error })',
        description: 'Loading while pending, then the result. Returns the same promise.',
      },
      { description: 'Closes one toast, or all without id.' },
      {
        description:
          "Options for all: position (`'bottom-right'`), duration (6000), key (`'F8'`) and size (`'md'`; width sm 288px, md 340px, lg 400px).",
      },
    ],
  },
};
