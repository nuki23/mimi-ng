import type { Translation } from '../../../i18n/translate';
import type { SIGNUP_01_BLOCK } from './signup-01.block';

/** El Block signup-01 en inglés (1.0-22): solo los textos, con la forma de `signup-01.block.ts`. */
export const SIGNUP_01_BLOCK_EN: Translation<typeof SIGNUP_01_BLOCK> = {
  description:
    'Sign-up that guides you as you type: messages when you leave each field, the Password meter with its rules, password confirmation and a button that says what is missing.',
  purpose: 'Gives the screen to create an account, with help in each field while typing',
  whenToUse: [
    'Signing up for an application with email and password',
    'Passwords that must meet some rules',
  ],
  whenNotToUse: [
    { when: 'Signing in with an existing account' },
    { when: 'A long registration, split into steps' },
  ],
  keywords: ['registration', 'create account', 'signup', 'register', 'strong password', 'form'],
  usage: {
    note: 'It is your page: paste the line into your routes and connect `submitted` to your sign-up. Type in the preview to see the messages: they appear when you leave each field and, once touched, change as you type. "Strong" means the meter’s four rules; the Block passes them to `mimi-password` and uses them for its validator (a single list, with the texts from `provideMimiPasswordText`).',
  },
  accessibility: [
    '"Create account" does not use `disabled`: with `aria-disabled` it stays focusable and its note (what is missing) is in its `aria-describedby`. Pressing it incomplete marks everything and moves focus to the first field with an error.',
    'The error and "valid" messages describe their field; the meter announces the level.',
    'Both passwords have `autocomplete="new-password"`, so the password manager suggests one.',
  ],
  states: [{ label: 'Loading' }, { label: 'With an error' }],
  inputs: [
    { description: 'While you create the account: "Creating account…" and no resubmit.' },
    { description: 'Your server’s error (email already registered…), in a role="alert".' },
    { description: '"Terms" link.' },
    { description: '"Privacy Notice" link.' },
    { description: '"Sign in" link.' },
    { description: 'Merged with cn().' },
  ],
  outputs: [{ description: 'Complete form submitted (SignupPageValue).' }],
};
