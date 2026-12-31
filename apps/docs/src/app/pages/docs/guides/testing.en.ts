import type { Translation } from '../../../i18n/translate';
import type { TESTING_ES } from './testing.es';

/** La guía «Pruebas» en inglés: solo los textos, con la forma de `testing.es.ts`. */
export const TESTING_EN: Translation<typeof TESTING_ES> = {
  group: 'Guides',
  name: 'Testing',
  lead: 'How to test a screen that uses Mimi with `ng test` (Vitest and jsdom): what to set up once, and how to open a Select, a confirmation and a dialog.',
  sections: [
    {
      title: 'Set up jsdom',
      blocks: [
        {
          text: 'jsdom is not a browser: it lacks `scrollIntoView`, which the lists (Select, Combobox, Command) call when the active option moves. Without it, the test prints “scrollIntoView is not a function”. Fix it once, in a setup file:',
        },
        { label: 'src/test-setup.ts' },
        { label: 'angular.json' },
        {
          text: 'jsdom does not compute sizes or positions either: to check where a panel opens or how it looks, use a real browser (for example, with Playwright).',
        },
      ],
    },
    {
      title: 'Panels: Select, menus and Popover',
      blocks: [
        {
          text: 'Panels are rendered at the end of the `<body>`: look for them in `document`, not in `fixture.nativeElement`. Find them by role (`option`, `menuitem`, `dialog`), which does not change between versions; classes may.',
        },
        { label: 'Pick in a Select' },
      ],
    },
    {
      title: 'Confirmations',
      blocks: [
        {
          text: 'The function from `injectMimiConfirm()` answers when the dialog finishes closing, and `whenStable()` does not wait for that moment. Wait for the result with `vi.waitFor`:',
        },
        { label: 'Accept a Confirm' },
      ],
    },
    {
      title: 'The content of a dialog',
      blocks: [
        {
          text: 'A component that uses Dialog pieces (`mimiDialogTitle`, `mimiDialogClose`) cannot be created on its own: Angular answers “No provider found for `MimiDialogRef`” (NG0201). Create it inside an open dialog:',
        },
        { label: 'An open dialog' },
      ],
    },
  ],
};
