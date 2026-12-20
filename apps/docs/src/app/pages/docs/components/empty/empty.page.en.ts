import type { Translation } from '../../../../i18n/translate';
import type { EMPTY_PAGE } from './empty.page';

/** La página de Empty en inglés: solo los textos, con la forma de `empty.page.ts`. */
export const EMPTY_PAGE_EN: Translation<typeof EMPTY_PAGE> = {
  lead: 'Empty state for when there is nothing to show: an icon, a title, what to do and the actions to move on.',
  purpose: 'Explains why there is nothing to show and what people can do about it',
  whenToUse: [
    'A list that has no items yet',
    'A search without results, a page without permission or a loading error',
  ],
  whenNotToUse: [
    { when: 'The data is still loading' },
    { when: 'A brief message that goes away on its own' },
  ],
  keywords: ['empty state', 'no data', 'no results', 'error', 'no permission', 'welcome'],
  demo: {
    sentence: 'A project list that is still empty, with the main action and a secondary one.',
  },
  usage: {
    note: 'The parts go on your elements and are all optional: use only the ones you need.',
  },
  examples: {
    sizes: [
      {
        title: 'Sizes',
        sentence: '`sm`, `md` and `lg` change the padding, the icon circle and the text size.',
      },
    ],
    variants: [
      {
        title: 'Variants',
        sentence:
          '`plain` has no frame, for use inside a card or a panel; `dashed` draws a dashed border, like an area to fill.',
      },
    ],
    advanced: [
      {
        title: 'Empty table',
        sentence:
          'Inside a row with `colspan`, in the `@empty` block of `@for`. Press its button and the table fills up.',
      },
      {
        title: 'No search results',
        sentence:
          'Inside a `role="status"` region that always exists, so the screen reader announces it when it appears.',
      },
      {
        title: 'No permission',
        sentence:
          'Explains why nothing is shown and gives the next step: request access or go back.',
      },
    ],
    custom: [
      {
        title: 'Error while loading',
        sentence:
          'With `class` on the icon, the theme error color; `role="alert"` announces it as soon as it appears.',
      },
    ],
  },
  accessibility: {
    points: [
      'It adds no role and no focus: it is a container. The title is your heading; pick the level it needs on your page.',
      'The icon circle is decorative (`aria-hidden`): the title says what happened. A meaningful image goes with its `alt`, outside `mimiEmptyIcon`.',
      'If it appears after an action (a search, a filter), put it inside a `role="status"` region that already exists.',
      'An error the user must know about right away can use `role="alert"`.',
      'The actions are regular buttons or links: focus and keyboard are their own.',
      'If the action removes the empty state, its button goes away: move focus to the search field or the new content.',
    ],
  },
  api: {
    inputs: [
      { description: 'On `mimi-empty`: no frame or a dashed border.' },
      {
        default: "'md' (or the container’s, with mimiSize)",
        description: 'On `mimi-empty`: the padding, the icon circle and the text size.',
      },
      { description: 'On every part. Merged with `cn()`: your classes win.' },
    ],
    parts: [
      { description: 'The container: centered, in a column.' },
      { description: 'The icon circle, decorative.' },
      { description: 'The title style, on your heading.' },
      { description: 'The explanation and what to do.' },
      { description: 'The buttons, centered.' },
    ],
  },
  related: [
    { text: 'While loading, before you know whether there is data.' },
    { text: 'A table with its own no-data message.' },
  ],
};
