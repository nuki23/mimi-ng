import type { Translation } from '../../../i18n/translate';
import type { SETTINGS_01_BLOCK } from './settings-01.block';

/** El Block settings-01 en inglés (1.0-22): solo los textos, con la forma de `settings-01.block.ts`. */
export const SETTINGS_01_BLOCK_EN: Translation<typeof SETTINGS_01_BLOCK> = {
  description:
    'Account settings for a SaaS product: profile, notifications, security and billing, with side navigation (vertical tabs; pills on mobile) and an "unsaved changes" bar.',
  purpose: 'Gives an account its settings screen, with sections and an unsaved changes notice',
  whenToUse: [
    'The profile, notifications, security and billing of a SaaS product',
    'Settings that are saved all together',
  ],
  whenNotToUse: [
    { when: 'One or two separate settings, with immediate effect' },
    { when: 'Editing a few values without leaving the page' },
  ],
  keywords: ['settings', 'configuration', 'account', 'profile', 'preferences', 'billing'],
  usage: {
    note: 'Give it your data with `profile`, `preferences`, `sessions` and `plan` (without them, the example’s). The bar appears when the form differs from that data and goes away when you return to it, discard or save. "Delete account" and "Save" are outputs: the Block neither confirms nor notifies; here is how to plug in `mimi-confirm` and a Toast.',
  },
  accessibility: [
    'A single tab list: vertical on desktop (↑/↓) and horizontal on mobile (←/→); it switches live with the width.',
    'Each switch is named by its title and described by its description (`aria-describedby`).',
    'The bio counter describes the field and is not announced on every key. The changes bar is a `role="status"`.',
    'The seats bar is a Progress with its name ("Seats used").',
  ],
  states: [
    { label: 'Notifications' },
    { label: 'Security' },
    { label: 'Billing' },
    { label: 'Saving' },
  ],
  inputs: [
    {
      default: 'the example’s',
      description: 'Name, username, bio, initials and photo (avatarSrc).',
    },
    { default: 'the example’s', description: 'The switches of the three sections.' },
    {
      default: 'two examples',
      description: 'Device, place and time; current marks "This session".',
    },
    {
      default: 'the example’s',
      description: 'Plan, price per person (with Intl and LOCALE_ID), seats, card and invoice.',
    },
    { description: 'While you save: "Saving…".' },
    { description: 'The chosen section. Supports [(tab)].' },
    { description: 'Merged with cn().' },
  ],
  outputs: [
    { description: 'The valid form when "Save" is pressed.' },
    { description: '"Change photo".' },
    { description: '"Remove".' },
    { description: '"Sign out" on a session: its id.' },
    { description: '"Delete account". Confirm it in your app.' },
    { description: '"Change plan".' },
  ],
};
