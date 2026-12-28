import type { Translation } from '../../../../i18n/translate';
import type { FORM_FIELD_PAGE } from './form-field.page';

/** La página de Form Field en inglés (1.0-22): solo los textos, con la forma de `form-field.page.ts`. */
export const FORM_FIELD_PAGE_EN: Translation<typeof FORM_FIELD_PAGE> = {
  lead: 'Container for a form field: it ties together the label, the control and the error message, and shows it without any `@if`.',
  purpose: 'Ties a control to its label, its help text and its error message',
  whenToUse: [
    'Any form field that is validated',
    'Error messages that look the same across the app',
  ],
  whenNotToUse: [
    { when: 'An option that already has its text next to it and is not validated' },
    { when: 'Grouping several fields under a title' },
  ],
  keywords: ['form', 'label', 'error message', 'validation', 'required field'],
  demo: {
    sentence: 'Type an invalid email or submit with the field empty.',
  },
  usage: {
    note: 'It works with Input, Textarea, Select, Switch and Checkbox, and with Angular’s three form systems.',
    more: {
      summary: 'Which error message is shown',
      items: [
        'The first level with a message for the error wins. First, `mimi-form-error` with your text, in one field.',
        'The validator’s `message`: in Signal Forms, `required(path.user, { message: … })`; in Reactive Forms, `withMessage(Validators.required, …)` or a custom error `{ taken: { message: … } }`.',
        '`[errors]` on the field: a text (or a function) per error key, for all three systems, also `ngModel` with `required` as an attribute.',
        '`provideMimiErrorMessages`, for the whole app. The error data uses the Reactive Forms names in all three systems (`requiredLength`, `min`, `max`…).',
        'The defaults, in English (`required`, `email`, `minlength`, `maxlength`, `min`, `max`, `pattern` and `default`, the one for an error without a message). `MIMI_ERROR_MESSAGES_ES` has them in Spanish.',
      ],
    },
  },
  examples: {
    advanced: [
      {
        title: 'The parts',
        sentence:
          'Label, description, control, hint and error, each with a colored border. All are optional except the control.',
      },
      {
        title: 'Custom label',
        sentence:
          'Project your own `<label>` for a more detailed label: if it has no `for`, the field assigns it, and it turns red on error.',
      },
      {
        title: 'Sign-up form',
        sentence:
          'Card, FormField, Input, Textarea, Checkbox and Button together. Press the sign-up button to see every error.',
      },
      {
        title: 'With other controls',
        sentence:
          'Select, Combobox, Date Picker, Tags Input, Switch and Checkbox inside FormField. Submit to see their errors.',
      },
      {
        title: 'Custom message with mimi-form-error',
        sentence:
          'Your text replaces the automatic one, whatever the error. The validation is custom, with `showError`: try "ana" or "admin".',
      },
      {
        title: 'Message in the validator',
        sentence:
          'With Signal Forms, the schema’s `message` travels with the error. The password field has none, so it uses the next level.',
      },
      {
        title: 'Messages for the whole app',
        sentence:
          'Start from `MIMI_ERROR_MESSAGES_ES` and add your validators’ messages; clear the username to see your `required`. Beside it, unconfigured: English.',
      },
    ],
    custom: [
      {
        title: 'Customize with class',
        sentence:
          'Label on the left with a grid; the message goes in the second column with `class` on `mimi-form-error`.',
      },
    ],
  },
  accessibility: {
    points: [
      'The label is linked to the control: if the control has no `id`, it gets one.',
      'The description, the hint and the error go in the control’s `aria-describedby`, in that order.',
      'The message is always in the DOM with `aria-live="polite"`: empty without an error, so the screen reader announces it when it appears.',
      'The error shows when the field is invalid and was already touched or modified; the label turns red.',
      'With `required`, screen readers do not read the asterisk and the control has `aria-required`.',
    ],
  },
  api: {
    inputs: [
      {
        description:
          'Label text, linked to the control. Without `label`, you can project your own `<label>`.',
      },
      { description: 'Help between the label and the control (what is asked).' },
      { description: 'Help below the control (format, limits), before the error.' },
      {
        description:
          'Asterisk on the label and `aria-required` on the control. Validation is your form’s.',
      },
      {
        description:
          'This field’s messages, per error key. The validator’s `message` wins over them.',
      },
      {
        description:
          'Shows the message by hand, for a group error; write the text in `<mimi-form-error>`.',
      },
      { description: 'Container classes. Merged with `cn()`: yours win.' },
    ],
    parts: [
      {
        description:
          'The message. With text inside, that text shows instead of the automatic one; accepts `class`.',
      },
      {
        selector: 'withMessage(validator, text)',
        description: 'Reactive Forms: a validator whose error carries its message.',
      },
    ],
  },
};
