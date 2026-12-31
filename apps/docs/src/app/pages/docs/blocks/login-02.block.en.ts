import type { Translation } from '../../../i18n/translate';
import type { LOGIN_02_BLOCK } from './login-02.block';

/** El Block login-02 en inglés (1.0-22): solo los textos, con la forma de `login-02.block.ts`. */
export const LOGIN_02_BLOCK_EN: Translation<typeof LOGIN_02_BLOCK> = {
  description:
    'Two-column sign-in: the form on one side and your image with a glass testimonial on the other. On mobile, the image is a banner on top.',
  purpose: 'Gives a two-column sign-in screen, with your image and a testimonial',
  whenToUse: [
    'Products that want to show their brand at sign-in',
    'Having a good image to fill half the screen',
  ],
  whenNotToUse: [
    { when: 'A simple, centered sign-in, without an image' },
    { when: 'Creating a new account' },
  ],
  keywords: ['sign in', 'login', 'two columns', 'image', 'testimonial', 'brand'],
  usage: {
    note: 'It is your page: paste the line into your routes and give your image with `imageSrc`. If you already have `login-01` in `pages/login`, give this one another name: `ng g mimi login-02 --name sign-in`. Without an image you see a neutral gradient. The testimonial is written in the template: change it there. The Block ships no image files (the CLI only copies text).',
  },
  accessibility: [
    'The image is decorative (`alt=""`) unless you set `imageAlt`.',
    'The testimonial is a `figure` with `blockquote` and `figcaption`. With "reduce transparency", the glass becomes a solid background. Check the text contrast over your image, in light and dark.',
    'Like login-01: focus on the first error, the error in a `role="alert"` and `aria-busy` while loading.',
  ],
  states: [{ label: 'With an image' }, { label: 'Loading' }, { label: 'With an error' }],
  inputs: [
    { description: 'Your image. Without it, a neutral gradient.' },
    { description: 'Alternative text; empty: the image is decorative.' },
    { description: 'While you check the credentials: "Signing in…" and no resubmit.' },
    { description: 'Your server’s error, in a role="alert" above the button.' },
    { description: '"Forgot it?" link.' },
    { description: '"Create an account" link.' },
    { description: 'Merged with cn().' },
  ],
  outputs: [
    { description: 'Valid form submitted (LoginPageValue).' },
    { description: '"Sign in with SSO" was pressed.' },
  ],
};
