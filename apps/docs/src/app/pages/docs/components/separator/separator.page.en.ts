import type { Translation } from '../../../../i18n/translate';
import type { SEPARATOR_PAGE } from './separator.page';

/** La página de Separator en inglés (1.0-22): solo los textos, con la forma de `separator.page.ts`. */
export const SEPARATOR_PAGE_EN: Translation<typeof SEPARATOR_PAGE> = {
  lead: 'A 1 px line to separate content, horizontal or vertical, purely visual or announced to screen readers.',
  purpose: 'Separates two parts of a page with a thin line',
  whenToUse: ['Sections of a form or a card', 'Items in the same row, with a vertical line'],
  whenNotToUse: [
    { when: 'Content that forms its own block' },
    { when: 'Groups of buttons in a bar: it has its own separator' },
  ],
  keywords: ['line', 'separator', 'division', 'divider', 'hr'],
  demo: {
    sentence: 'Between a heading and its text: the horizontal line spans the full container width.',
  },
  examples: {
    advanced: [
      {
        title: 'Vertical',
        sentence:
          'It takes the height of its row: the container needs `flex` and a height (here, `h-5`). Outside a flex row it is invisible.',
      },
      {
        title: 'Semantic',
        sentence:
          'With `decorative="false"` screen readers announce the line. Here it divides two groups of actions.',
      },
    ],
    custom: [
      {
        title: 'Customize with class',
        sentence:
          'An accent under a heading: thicker, short, rounded and in the primary color. Your classes win.',
      },
    ],
  },
  accessibility: {
    points: [
      'By default it is decorative (`role="none"`): screen readers do not announce it. It does not take focus.',
      'Decorative is the usual case: between titled sections, between links or inside a card, announcing it only adds noise.',
      'With `decorative="false"` it has `role="separator"` and `aria-orientation`: use it for meaningful groups that cannot be told apart otherwise.',
    ],
  },
  api: {
    inputs: [
      {
        description:
          'Direction of the line. The vertical one takes its row’s height: the container needs `flex`.',
      },
      {
        description:
          'Visual only (`role="none"`). With `false`, `role="separator"` with `aria-orientation`.',
      },
      { description: 'Your own classes, merged with `cn()`: yours win.' },
    ],
  },
};
