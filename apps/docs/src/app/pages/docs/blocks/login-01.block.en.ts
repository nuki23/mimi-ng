import type { Translation } from '../../../i18n/translate';
import type { LOGIN_01_BLOCK } from './login-01.block';

/** El Block login-01 en inglés (1.0-22): solo los textos, con la forma de `login-01.block.ts`. */
export const LOGIN_01_BLOCK_EN: Translation<typeof LOGIN_01_BLOCK> = {
  description:
    'Centered sign-in: email, password with show or hide, "remember me" and Google and GitHub buttons. Ready to plug into your authentication with an output.',
  purpose: 'Gives the screen to sign in with email and password, or with another account',
  whenToUse: [
    'The way into an application, in a centered card',
    'A plain screen, without a brand image',
  ],
  whenNotToUse: [
    { when: 'A sign-in with an image and a testimonial beside it' },
    { when: 'Creating a new account' },
    { when: 'Just the password field' },
  ],
  keywords: ['sign in', 'login', 'access', 'log in', 'google', 'github'],
  usage: {
    note: 'It is your page: paste the line into your routes and connect the submit to your authentication in `login.ts` (or use it inside another page, with its inputs and outputs). The texts are in English, in the template (`login.html`): change them there. The form uses Signal Forms; error messages come from `provideMimiErrorMessages`.',
  },
  accessibility: [
    'A single `h1`, which names the form.',
    'On submit with errors, every field is marked and focus moves to the first one with an error.',
    'Your server’s error shows in a `role="alert"` that is always on the page, above the button.',
    'While loading: the button says "Signing in…", has `aria-busy` and `aria-disabled` (it stays focusable) and the spinner stops with "reduce motion".',
    'The dot pattern and the social icons are decorative.',
  ],
  states: [{ label: 'Loading' }, { label: 'With an error' }],
  inputs: [
    { description: 'While you check the credentials: "Signing in…" and no resubmit.' },
    { description: 'Your server’s error, in a role="alert" above the button.' },
    { description: '"Forgot it?" link.' },
    { description: '"Sign up" link.' },
    { description: 'Merged with cn().' },
  ],
  outputs: [
    { description: 'Valid form submitted (LoginPageValue).' },
    { description: 'A social button was pressed.' },
  ],
};
