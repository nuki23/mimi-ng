import type { Translation } from '../../../i18n/translate';
import type { ICONS_ES } from './icons.es';

/** Iconos en inglés (1.0-22): solo los textos, con la forma de `icons.es.ts`. */
export const ICONS_EN: Translation<typeof ICONS_ES> = {
  group: 'Guides',
  name: 'Icons',
  lead: 'Mimi does not ship an icon library: you put your own inside each component, and it places them, sizes them and gives them the text color.',
  sections: [
    {
      title: 'Your icons, inside the component',
      blocks: [
        {
          text: 'An `<svg>` inside Button, Badge, Menu Item, Toggle Group, Tabs and the others that accept content goes where it should and takes `currentColor`. In these docs we use Lucide with `@lucide/angular`.',
        },
        {},
        {
          items: [
            'An icon next to a text is decorative: `aria-hidden="true"`.',
            'An icon-only button needs its name in `aria-label` (and, if you want it to be visible, a [Tooltip](/docs/components/tooltip)).',
          ],
        },
      ],
    },
    {
      title: 'Sizes',
      blocks: [
        {
          text: 'Each component gives the `svg` the size of its design: 16 px in Button and in the menus, 15 px in Tabs `pill`, 12 px in Badge. For another size, `class` with `[&_svg]:size-5` on the component: your class wins over its own.',
        },
      ],
    },
    {
      title: 'The components’ own icons',
      blocks: [
        {
          text: 'The arrows, the close X, the calendar or a checkbox’s check mark are written inline inside each component, with Lucide’s strokes: they depend on no package and load nothing. Since the component is yours, you can change the `svg` in its file.',
        },
      ],
    },
    {
      title: 'Other icon packages',
      blocks: [
        {
          text: 'Any package that renders an `<svg>` (or an element with the icon) works the same: Heroicons, Tabler, Phosphor, Material Symbols or your own sprite. For the component to size it, the icon has to be an `svg`; with an icon font, the size goes in `text-*`.',
        },
      ],
    },
  ],
};
