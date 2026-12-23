import type { Translation } from '../../../../i18n/translate';
import type { TIME_PICKER_PAGE } from './time-picker.page';

/** La página de Time Picker en inglés: solo los textos, con la forma de `time-picker.page.ts`. */
export const TIME_PICKER_PAGE_EN: Translation<typeof TIME_PICKER_PAGE> = {
  lead: 'A button with the time that opens a panel with one column per part: hours, minutes and, in 12-hour time, AM or PM.',
  purpose: 'Picks a time of day and stores it in 24-hour format, however it is shown',
  whenToUse: [
    'The time of an appointment, an alarm or an opening',
    'Times with limits or every 15 minutes',
  ],
  whenNotToUse: [{ when: 'A day on the calendar' }, { when: 'A duration, such as “3 hours”' }],
  keywords: ['time', 'clock', 'schedule', 'minutes', 'appointment', 'am pm'],
  demo: {
    sentence:
      'During opening hours and every 15 minutes, with `minTime`, `maxTime` and `minuteStep`. The value is “HH:mm”.',
  },
  usage: {
    note: "The time is an `'HH:mm'` string in 24-hour time (`'07:30'`), even when it shows in 12-hour time.",
  },
  examples: {
    sizes: [
      {
        title: 'Sizes',
        sentence: '`size` changes the button height (34, 44 or 50 px), like Input and Date Picker.',
      },
    ],
    states: [
      {
        title: 'States',
        sentence:
          'Disabled, read-only (it takes focus but does not open the panel) and with an error, as a form leaves it.',
      },
    ],
    variants: [
      {
        title: '12 or 24 hours',
        sentence:
          'The locale decides the format; `hourCycle` sets it. In 12-hour time, the AM / PM column appears.',
      },
    ],
    advanced: [
      {
        title: 'On the phone',
        sentence:
          'Below 640 px the panel opens in a bottom sheet; `presentation="sheet"` asks for it here.',
      },
    ],
  },
  accessibility: {
    points: [
      'Name it with a `<label for>`, `aria-label` or `aria-labelledby`.',
      'The button opens a dialog with focus on the selected hour; Escape closes it and focus returns to the button.',
      'Each column is a list (`listbox`) with its name and a single Tab stop: Tab moves from hours to minutes.',
      '↑ and ↓ move and select; Home and End go to the first and the last; Enter closes.',
      'Times outside `minTime` and `maxTime` are announced as unavailable and the arrow keys skip them.',
    ],
    more: [
      'With `readonly`, the button takes focus and has `aria-disabled` (a button does not support `aria-readonly`), but does not open the panel.',
    ],
  },
  api: {
    inputs: [
      { description: 'The selected time, `HH:mm` in 24-hour time. With `[(value)]` or a form.' },
      { description: 'First and last selectable times, inclusive.' },
      { description: 'How many minutes apart the options are.' },
      {
        default: 'the locale’s',
        description: 'Format of the button and of the hours column.',
      },
      { description: 'Locale of the format and of the AM and PM names.' },
      { description: 'Button text when there is no time.' },
      {
        default: "'md' (or the container’s, with mimiSize)",
        description: 'Button height: the same as Input.',
      },
      { description: 'It cannot be opened. A form passes it automatically.' },
      { description: 'The time shows and takes focus, but does not change or open the panel.' },
      {
        description:
          'The form passes them. The error shows if it is invalid and was touched or changed.',
      },
      { description: 'How it opens. `auto`: a bottom sheet below 640 px and a panel above.' },
      {
        description: 'Title of the sheet. By default, the `aria-label` or the `<label for>` text.',
      },
      {
        description: 'The button’s: `id` for an external `<label for>`, or the accessible name.',
      },
      { description: 'Classes of the button and of the panel, merged with `cn()`: yours win.' },
    ],
    outputs: [{ description: 'The panel closed: the form marks the field as touched.' }],
  },
  texts: [{ note: 'the name of the panel and of each column' }],
  related: [{ text: 'The same button and the same panel, for a date.' }],
};
