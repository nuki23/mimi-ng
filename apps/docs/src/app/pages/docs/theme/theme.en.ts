import type { Translation } from '../../../i18n/translate';
import type { THEME_ES } from './theme.es';

/** Tema en inglés (1.0-22): solo los textos, con la forma de `theme.es.ts`. */
export const THEME_EN: Translation<typeof THEME_ES> = {
  name: 'Theme',
  group: 'Get started',
  lead: 'Pick one of the six themes or change the primary color, the radius and the density, see the result on real components and take it to your project.',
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
          text: 'Nube, Tinta and Pop have their own fonts. Mimi does not install them: the command tells you which ones and how to add them. Without them you see the system font. If you prefer the `.css`, import it after `theme-base.css` instead of using `provideMimiTheme()`.',
        },
      ],
    },
    {
      title: 'Customize',
      blocks: [
        {
          text: 'What you change here is not saved: when you leave the page, the site goes back to its theme.',
        },
        { label: 'Color, radius and density' },
      ],
    },
    {
      title: 'Preview',
      blocks: [{ label: 'Components with the theme' }],
    },
    {
      title: 'Export',
      blocks: [
        {
          text: 'The preset goes in `app.config.ts` with `provideMimiTheme()`; the CSS, in your `styles.css`, after `theme-base.css`. Use one of the two.',
        },
        { label: 'The theme preset and CSS' },
      ],
    },
  ],
};
