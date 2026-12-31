import type { Translation } from '../../../i18n/translate';
import type { COMPATIBILITY_ES } from './compatibility.es';

/** Compatibilidad en inglés (1.0-22): solo los textos, con la forma de `compatibility.es.ts`. */
export const COMPATIBILITY_EN: Translation<typeof COMPATIBILITY_ES> = {
  group: 'Guides',
  name: 'Compatibility',
  lead: 'Which versions of Angular, Tailwind CSS and Node Mimi needs, which browsers and screen readers it is tested on, and what is not checked yet.',
  sections: [
    {
      title: 'Requirements',
      blocks: [
        {
          table: {
            label: 'Requirements',
            columns: ['What', 'Version', 'Notes'],
            rows: [
              [
                'Angular',
                '22.3 or later',
                '`ng add` checks it before touching anything. With an earlier one, `required` and `updateOn` do not work in custom controls, such as Select. The components do not depend on Zone.js (they are tested in an app without it); there are no tests with Zone.js.',
              ],
              [
                '`@angular/cdk` and `@angular/aria`',
                '22.3.2 or later',
                'Earlier ones have known bugs with the components: `ng g mimi` warns you and gives you the `ng update`.',
              ],
              [
                'Tailwind CSS',
                '4 (preferably 4.1 or later)',
                'It works with 4.0, but it cannot exclude `.mimi/base/` and generates extra CSS.',
              ],
              [
                'Node',
                '^22.22.3, ^24.15.0 or 26 and later',
                'The ones Angular 22 supports. The CI uses 24.18.0.',
              ],
              [
                'Package manager',
                'npm, pnpm or Yarn (classic)',
                'All three are tested in a new project (CI). Bun is detected too, but there are no tests with it.',
              ],
            ],
          },
        },
      ],
    },
    {
      title: 'Which Angular versions are supported',
      blocks: [
        {
          items: [
            'Each Mimi version is tested with the current major version of Angular: today, 22, from 22.3. Once a week, the components are also tested with its latest minor.',
            'When the next Angular major comes out, a minor Mimi version adopts it (for example, from 1.2 to 1.3), with all its tests passing on it. Until then, it may work, but it is not checked.',
            'Earlier majors are not tested. Since the components are yours, you can adapt them, but `ng add` requires 22.3.',
          ],
        },
      ],
    },
    {
      title: 'Browsers',
      blocks: [
        {
          text: 'Every change goes through Playwright 1.65 against the built site: the pages of every component with axe, panel keyboard handling, sheets on the phone and touch areas.',
        },
        {
          table: {
            label: 'Browsers tested',
            columns: ['Browser', 'How', 'When'],
            rows: [
              [
                'Chromium (the engine of Chrome and Edge)',
                'Desktop, 1280 px',
                'On every change (CI)',
              ],
              ['Firefox', 'Desktop, 1280 px', 'On every change (CI)'],
              ['Safari (WebKit)', 'Desktop, 1280 px', 'On every change (CI)'],
              ['Chrome on Android', 'Emulated (Pixel 7, 360 px, touch)', 'On every change (CI)'],
              ['Safari on iPhone', 'Emulated (iPhone 13, 360 px, touch)', 'On every change (CI)'],
              ['Real phones', '—', 'Not checked yet'],
            ],
          },
        },
        {
          text: 'The minimum is the stricter of Angular 22 and Tailwind CSS 4: Chrome and Edge 119, Safari 17 and Firefox 128, or later. The theme colors use `oklch()` and `color-mix()`, which earlier browsers do not understand.',
        },
      ],
    },
    {
      title: 'Screen readers',
      blocks: [
        {
          text: 'No screen reader has been tested systematically yet (only one general test with NVDA on the Select page). What is tested on every change is the roles, the ARIA states, the keyboard and the announced texts, and axe on every page: it is necessary, but it does not replace a real screen reader.',
        },
        {
          table: {
            label: 'Screen readers',
            columns: ['Screen reader', 'With', 'Status'],
            rows: [
              ['NVDA', 'Firefox and Chrome on Windows', 'Pending'],
              ['VoiceOver', 'Safari on macOS and iOS', 'Pending'],
              ['TalkBack', 'Chrome on Android', 'Pending'],
              ['JAWS and Narrator', '—', 'No plans for now'],
            ],
          },
        },
        {
          text: 'What each component meets and how it is checked, in [Accessibility](/docs/accessibility).',
        },
      ],
    },
    {
      title: 'Server-side rendering (SSR)',
      blocks: [
        {
          text: 'It works with `@angular/ssr` and hydration, with nothing to configure. On every change, an app with a server opens every example and the Blocks at 1280 and 390 px: no server errors, no hydration warnings and the content already in the HTML, including that of the selected tab in Tabs.',
        },
        {
          items: [
            'Data Table: the server does not know the width and sends the whole table. On a phone it turns into cards on hydration, and the change is visible.',
            'Command: the list appears on hydration. The other panels (Select, Dialog, Popover…) are created when opened.',
            'Pagination: the page size picker arrives drawn and works after hydration.',
            'Password: the meter appears on hydration.',
            'Loading: if it is already active, the browser adds the overlay; the content underneath does arrive.',
            'The saved mode (light or dark) lives in the browser: the server does not know it.',
          ],
        },
      ],
    },
    {
      title: 'Not checked',
      blocks: [
        {
          items: [
            'Right to left (RTL): the keyboard of Slider, Tabs, Toggle Group, Toolbar, Tree and Sortable List and the Data Table are tested in RTL; the rest, without a test of their own.',
            'More than one application with its own components folder in the same workspace: one configuration per workspace only.',
          ],
        },
      ],
    },
  ],
};
