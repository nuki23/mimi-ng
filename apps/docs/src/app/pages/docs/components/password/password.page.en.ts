import type { Translation } from '../../../../i18n/translate';
import type { PASSWORD_PAGE } from './password.page';

/** La página de Password en inglés (1.0-22): solo los textos, con la forma de `password.page.ts`. */
export const PASSWORD_PAGE_EN: Translation<typeof PASSWORD_PAGE> = {
  lead: 'Password field with a show/hide button and, on request, an indicative meter with rules.',
  purpose: 'Asks for a password, which can be shown, and guides people on how strong it is',
  whenToUse: [
    'Signing in, with the show button',
    'Creating or changing a password, with the meter and its rules',
  ],
  whenNotToUse: [{ when: 'A one-time code' }, { when: 'The whole sign-in or sign-up screen' }],
  keywords: ['password', 'secret', 'show password', 'security', 'strength meter', 'sign up'],
  demo: {
    sentence:
      'With `meter`, the meter and its rules below the field. Type a password to see the level rise.',
  },
  usage: {
    note: 'The `<input mimiInput>` is yours, with its `autocomplete` and its form. Showing only changes its `type`.',
    more: {
      summary: 'Disabled with Signal Forms',
      items: [
        'Without a form, or with Reactive Forms, `disabled` goes on the `<input>` (the "Usage" code writes it that way).',
        'With Signal Forms (`[formField]`), the state comes from the schema: use the form’s `disabled()` rule, not the attribute, which Signal Forms does not let you write on the field.',
      ],
    },
  },
  examples: {
    sizes: [
      {
        title: 'Sizes',
        sentence: '`sm`, `md` and `lg` change the box height and the text, the same as Input.',
      },
    ],
    states: [
      {
        title: 'States and confirmation',
        sentence:
          'The mismatch error is your form’s validator: leave the second field to see it. Beside it, disabled and read-only.',
      },
    ],
    advanced: [
      {
        title: 'Sign-in',
        sentence:
          'No meter and `autocomplete="current-password"`, so the password manager offers the saved one.',
      },
      {
        title: 'Levels',
        sentence:
          'Weak, medium and strong. The meter counts rules, not how hard guessing is: for a real measure, pass your function in `[strength]`.',
      },
    ],
    custom: [
      {
        title: 'Customize',
        sentence:
          '`class` goes to the box and `[rules]` changes the meter’s rules. Type to see which you meet.',
      },
    ],
  },
  accessibility: {
    points: [
      'Name the field like any `<input>`: with a `<label for>`, `aria-label` or inside `mimi-form-field`.',
      'The button is a Tab stop after the field, with `aria-pressed`; its name is fixed ("Show password") and focus stays on it.',
      'The meter describes the field with `aria-describedby`, without removing yours; the bars are decorative.',
      'The level is announced only when it changes as you type, not on every key.',
      'When the field is disabled, the button is too.',
      'In Edge, the browser’s own eye is hidden: there is only one.',
    ],
  },
  api: {
    inputs: [
      { description: 'Shows the meter (level and rules) below the field. Indicative only.' },
      {
        default: 'the design’s four',
        description:
          '`{ label, test(value) }`. By default: 8 characters, one uppercase, a number and a symbol. With `[]`, no list.',
      },
      {
        default: 'the heuristic',
        description:
          'Custom level. By default: all rules, strong; at least half, medium; fewer, weak.',
      },
      {
        description:
          'The inner `<input>` becomes `readonly`: visible and focusable, but not editable. The eye still works.',
      },
      {
        default: "'md' (or the container’s, with mimiSize)",
        description: 'The box height, the same as Input.',
      },
      { description: 'Classes for the box. Merged with `cn()`: yours win.' },
    ],
  },
};
