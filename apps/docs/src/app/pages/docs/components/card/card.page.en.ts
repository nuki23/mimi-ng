import type { Translation } from '../../../../i18n/translate';
import type { CARD_PAGE } from './card.page';

/** La página de Card en inglés (1.0-22): solo los textos, con la forma de `card.page.ts`. */
export const CARD_PAGE_EN: Translation<typeof CARD_PAGE> = {
  lead: 'A surface (background, border, radius and shadow) for any element, with optional parts for the header, content and footer.',
  purpose: 'Groups related content on a surface with a background, a border and a title',
  whenToUse: [
    'A summary, a short form or a metric on a dashboard',
    'A grid of items, each with its own link',
  ],
  whenNotToUse: [
    { when: 'Records to compare, sort or filter' },
    { when: 'Content that opens on top of the page' },
    { when: 'Saying that there is no data yet' },
  ],
  keywords: ['card', 'panel', 'surface', 'container', 'box', 'summary'],
  demo: {
    sentence: 'A pricing plan: your `<section>`, your `<h3>` and a footer with two actions.',
  },
  usage: {
    note: 'The parts are optional and go on your elements; without them, `mimiCard` is just the surface.',
    more: {
      summary: 'If you come from 0.6.0',
      items: [
        '`<mimi-card>` and its parts (`<mimi-card-header>`, `<mimi-card-title>`…) were removed in 0.7.0: they do not compile.',
        'Replace each element with its directive on your element: `<mimi-card>` → `<div mimiCard class="flex flex-col">`, `<mimi-card-title>` → `<h3 mimiCardTitle>`.',
        'A single padding: `--mimi-card-padding-header`, `-content` and `-footer` (and their theme keys) were removed; use `--mimi-card-padding` and `--mimi-card-gap`.',
      ],
    },
  },
  examples: {
    sizes: [
      {
        title: 'Sizes',
        sentence:
          'With `size`, the parts’ padding is 16, 24 or 32 px, and the controls inside take the same size.',
      },
    ],
    variants: [
      {
        title: 'Variants',
        sentence:
          '`outline` (default), `elevated`, `flat` and `ghost`: they change the border, shadow and background.',
      },
    ],
    advanced: [
      {
        title: 'A whole link or button',
        sentence:
          'With `interactive`, the surface of an `<a>` or a `<button>` gets hover, visible focus and click.',
      },
      {
        title: 'With a form',
        sentence:
          'The `<form>` is the card: the parts stay together and the footer button submits the form.',
      },
      {
        title: 'Just the surface',
        sentence: 'No parts, on each `<li>` of a list: you add the padding with `class`.',
      },
    ],
    custom: [
      {
        title: 'Customize with class',
        sentence:
          'A highlighted card with a primary-colored border and shadow, and another with no shadow on a muted background.',
      },
    ],
  },
  accessibility: {
    points: [
      'The title is your heading (`<h2>`, `<h3>`…): pick the level it needs on your page.',
      'The surface adds no role or focus: a `<section>` or a `<li>` stays what it is.',
      'A clickable card must be an `<a>` or a `<button>` with `interactive`, not a `<div>` with `(click)`.',
      'For a disabled card, use `<button disabled>`: an `<a aria-disabled>` stays focusable and opens with Enter.',
      'With `interactive`, focus shows with the theme ring; Enter and Space are the native element’s.',
    ],
  },
  api: {
    inputs: [
      { description: 'On `mimiCard`: the border, shadow and background.' },
      { description: 'On `mimiCard` on an `<a>` or a `<button>`: hover, visible focus and click.' },
      {
        default: "'md' (or the container’s, with mimiSize)",
        description: 'On `mimiCard`: the parts’ padding and the size of the controls inside.',
      },
      { description: 'On every part. Merged with `cn()`: your classes win.' },
    ],
    parts: [
      { description: 'The surface: background, border, radius and shadow, on any element.' },
      { description: 'Groups the title and description, in a column.' },
      { description: 'The title’s look, on your heading.' },
      { description: 'Secondary text below the title.' },
      { description: 'Main content.' },
      { description: 'Actions, end-aligned.' },
    ],
  },
};
