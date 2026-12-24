import type { Translation } from '../../../../i18n/translate';
import type { INPUT_OTP_PAGE } from './input-otp.page';

/** La página de Input OTP en inglés (1.0-22): solo los textos, con la forma de `input-otp.page.ts`. */
export const INPUT_OTP_PAGE_EN: Translation<typeof INPUT_OTP_PAGE> = {
  lead: 'Field for a one-time code in boxes: the system can suggest it from the SMS and it can be pasted whole.',
  purpose: 'Takes a short one-time code, one box per character',
  whenToUse: ['The second step of signing in', 'Confirming an email or a phone with a code'],
  whenNotToUse: [
    { when: 'A phone, a card or another number with a format' },
    { when: 'A password or a permanent PIN' },
    { when: 'The whole verification screen, with resend' },
  ],
  keywords: ['verification code', 'otp', '2fa', 'sms', 'two-factor', 'pin'],
  demo: {
    sentence:
      'Try 246810: the verification and the message are yours; the component only draws success or error.',
  },
  usage: {
    note: 'A single real, transparent field covers the boxes: pasting, deleting and SMS autofill work as usual.',
  },
  examples: {
    sizes: [
      {
        title: 'Sizes',
        sentence:
          'With `size`, boxes of 34, 44 or 50 px, like a field, with matching text and gap.',
      },
    ],
    states: [
      {
        title: 'States and length',
        sentence:
          'Verified, with an error, disabled, read-only and with 4 or 10 boxes; with many, they shrink to fit.',
      },
    ],
    advanced: [
      {
        title: 'Boxes and groups',
        sentence:
          'Change the number of boxes, the groups and the separator; below, the code that does it.',
      },
      {
        title: 'Custom separator',
        sentence:
          'A character with `separator`, or any content, like an icon, with `<ng-template mimiInputOtpSeparator>`.',
      },
    ],
  },
  accessibility: {
    points: [
      'A single Tab stop; the keyboard is the field’s. The boxes are decorative (`aria-hidden`).',
      'When you paste "246 810" or "246-810", spaces and hyphens are removed. Digits only, unless `alphanumeric`.',
      'Name it with `aria-label`, `aria-labelledby` or a `<label for>` with `id`: they go to the real field.',
      'With an error, the field has `aria-invalid="true"`; the red shows when it is invalid and was already touched or modified.',
      'Put your message in an element with `role="status"` and link it with `aria-describedby`.',
      'With "reduce motion", the cursor does not blink and the error does not shake the row.',
    ],
  },
  api: {
    inputs: [
      {
        description:
          'The code, without spaces or hyphens. Supports `[(value)]`, `[formField]`, `formControlName` and `[(ngModel)]`.',
      },
      {
        description:
          'How many boxes, no limit. With many, they shrink to fit; a longer pasted code is trimmed.',
      },
      {
        description:
          'After which box the separator goes, or a list for several groups: `[3]`, `[4, 8]`.',
      },
      {
        description:
          'Custom separator, as text (`·`, `/`). Without it, the hyphen. `mimiInputOtpSeparator` wins over this.',
      },
      {
        description:
          'Letters and digits (`inputmode="text"`). By default, digits only (`numeric`).',
      },
      {
        description:
          'Success border and ring; the message is yours (`role="status"` and `aria-describedby`). The error wins.',
      },
      {
        default: "'md' (or the container’s, with mimiSize)",
        description: 'Size of the boxes, the text and the gap.',
      },
      { description: 'The system suggests the SMS code.' },
      { description: 'For the real field (with `id`, a `<label for>` works).' },
      { description: 'Disabled or read-only.' },
      { description: 'Classes for the row of boxes, merged with `cn()`: yours win.' },
    ],
    outputs: [{ description: 'On leaving the field; the form marks it as touched.' }],
    parts: [
      {
        description: 'Custom separator content (an icon, for example); repeated at each break.',
      },
    ],
  },
};
