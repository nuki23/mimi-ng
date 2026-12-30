import type { Translation } from '../../../../i18n/translate';
import type { PROGRESS_PAGE } from './progress.page';

/** La página de Progress en inglés (1.0-22): solo los textos, con la forma de `progress.page.ts`. */
export const PROGRESS_PAGE_EN: Translation<typeof PROGRESS_PAGE> = {
  lead: 'Indicator of a task’s progress, determinate or indeterminate, as a bar or a circle and in five tones.',
  purpose: 'Shows how far a task has gone or how much of a limit has been used',
  whenToUse: [
    'An upload, an export or an import',
    'The used space of a plan or a goal, as a bar or a circle',
  ],
  whenNotToUse: [
    { when: 'Content that is loading and whose shape is known' },
    { when: 'Named steps that people go through' },
    { when: 'A value that people change' },
  ],
  keywords: ['progress', 'progress bar', 'percentage', 'circle', 'quota', 'upload'],
  demo: {
    sentence:
      'An upload: the text and percentage are yours, and the bar takes them as its name with `aria-labelledby`. Try the buttons.',
  },
  usage: {
    note: 'Needs a name: `aria-label` or `aria-labelledby`. No `value` means indeterminate.',
  },
  examples: {
    sizes: [
      {
        title: 'Sizes',
        sentence:
          '`sm`, `md` (the default) and `lg`: the bar is 4, 8 or 12 px tall; the circle, 44, 76 or 96 px.',
      },
    ],
    variants: [
      {
        title: 'Tones',
        sentence:
          '`tone` picks the color of the filled part: `primary`, `success`, `warning`, `info` or `danger`.',
      },
    ],
    states: [
      {
        title: 'Indeterminate',
        sentence:
          'Without `value`, a segment crosses the bar. With "reduce motion", the whole bar stays still and lighter.',
      },
    ],
    advanced: [
      {
        title: 'Circle',
        sentence:
          '`shape="circle"` shows the value inside; `size="sm"` is 44 px. Indeterminate spins (with "reduce motion", it does not).',
      },
    ],
    custom: [
      {
        title: 'Customize with class',
        sentence:
          '`class` goes to the element with the role (track or circle) and wins. With `max`, any scale: 7 of 12.',
      },
    ],
  },
  accessibility: {
    points: [
      '`role="progressbar"` with `aria-valuemin`, `aria-valuemax` and, if determinate, `aria-valuenow`; the indeterminate one has `aria-busy="true"`.',
      'It does not take focus. In development it warns if it has neither `aria-label` nor `aria-labelledby`.',
      'It does not announce changes: the screen reader reads the value when it reaches the bar. If the task finishes or fails, announce it yourself, for example with a [Toast](/docs/components/toast).',
      'With "reduce motion" nothing is animated: neither the indeterminate one nor the progress.',
    ],
  },
  api: {
    inputs: [
      { description: 'Bar name (required: in development it warns if missing).' },
      {
        description:
          'The progress, between 0 and `max` (clamped). No value or `null`: indeterminate.',
      },
      { description: 'The total. An invalid value (0 or negative) counts as 100.' },
      { description: 'Color of the filled part.' },
      { description: 'Bar or circle (the circle shows the value inside).' },
      {
        description:
          'Circle: 44, 76 or 96 px. Bar: 4, 8 or 12 px. Without it, that of a `[mimiSize]` above.',
      },
      {
        description:
          'Classes for the element with the role (track or circle), merged with `cn()`: your classes win.',
      },
    ],
  },
};
