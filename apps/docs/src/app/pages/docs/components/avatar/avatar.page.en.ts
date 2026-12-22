import type { Translation } from '../../../../i18n/translate';
import type { AVATAR_PAGE } from './avatar.page';

/** La página de Avatar en inglés (1.0-22): solo los textos, con la forma de `avatar.page.ts`. */
export const AVATAR_PAGE_EN: Translation<typeof AVATAR_PAGE> = {
  lead: 'A person’s photo with fallback initials, shown while the image loads, if it fails or if there is no image.',
  purpose: 'Identifies a person or a team with their photo or, without one, with their initials',
  whenToUse: [
    'The author of a comment, the owner of a task or the current account',
    'Photos that may be missing or fail to load',
  ],
  whenNotToUse: [
    { when: 'Images that open and zoom' },
    { when: 'A status, a category or a count' },
  ],
  keywords: ['profile picture', 'initials', 'user', 'person', 'account', 'round image'],
  demo: {
    sentence: 'A list of people: the first with a photo, the second with only initials.',
  },
  usage: {
    note: 'The image is the native `<img>`: `alt`, `srcset` and `loading="lazy"` work as usual. No `ngSrc` support yet.',
  },
  examples: {
    sizes: [
      {
        title: 'Sizes',
        sentence: '`sm`, `md` and `lg` (32, 40 and 56 px), with an image and initials only.',
      },
    ],
    states: [
      {
        title: 'If the image fails',
        sentence:
          'While it loads and if it cannot load, the initials show. Use `data-state` (`idle`, `loading`, `loaded` or `error`) for styling.',
      },
    ],
    custom: [
      {
        title: 'Customize with class',
        sentence:
          'An overlapping group: each avatar with a ring in the background color and a counter in another color.',
      },
    ],
  },
  accessibility: {
    points: [
      'Always give the image an `alt` with the person’s name.',
      'Also pass `label` to the fallback: it has `role="img"` and screen readers announce the name instead of the separate letters.',
      'Until it loads, the image is hidden from screen readers: the name is not announced twice.',
      'It does not receive focus: if the avatar opens a profile, put it inside a link or a button.',
    ],
  },
  api: {
    inputs: [
      {
        default: "'md' (or the container’s, with mimiSize)",
        description: '32, 40 or 56 px; the initials size follows it.',
      },
      {
        name: 'src (on the image)',
        description:
          'Image address. When it changes, it loads again; without `src`, the fallback shows.',
      },
      {
        name: 'label (on the fallback)',
        description: 'Full name: screen readers announce it instead of reading the initials.',
      },
      { description: 'On every part. Merged with `cn()`: yours win.' },
    ],
    parts: [
      { description: 'The photo, on the native `<img>`. Invisible until it loads.' },
      { description: 'Initials or icon while loading, on error or without image.' },
    ],
  },
};
