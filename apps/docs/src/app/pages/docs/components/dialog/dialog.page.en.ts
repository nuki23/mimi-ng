import type { Translation } from '../../../../i18n/translate';
import type { DIALOG_PAGE } from './dialog.page';

/** La página de Dialog en inglés (1.0-22): solo los textos, con la forma de `dialog.page.ts`. */
export const DIALOG_PAGE_EN: Translation<typeof DIALOG_PAGE> = {
  lead: 'A modal window to edit something or ask for a decision without leaving the page, in your template or opening your component.',
  purpose: 'Opens a window on top of the page for a short task, and blocks the rest',
  whenToUse: [
    'Creating or editing something with a few fields, without leaving the page',
    'A decision that needs context or your own content',
  ],
  whenNotToUse: [
    { when: 'A simple yes or no' },
    { when: 'A long form or a detail view, at one side of the screen' },
    { when: 'Something brief next to a button, without blocking the page' },
    { when: 'A message that needs no answer' },
  ],
  keywords: ['modal', 'window', 'dialog', 'overlay', 'popup', 'edit'],
  demo: {
    sentence:
      'The service opens `AskNameDialog` with the name input; on save, the page gets the new one.',
  },
  usage: {
    note: 'Your component opens inside the panel and `afterClosed()` delivers its result. The options also work as `<mimi-dialog>` inputs.',
  },
  examples: {
    sizes: [
      {
        title: 'Sizes and options',
        sentence:
          'The same content with `size` (sm 360px, md 420px, lg 560px), `maxWidth`, `panelClass` and `chrome: none`, without the X or padding.',
      },
    ],
    advanced: [
      {
        title: 'In the template: <mimi-dialog>',
        sentence:
          'For small cases, content lives in your template with your signals. On open, focus goes to the first field; on close, back to the button.',
      },
      {
        title: 'Form inside',
        sentence:
          'The `<form>` wraps the body and footer and closes only if valid. Escape closes the Select panel first.',
      },
      {
        title: 'No closing on outside click',
        sentence:
          '`disableClose` turns off Escape and the backdrop click (separately: `closeOnEscape` and `closeOnBackdropClick`). The X still closes.',
      },
      {
        title: 'Long content',
        sentence:
          'Scrolling stays in `mimi-dialog-body`: the header and footer do not move, nor does the page behind.',
      },
      {
        title: 'From a menu',
        sentence:
          'Without `mimiDialogTrigger`: a Dropdown Menu item opens it with `[(open)]`. On close, focus returns to the menu button.',
      },
    ],
    custom: [
      {
        title: 'Customize with class',
        sentence:
          '`width`, `maxWidth` and `class` go to the panel. Parts also accept their `class`.',
      },
    ],
  },
  accessibility: {
    points: [
      'On open, focus goes to the first focusable element of the content (the X is the last); with `autoFocus` you pick another.',
      'Tab and Shift+Tab cycle only through the dialog and Escape closes it. On close, focus returns to whoever opened it.',
      '`role="dialog"` with `aria-modal`, named by the title and described by the description; the rest of the page is hidden from the screen reader.',
      'Without `mimiDialogTitle`, give an `aria-label` (or `ariaLabel` when opening it): in development, an unnamed dialog warns in the console.',
      'The page behind does not scroll while the dialog is open.',
      'With reduced motion, no animation.',
    ],
    more: [
      'With one dialog on top of another, screen readers only see the top one; when it closes, the one below comes back with focus.',
    ],
  },
  api: {
    inputs: [
      { description: 'In the template: opens and closes the dialog, with `[(open)]`.' },
      {
        description:
          'Width: sm 360px, md 420px or lg 560px, never wider than the screen. `width` and `maxWidth` win.',
      },
      { description: 'Panel width (any CSS value). By default, `--mimi-dialog-width`.' },
      { description: 'Maximum width. Never exceeds the screen width minus 32px.' },
      {
        default: '24px (16px on sm)',
        description: 'Side padding of the header, body and footer (`--mimi-dialog-padding`).',
      },
      {
        description:
          '`none`: the content is the whole panel, no X or padding; explicit `closeButton` and `padding` win. Only with the service.',
      },
      {
        description: 'Data for the content: `inject(MIMI_DIALOG_DATA)`. Only with the service.',
      },
      {
        description: 'The input values of the component you open. Only with the service.',
      },
      {
        description:
          'Panel classes, merged with `cn()`: yours win. `panelClass`, only with the service; if you give both, `class` wins.',
      },
      { description: 'Escape closes.' },
      { description: 'A backdrop click closes.' },
      { description: 'Shortcut: neither Escape nor a backdrop click closes. The X still works.' },
      {
        description: 'The X. Hide it only in confirmations that have their own exit buttons.',
      },
      {
        name: 'ariaLabel (aria-label in the template)',
        description: 'Accessible name, if the content has no `mimiDialogTitle`.',
      },
      {
        description: 'Where focus goes on open: the first focusable, the panel or a selector.',
      },
      { description: '`alertdialog` for an interrupting confirmation. Only with the service.' },
      {
        default: 'the app’s',
        description: 'Injector for the content. Only with the service.',
      },
    ],
    outputs: [
      { description: 'In the template: the dialog opened or closed (`[(open)]`).' },
      { description: 'In the template: the dialog closed, with its result.' },
    ],
    parts: [
      {
        description:
          'The template dialog, with `[(open)]` and the options. Its `class` goes to the panel.',
      },
      { description: 'The button that opens it (optional).' },
      { description: 'The content. Created on open and destroyed on close.' },
      { description: 'Header, with room for the X on the right.' },
      { description: 'The title (in an `<h2>`): gives the dialog its accessible name.' },
      { description: 'The description (`aria-describedby`).' },
      { description: 'The body. If the content does not fit, scrolling stays here.' },
      { description: 'The footer, with the actions on the right.' },
      { description: 'Closes on click. With a value, that is the result.' },
    ],
    service: [
      {
        name: 'MimiDialogService.open(content, options?)',
        description:
          'Opens a component or a `TemplateRef` with the options from Inputs and returns its reference.',
      },
      { description: 'Closes all open dialogs.' },
      {
        name: 'MimiDialogRef.close(result?)',
        description: 'Closes the dialog, with an optional result.',
      },
      {
        description:
          'Emits once, with the result, after the dialog has closed (`undefined` if cancelled).',
      },
      {
        description: 'The result as a signal: `undefined` until it closes with a result.',
      },
      {
        description:
          'When `true`, neither Escape, the backdrop nor `closeAll()` close it; `close()` does. Read at that moment.',
      },
      {
        description: 'The options’ `data`, inside the content: `inject(MIMI_DIALOG_DATA)`.',
      },
    ],
  },
};
