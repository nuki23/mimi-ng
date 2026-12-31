import type { Translation } from '../../../i18n/translate';
import type { FORMS_ES } from './forms.es';

/** «Formularios» en inglés: solo los textos, con la forma de `forms.es.ts`. */
export const FORMS_EN: Translation<typeof FORMS_ES> = {
  group: 'Guides',
  name: 'Forms',
  lead: 'Complete forms with Mimi: sign-in, sign-up, an address, dates, a growing list and a plan, each one with Signal Forms and with Reactive Forms.',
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
      title: 'Good to know',
      blocks: [
        {
          items: [
            'If the import of a Mimi control is missing, the build does not warn you: the error appears when the page opens, NG01203 (“No value accessor”) with `formControlName` and `[(ngModel)]`, or NG01914 with `[formField]`. Add the control to `imports`; do not write a `ControlValueAccessor`.',
            'With `[formField]`, disabled and read-only go in the schema: `disabled(p.field)` and `readonly(p.field)`. Angular does not allow `[disabled]` or `[readonly]` in the template next to `[formField]`.',
            'In Signal Forms, `required()` accepts an empty list. To ask for at least one item (multiple Combobox, Tags Input, Tree with checkboxes), use `minLength(p.field, 1)`. In Reactive Forms, `Validators.required` does reject it.',
            'A range [Slider](/docs/components/slider) with `[formField]` takes its limits from `[bounds]="[18, 99]"`: the schema’s `min()` and `max()` are for a single number.',
            'Calendar is not a form control: in a form, use [Date Picker](/docs/components/date-picker) or [Date Range](/docs/components/date-range).',
            'A group error (two fields that do not match) belongs to no control. Show it with `[showError]` on the control and on Form Field, and write the text in `<mimi-form-error>`.',
          ],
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
      title: 'Dates',
      blocks: [
        {
          text: 'A date between December 10, 2025 and today, and a period with two [Date Pickers](/docs/components/date-picker). `minDate` and `maxDate` only block the calendar: a value set from code does not go through them, so the same rule also goes in the form, with its message. “Today” comes from `MIMI_TODAY`, the browser’s day (never from `toISOString()`, which gives the day in UTC).',
        },
        {
          text: 'In the period, each date limits the other’s calendar, and a validator on “Fecha final” (end date) marks it if it falls before the start. For a single period, [Date Range](/docs/components/date-range) is simpler: it already keeps the start from passing the end.',
        },
        { label: 'Dates' },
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
