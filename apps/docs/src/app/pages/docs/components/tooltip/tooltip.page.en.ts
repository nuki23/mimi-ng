import type { Translation } from '../../../../i18n/translate';
import type { TOOLTIP_PAGE } from './tooltip.page';

/** La página de Tooltip en inglés (1.0-22): solo los textos, con la forma de `tooltip.page.ts`. */
export const TOOLTIP_PAGE_EN: Translation<typeof TOOLTIP_PAGE> = {
  lead: 'Short text that appears when you hover or reach an element with the keyboard, using the `mimiTooltip` attribute.',
  purpose: 'Clarifies an element with a short sentence, on hover or on focus',
  whenToUse: [
    'The name of an icon-only button, with its shortcut',
    'An extra detail that people can do without',
  ],
  whenNotToUse: [
    { when: 'Content with links, buttons or fields' },
    { when: 'The help needed to fill in a field' },
    { when: 'The result of an action' },
  ],
  keywords: ['help', 'hint', 'hover', 'pop-up text', 'shortcut', 'tip'],
  demo: {
    sentence: 'Hover or reach it with Tab. Escape closes it.',
  },
  usage: {
    note: 'Text only: it disappears when the pointer or focus leaves. For interactive content, [Popover](/docs/components/popover).',
  },
  examples: {
    sizes: [
      {
        title: 'Sizes',
        sentence:
          'It takes the size of the element’s container; `mimiTooltipSize` sets it. The text (11.5, 12.5 and 13.5 px) and padding change.',
      },
    ],
    states: [
      {
        title: 'Disabled',
        sentence:
          '`mimiTooltipDisabled` disables it. To explain a disabled button, the tooltip goes on a focusable wrapper: the button gets neither pointer nor focus.',
      },
    ],
    advanced: [
      {
        title: 'Positions',
        sentence:
          '`mimiTooltipSide` picks the side (top by default) and `mimiTooltipAlign`, the alignment. If it doesn’t fit, it flips.',
      },
      {
        title: 'On an icon button',
        sentence:
          'The button’s name goes in `aria-label`. If the tooltip matches it, it is not added as a description, so it is not read twice.',
      },
      {
        title: 'Row of buttons',
        sentence:
          'After the first tooltip, the next ones open without delay if another closed less than 300 ms ago.',
      },
      {
        title: 'With a delay',
        sentence:
          'Default wait: 300 ms (`--mimi-tooltip-delay`, in the theme); `mimiTooltipDelay` changes it per tooltip.',
      },
    ],
  },
  accessibility: {
    points: [
      'It opens on hover and on keyboard focus, not on click. Escape closes it without moving focus.',
      'It has `role="tooltip"` and, while visible, the element announces it with `aria-describedby`.',
      'If the text is already in the element’s name (`aria-label` or `aria-labelledby`), it is not repeated as a description.',
      'You can move the pointer onto the tooltip without it closing (WCAG 1.4.13).',
      'It is not shown on touch screens: do not put essential information there. On an icon button, the name goes in `aria-label`.',
      'With reduced motion, it appears and disappears without animation.',
    ],
    more: [
      'The `mimiTooltipShortcut` shortcut also goes in `aria-keyshortcuts`, unless you set your own.',
      'On a touch screen with a keyboard attached, it does appear when you reach it with Tab.',
      'A long press does not open it: it would clash with the system menu and selection.',
    ],
  },
  api: {
    inputs: [
      { description: 'The text. If empty, it is hidden. Text only: nothing interactive.' },
      {
        description: 'Preferred side. If it doesn’t fit: the opposite, then the other two.',
      },
      { description: 'Alignment with the element.' },
      { description: 'Opening delay, in ms. Without it, the theme variable is used.' },
      { description: 'Hides it.' },
      { description: 'Keyboard shortcut, in monospace (for example ⌘C).' },
      { description: 'Arrow toward the element. Decorative: `aria-hidden`.' },
      {
        default: "the nearest [data-size]’s, or 'md'",
        description: 'Tooltip size. Without it, it takes the container’s, from `mimiSize`.',
      },
      {
        description:
          'Classes for the tooltip, merged with `cn()`: yours win. The element’s `class` belongs to the element itself.',
      },
    ],
  },
};
