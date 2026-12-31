import type { Translation } from '../../../i18n/translate';
import { SIZE_COMPONENTS, SIZE_SCALE } from './sizes.data';
import type { SIZES_ES } from './sizes.es';

/** «Qué es» de cada variable de la escala, en inglés, por variable (`sizes.data.ts`). */
const SCALE_WHAT_EN: Readonly<Record<string, string>> = {
  'size-height': 'Control height',
  'size-px': 'Horizontal padding',
  'size-text': 'Text size',
  'size-icon': 'Icon',
  'size-gap': 'Gap between icon and text',
};

/** «Qué cambia» de cada componente, en inglés, por componente (`sizes.data.ts`). */
const COMPONENT_CHANGES_EN: Readonly<Record<string, string>> = {
  'Button, Input, Input Group, Textarea, Select, Combobox, Number Input, Password, Input Mask, Tags Input, Date Picker, Date Range, Time Picker, Color Picker':
    'Height 34 / 44 / 50 px (Textarea, its minimum height): they line up to the pixel. Text of 13.5 / 14.5 / 16 px. Button also changes the padding (14 / 18 / 24 px).',
  Avatar: 'Diameter 32 / 40 / 56 px and the initials’ text.',
  Switch: 'Track 32×18 / 38×22 / 44×26 px.',
  Checkbox: 'Box 18 / 22 / 26 px.',
  Badge: 'Height 18 / 22 / 26 px, padding and text (11 / 12 / 12 px).',
  Chip: 'Height 22 / 26 / 30 px and text 12 / 13 / 14 px. Inside a Combobox or Tags Input it takes their size.',
  Tabs: 'Height 34 / 44 / 50 px, like a field; pill tab 24 / 34 / 40 px.',
  'Toggle Group':
    'Height 34 / 44 / 50 px, like a field; button 24 / 34 / 40 px, padding and text (12.5 / 13.5 / 13.5 px).',
  'Pagination, Progress':
    'Pagination: height 34 / 44 / 50 px, like a field; button 24 / 34 / 40 px and icon 16 / 18 / 20 px (in the Data Table footer, `sm`). Progress: 4 / 8 / 12 px bar and 44 / 76 / 96 px circle.',
  Toast:
    'Width 288 / 340 / 400 px and minimum height. `provideMimiToast({ size })` for all, `size` per toast.',
  Dialog: 'Width 360 / 420 / 560 px (`size` in `service.open` and in `mimi-dialog`).',
  Confirm:
    'The Dialog widths, with `sm` by default (`size` in the options). `--mimi-confirm-width` wins if you define it.',
  Card: 'Padding of the parts 16 / 24 / 32 px and gap between them 12 / 16 / 20 px; the controls inside take the same size.',
  'Input OTP': 'Box 34 / 44 / 50 px, like a field; text 16 / 18 / 20 px and gap 6 / 8 / 10 px.',
  'File Upload':
    'Zone: minimum height 136 / 176 / 216 px, padding 12 / 16 / 24 px, icon 40 / 48 / 56 px and texts (title 13.5 / 14.5 / 16 px, help 12 / 12.5 / 13.5 px). The file list does not change.',
  Slider: 'Track 4 / 8 / 8 px and thumb 16 / 24 / 24 px.',
  Rating: 'Star 16 / 20 / 24 px.',
  Toolbar: 'Height 34 / 44 / 50 px, like a field; button 24 / 34 / 40 px and icon 16 / 18 / 20 px.',
  'Calendar, Date Picker, Date Range':
    'Day cell 32 / 36 / 40 px and navigation buttons 28 / 30 / 34 px.',
  'Dropdown Menu, Context Menu': 'Item height 34 / 40 / 46 px and text 13.5 / 14.5 / 16 px.',
  'Select, Combobox, Time Picker, Date Range':
    'In their list: option, search box and preset height 34 / 40 / 46 px, text 13.5 / 14.5 / 16 px and icon 14 / 16 / 18 px. In the phone sheet, at least 44 px.',
  Command: 'Search box 34 / 44 / 50 px, item 34 / 40 / 46 px and text 13.5 / 14.5 / 16 px.',
  Tree: 'Row 34 / 40 / 46 px and text 13 / 14 / 15.5 px.',
  Sidebar: 'Item 34 / 40 / 46 px, text 13 / 14 / 15.5 px and collapsed width 55 / 61 / 67 px.',
  'Sortable List': 'Minimum item height 44 / 56 / 68 px and spacing 6 / 8 / 10 px.',
  'Data Table':
    '`size` sets the base: text (12 / 13 / 14 px), controls and row height (34 / 42 / 50 px) and header height (32 / 38 / 44 px). `density` only adjusts the padding on that base: `compact` takes 4px off the row (2px off the header) and `comfortable` adds 8px (4px).',
  Table:
    '`size` on `mimiTable`: row height (34 / 42 / 50 px) and header height (32 / 38 / 44 px), like Data Table.',
  Loading: 'Ring 20 / 28 / 40 px and text 12 / 14 / 16 px (`mimiBlockSize` or `size` in `show()`).',
  Tooltip:
    'Text 11.5 / 12.5 / 13.5 px and padding. It takes the size of the trigger’s container; `mimiTooltipSize` sets it.',
  Popover: 'Width 260 / 300 / 360 px.',
  Accordion:
    'Header 44 / 52 / 60 px, padding 12 / 16 / 20 px, title 13.5 / 14.5 / 16 px and content 13 / 13.5 / 15 px.',
  Stepper:
    'Circle 28 / 32 / 40 px, number 12 / 13 / 15 px, title 12.5 / 13 / 15 px and text below 11 / 11.5 / 13 px.',
  Empty:
    'Padding 24 / 32 / 48 px, icon circle 36 / 44 / 52 px, title 15 / 16 / 18 px and text 13 / 14 / 15 px.',
  'Radio Group': 'Circle 18 / 22 / 26 px (the Checkbox one) and text 13 / 14 / 15 px.',
};

/** Tamaños en inglés (1.0-22): solo los textos, con la forma de `sizes.es.ts`. */
export const SIZES_EN: Translation<typeof SIZES_ES> = {
  name: 'Sizes',
  group: 'Guides',
  lead: 'A single scale, `sm | md | lg`, for every component: it lives in the theme and each component reads its measurements from there. `md` is the default.',
  sections: [
    {
      title: 'How to set it',
      blocks: [
        {},
        {
          items: [
            'Without `size`, a control does not write `data-size`: `md` is in the theme and the control inherits, through the CSS cascade, the size of the nearest container.',
            'A control’s own `size` wins over the container’s.',
            'What renders in a floating panel (menus, Popover, Tooltip, a Date Picker’s Calendar) takes the size of its trigger, even though the panel lives outside it.',
          ],
        },
        { title: 'Live' },
        { label: 'The controls in sm, md and lg' },
        { title: 'Change a measurement in one area' },
        {
          text: 'A measurement token (`--mimi-button-height`, `--mimi-input-height`…) changed in `:root` reaches everything. To change it in one area only, put the token on a container with `data-size` (or `mimiSize`): there the theme recalculates the measurements with that area’s value.',
        },
        {
          text: 'Without `data-size`, the change does not reach the controls inside (the measurements already come calculated from `:root`). In `sm` and `lg`, the token has the suffix: `--mimi-button-height-sm`.',
        },
      ],
    },
    {
      title: 'The scale',
      blocks: [
        {
          text: 'They are the `--mimi-size-*` variables in `theme-base.css`, declared per `[data-size]`. Each component derives its own from them. These are the measurements of the Mimi theme; the Simple theme keeps those of 0.9.',
        },
        {
          table: {
            label: 'The scale',
            columns: ['Variable', 'What it is', 'sm', 'md', 'lg'],
            rows: SIZE_SCALE.map((r) => [
              `\`--mimi-${r.variable}\``,
              SCALE_WHAT_EN[r.variable] ?? r.what,
              `\`${r.sm}\``,
              `\`${r.md}\``,
              `\`${r.lg}\``,
            ]),
          },
        },
      ],
    },
    {
      title: 'What changes in each component',
      blocks: [
        {
          table: {
            label: 'Components',
            columns: ['Component', 'What changes (sm / md / lg)'],
            rows: SIZE_COMPONENTS.map((r) => [
              r.component,
              COMPONENT_CHANGES_EN[r.component] ?? r.changes,
            ]),
          },
        },
      ],
    },
  ],
};
