import type { Translation } from '../../../i18n/translate';
import type { OTP_01_BLOCK } from './otp-01.block';

/** El Block otp-01 en inglés (1.0-22): solo los textos, con la forma de `otp-01.block.ts`. */
export const OTP_01_BLOCK_EN: Translation<typeof OTP_01_BLOCK> = {
  description:
    'Verification with a 6-digit code (Input OTP), with resend and a countdown. It fits after sign-up or sign-in.',
  purpose: 'Gives the screen to confirm a 6-digit code, with resend and a countdown',
  whenToUse: [
    'The second step of signing in',
    'Confirming the email or the phone after signing up',
  ],
  whenNotToUse: [
    { when: 'Just the code field, in a form of yours' },
    { when: 'Signing in with email and password' },
  ],
  keywords: ['verification', 'code', 'otp', '2fa', 'resend code', 'two-factor'],
  usage: {
    note: '`verify` emits the code when the digits are complete or on "Verify", once per code. Your app checks it and replies with `status` (it applies to that code: typing another one goes back to "idle"). In the preview, a fake check accepts `246810`.',
  },
  accessibility: [
    'Focus starts on the code, unless it is already elsewhere (for example, if the Block is in a dialog); `[autofocus]="false"` turns it off.',
    'The code message is a `role="status"` that describes the field.',
    'The resend button has the time in its text; the countdown is not announced every second, only when another code can be requested.',
    'The code can be pasted whole and the system can suggest it from the SMS (`one-time-code`, from Input OTP).',
  ],
  states: [{ label: 'Resend available' }],
  inputs: [
    { description: 'The email or phone, already masked, that is shown.' },
    { description: 'Code digits.' },
    { description: 'Seconds until another code can be requested.' },
    {
      description:
        'The result of the last code sent by verify. After an error the same code can be retried; if you reply again with the same status, set loading while you check (so the old error does not show before your reply).',
    },
    { description: 'While you check the code: "Verifying…" and no new submit.' },
    { description: 'Focus on the code when it appears (not if focus is already elsewhere).' },
    { description: 'Merged with cn().' },
  ],
  outputs: [
    { description: 'The complete code, once per code.' },
    { description: 'Another code was requested.' },
    { description: '"Use another email" was pressed.' },
  ],
};
