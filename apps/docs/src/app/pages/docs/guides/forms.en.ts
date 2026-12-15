import type { Translation } from '../../../i18n/translate';
import type { FORMS_ES } from './forms.es';

/** «Formularios» en inglés: solo los textos, con la forma de `forms.es.ts`. */
export const FORMS_EN: Translation<typeof FORMS_ES> = {
  group: 'Guides',
  name: 'Forms',
  lead: 'Complete forms with Mimi: sign-in, sign-up, an address, a growing list and a plan, each one with Signal Forms and with Reactive Forms.',
  sections: [
    {
      title: 'What they have in common',
      blocks: [
        {
          text: 'Each field goes inside [Form Field](/docs/components/form-field), which adds the label, the hint and the first error, and announces them. The error shows when the field is invalid and was touched, or on submit. With Signal Forms, the message comes from the schema (`required(p.email, { message })`); with Reactive Forms, from `provideMimiErrorMessages`, or from the error itself if it carries a `message`.',
        },
        {
          text: 'The examples are complete files: copy them as they are. The preview is the Signal Forms version; the Reactive Forms one does the same. How the controls connect to the three systems is in [Foundations](/docs/foundations).',
        },
      ],
    },
    {
      title: 'Sign-in',
      blocks: [
        {
          text: 'Required email and password, with `autocomplete` so the browser can fill them in. When submitting with errors, `submit()` (or `markAllAsTouched()` in Reactive Forms) marks the fields as touched and every message shows.',
        },
        { label: 'Sign-in' },
      ],
    },
    {
      title: 'Sign-up with validation',
      blocks: [
        {
          text: 'The repeated password must match. In Signal Forms, `validate()` reads the other field with `valueOf()` and runs again only when it changes. In Reactive Forms, the validator goes on the repeating field (so Form Field shows its error) and it is validated again when the password changes.',
        },
        { label: 'Sign-up with validation' },
      ],
    },
    {
      title: 'Fields that depend on others',
      blocks: [
        {
          text: 'The city depends on the country: without a country it is disabled, its options are those of the chosen country and, when the country changes, it is cleared. In Signal Forms, `disabled()` in the schema and the `valueChange` event of [Select](/docs/components/select); in Reactive Forms, the country’s `valueChanges`. The city is a [Combobox](/docs/components/combobox), with search.',
        },
        { label: 'Address' },
      ],
    },
    {
      title: 'A growing list',
      blocks: [
        {
          text: 'Emails that are added and removed, each one with its rules. In Signal Forms, the list is an array in the model and `applyEach()` applies the rules to each item, new ones included. In Reactive Forms, a `FormArray`. The remove button has its name (“Remove email 2” in the example, in Spanish) and does not leave the list empty.',
        },
        { label: 'Email list' },
      ],
    },
    {
      title: 'Options as cards',
      blocks: [
        {
          text: 'A [Radio Group](/docs/components/radio-group) with `variant="card"` to choose the plan, and a [Checkbox](/docs/components/checkbox) for the terms. Inside Form Field, the label names the group and the error describes it. In Signal Forms, the terms are validated with `validate()`; in Reactive Forms, with `Validators.requiredTrue`.',
        },
        { label: 'Plan with Radio Group cards' },
      ],
    },
  ],
};
