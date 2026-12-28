import type { Translation } from '../../../i18n/translate';
import type { ACCESSIBILITY_ES } from './accessibility.es';

/** Accesibilidad en inglés (1.0-22): solo los textos, con la forma de `accessibility.es.ts`. */
export const ACCESSIBILITY_EN: Translation<typeof ACCESSIBILITY_ES> = {
  group: 'Guides',
  name: 'Accessibility',
  lead: 'Partial statement: the accessibility level Mimi aims for, what is checked on every change and what is not, the known limits and how to report a problem.',
  sections: [
    {
      title: 'Goal',
      blocks: [
        {
          text: 'WCAG 2.2, level AA, in every component and Block, with the WAI-ARIA Authoring Practices Guide (APG) patterns for keyboard and roles.',
        },
        {
          text: 'Partial statement (version 0.9.0, December 2, 2026): it covers what is checked on every change, but not yet testing with screen readers and real phones. Read the known limitations, below. It will be completed before 0.9.9.',
        },
        {
          text: 'Mimi gives you accessible components, but your app’s accessibility also depends on how you use them: the names (`aria-label` or a label), the page order, your colors and your texts.',
        },
      ],
    },
    {
      title: 'What it meets',
      blocks: [
        {
          items: [
            'Keyboard: everything works without a mouse, with the APG keys of each pattern (arrows, Home, End, Escape, letters in lists). When a panel closes, focus returns to its trigger (checked in the tests).',
            'Visible focus: on buttons and controls, a 2 px outline in the ring color, only with the keyboard; on fields (Input, Select and the rest), the border in the ring color and a 3 px halo, also with the mouse.',
            'Roles, states and names: each control has its role (`switch`, `checkbox`, `combobox`, `grid`…), its states (`aria-checked`, `aria-expanded`, `aria-invalid`) and a name that includes what is visible (2.5.3).',
            'Contrast: the default palette meets 4.5:1 for text and 3:1 for the focus ring and the field border (also on hover), in light and dark (a test computes it). If you change the colors, the contrast is up to you ([Customization](/docs/customization)).',
            'For touch, `md` controls are 44 px tall, fields use 16 px text or larger (with less, the iPhone zooms the page), and icon buttons, checkboxes and close buttons have a 44 × 44 area; `sm` controls meet the 24 px minimum (2.5.8).',
            'Reduced motion: with `prefers-reduced-motion`, animations are removed, replaced by a fade or, in loading indicators, turned into a pulse.',
            'Forms: the error is announced, linked to the field (`aria-describedby`) and does not rely on color alone.',
            'Announced texts in English and Spanish, and replaceable (the `provideMimi…Text` functions).',
          ],
        },
      ],
    },
    {
      title: 'How it is checked',
      blocks: [
        {
          table: {
            label: 'How accessibility is checked',
            columns: ['What', 'How', 'When'],
            rows: [
              [
                'Automated rules',
                'axe-core on every page of the site (desktop Chromium and emulated Android) and with the panels open (the three browsers and the two emulated phones)',
                'On every change (CI)',
              ],
              [
                'Keyboard, roles and announcements',
                'Tests for each component: the APG keys, the ARIA attributes and the announced texts',
                'On every change (CI)',
              ],
              [
                'Contrast',
                'A test computes the contrast of each text and background pair in the theme and of the focus ring, in light and dark',
                'On every change (CI)',
              ],
              [
                'Touch areas and small screens',
                'Playwright at 360 px: nothing overflows the screen and the touch area of small controls is measured',
                'On every change (CI)',
              ],
              [
                'Review against the APG',
                'Component by component, reading the code and testing in the browser',
                'On every version',
              ],
              [
                'Screen readers and real phones',
                'NVDA, VoiceOver and TalkBack',
                'Not yet: before 0.9.9',
              ],
            ],
          },
        },
      ],
    },
    {
      title: 'Known limitations',
      blocks: [
        {
          items: [
            'With a real screen reader there was only one general test with NVDA on the Select page, nothing systematic: the announcements are checked in the code, not by ear.',
            '[Date Picker](/docs/components/date-picker) and [Date Range](/docs/components/date-range): the date is picked in the calendar (with the APG keyboard), not typed.',
            'On the phone, a floating panel does not reposition when the virtual keyboard covers part of the screen; sheets do.',
            '[Color Picker](/docs/components/color-picker): the area is two sliders (saturation and brightness) in the same place; with touch and a screen reader, you reach both by swiping.',
            '[Tree](/docs/components/tree): the description (`aria-describedby`) is on the tree, not on each item.',
            '[Confirm](/docs/components/confirm) with an action that fails: the dialog stays open, but saying what failed is up to your app (for example, with a Toast).',
            '[Data Table](/docs/components/data-table) is a native table, not a grid: cells with controls are traversed with Tab.',
          ],
        },
      ],
    },
    {
      title: 'How to report a problem',
      blocks: [
        {
          text: 'Open an issue in Mimi’s GitHub repository (`nuki23/mimi-ng`) starting with "Accessibility:". A problem that prevents using a component with the keyboard or a screen reader is treated as a severe bug, also after 1.0. It helps a lot to include:',
        },
        { label: 'Issue template' },
      ],
    },
  ],
};
