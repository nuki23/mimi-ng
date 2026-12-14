import type { Translation } from '../../../i18n/translate';
import type { THEME_ES } from './theme.es';

/** Tema en inglés (1.0-22): solo los textos, con la forma de `theme.es.ts`. */
export const THEME_EN: Translation<typeof THEME_ES> = {
  name: 'Theme',
  group: 'Get started',
  lead: 'Change the primary color, the radius and the density, see the result on real components and copy the CSS or the preset for your project.',
  intro: [
    {
      text: 'Nothing is saved: when you leave the page, the site goes back to its theme.',
    },
  ],
  sections: [
    {
      title: 'Customize',
      blocks: [{ label: 'Color, radius and density' }],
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
