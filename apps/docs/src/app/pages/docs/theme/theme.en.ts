import type { Translation } from '../../../i18n/translate';
import type { THEME_ES } from './theme.es';

/** Tema en inglés (1.0-22): solo los textos, con la forma de `theme.es.ts`. */
export const THEME_EN: Translation<typeof THEME_ES> = {
  name: 'Theme',
  group: 'Get started',
  lead: 'Pick one of the six Mimi themes, or create your own in the editor: see it on real components and take it to your project.',
  sections: [
    {
      title: 'The Mimi themes',
      blocks: [
        {
          text: '"Use" changes the theme of this site, like the Theme menu in the header. In your project, Mimi is on by default; you add the others with their command.',
        },
        {
          label: 'The six themes',
          markdown: [
            {
              table: {
                label: 'The Mimi themes, what each one looks like and its command',
                columns: ['Theme', 'What it looks like', 'Command'],
                rows: [
                  ['Mimi', 'Light that follows the mouse, and pills', 'On by default'],
                  [
                    'Mono',
                    'Mimi without color: the light and the motion stay',
                    '`ng g mimi-theme mono`',
                  ],
                  ['Simple', 'Flat, no effects', '`ng g mimi-theme simple`'],
                  ['Nube', 'Colored shadows; the buttons lift', '`ng g mimi-theme nube`'],
                  ['Tinta', 'Paper and lines; nothing moves', '`ng g mimi-theme tinta`'],
                  ['Pop', 'Black border, hard shadow and color', '`ng g mimi-theme pop`'],
                ],
              },
            },
          ],
        },
        {
          text: 'The command copies the theme to `components/ui/theme/` (Mono and Simple are already there) and tells you what to put in `app.config.ts`. For example, Nube:',
        },
        { label: 'app.config.ts' },
        {
          text: 'Nube, Tinta and Pop have their own fonts. Mimi does not install them: the command tells you which ones and how to add them. Without them you see the system font. If you prefer a `.css`, download it from this page ("Download .css", on each theme; the command does not create it) and import it after `theme-base.css` instead of using `provideMimiTheme()`.',
        },
      ],
    },
    {
      title: 'Create your own',
      blocks: [
        {
          text: 'The editor starts from one of the six themes: change what you want, see it on real components and copy only what changed. It does not touch the theme of this site.',
        },
        {
          label: 'The theme editor',
          markdown: [{ label: 'Editor', links: [{ label: 'Open the theme editor' }] }],
        },
        {
          text: 'The preset goes in `app.config.ts` with `provideMimiTheme()`; the CSS, in your `styles.css`, after `theme-base.css`. Use one of the two.',
        },
      ],
    },
    {
      title: 'Change the theme live',
      blocks: [
        {
          text: 'For a theme menu in your app, call `applyMimiTheme()` with the preset: it replaces the one `provideMimiTheme()` set, without reloading. It does not save the choice: save it yourself and apply it again on startup.',
        },
        { label: 'theme-menu.ts' },
        {
          text: 'If your content security policy (CSP) needs a `nonce`, pass it as the third argument: `inject(CSP_NONCE)`. Dark mode is separate: the `dark` class ([Customization](/docs/customization)).',
        },
      ],
    },
  ],
};
