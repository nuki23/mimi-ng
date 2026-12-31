import type { Translation } from '../../../i18n/translate';
import type { CUSTOMIZATION_ES } from './customization.es';

/** Personalización en inglés (1.0-22): solo los textos, con la forma de `customization.es.ts`. */
export const CUSTOMIZATION_EN: Translation<typeof CUSTOMIZATION_ES> = {
  group: 'Guides',
  name: 'Customization',
  lead: 'How to change Mimi’s look without fighting the components: the theme preset, CSS variables, sizes, dark mode and `class`.',
  sections: [
    {
      title: 'From general to specific',
      blocks: [
        {
          items: [
            'The theme: colors, radii, shadows, widths and heights for the whole app, with a preset or with CSS variables.',
            'A component: its own variables (`--mimi-button-radius`, `--mimi-table-row-height`…), in the preset or in CSS.',
            'One use: `class` on that element, or `size`.',
            'Your copy: the components are files in your project, and you can edit them.',
          ],
        },
        {
          text: 'Always start with the most general level that solves what you need: that way the change reaches every component and survives updates.',
        },
      ],
    },
    {
      title: 'The theme preset',
      blocks: [
        {
          text: 'A typed object with what you change; everything else stays as it is. `provideMimiTheme` turns it into CSS variables at startup. In [Theme](/docs/theme) you can build it with controls and copy the code.',
        },
        { label: 'app.config.ts' },
      ],
    },
    {
      title: 'CSS variables',
      blocks: [
        {
          text: 'They all start with `--mimi-`. A component’s variables carry its full name (`--mimi-button-*`, `--mimi-date-picker-*`) and cascade: a component uses its own and, if you do not define it, the general one.',
        },
        { label: 'styles.css' },
        {
          text: 'Each component page lists its variables under "API → CSS variables", with their default value and which one they inherit from.',
        },
      ],
    },
    {
      title: 'Field borders, focus and shadow',
      blocks: [
        {
          text: 'Three variables change the width of all borders, the focus width and the field shadow. By default they are `1px`, `3px` and no shadow, and nothing changes in appearance. A component’s own (`--mimi-input-border-width`, `--mimi-button-focus-ring-width`…) inherit from them.',
        },
        { label: 'styles.css' },
        {
          text: 'To remove the field shadow, write `0 0 transparent`, not `none`: it shares `box-shadow` with the focus ring, and with `none` the ring disappears.',
        },
      ],
    },
    {
      title: 'Your own primary',
      blocks: [
        {
          text: 'Change `primary` and `primaryForeground` together, in light and dark. Solid buttons, checked boxes and the selected day draw `primaryForeground` text on `primary`.',
        },
        {
          text: 'Contrast: text on `primary` needs at least 4.5:1 (WCAG 2.2 AA), and `primary` on the page background 3:1 for borders and focus. Mimi checks its palette in every test run, but it cannot check yours: measure it with a contrast checker in both modes. A light primary usually calls for dark text.',
        },
      ],
    },
    {
      title: 'Dark mode',
      blocks: [
        {
          text: 'It is the `dark` class on an ancestor (usually `<html>`). The components do not change: the tokens do. In the preset, `darkColors` and `darkShadows`; in CSS, the `.dark` block.',
        },
      ],
    },
    {
      title: 'Sizes',
      blocks: [
        {
          text: 'A single scale, `sm | md | lg`, for every component. `size` on one, or `mimiSize` on a container for all the ones inside. `mimiSize` is a directive: import `MimiSizeScope` from `@/components/ui/utils/size`; without it there is no error, and nothing happens. Each component’s measurements are in [Sizes](/docs/sizes).',
        },
      ],
    },
    {
      title: 'With class',
      blocks: [
        {
          text: 'Every component accepts `class` and merges it with its own: if both touch the same thing (the radius, the padding), yours wins. The state is in `data-*` attributes (`data-state`, `data-size`, `data-disabled`), useful with Tailwind variants.',
        },
        {},
        {
          text: 'In Combobox, Tabs and the date, time and color pickers, `class` reaches a piece inside (the field, the button, the row of tabs), not the whole element. To place them (`flex-1`, `w-full`, `col-span-2`) or hide them (`hidden`), wrap them in a `<div>` with those classes.',
        },
      ],
    },
    {
      title: 'Edit your copy',
      blocks: [
        {
          text: 'If none of the above is enough, edit the component’s file: it is yours. When updating, `ng g mimi` does not touch a component you modified (nor the ones that depend on it) and warns you; the original version stays in `.mimi/base/` for comparison.',
        },
      ],
    },
  ],
};
