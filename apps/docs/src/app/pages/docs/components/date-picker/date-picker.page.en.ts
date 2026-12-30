import type { Translation } from '../../../../i18n/translate';
import type { DATE_PICKER_PAGE } from './date-picker.page';

/** La página de Date Picker en inglés (1.0-22): solo los textos, con la forma de `date-picker.page.ts`. */
export const DATE_PICKER_PAGE_EN: Translation<typeof DATE_PICKER_PAGE> = {
  lead: 'A button showing the date that opens a calendar, in the app’s language and with unavailable dates.',
  purpose: 'Picks a day on a calendar and stores it as an ISO date, without time',
  whenToUse: [
    'An appointment, a due date or a delivery, where the day of the week matters',
    'Dates with limits or unavailable days',
  ],
  whenNotToUse: [
    { when: 'A period with a start and an end' },
    { when: 'A date people know by heart, such as a birthday' },
    { when: 'A time' },
  ],
  keywords: ['date', 'calendar', 'day', 'appointment', 'due date', 'datepicker'],
  demo: {
    sentence:
      'From today and without weekends, with `[minDate]` and `[isDateDisabled]`. The value is an ISO date.',
  },
  usage: {
    note: "The date is an ISO string without time (`'2026-09-30'`). For a period, [Date Range](/docs/components/date-range).",
    more: {
      summary: 'The ISO date and how to convert it',
      items: [
        'It does not shift days with the time zone, goes straight to JSON and compares as text.',
        "`toMimiDate(new Date())` gives the local day: `'2026-09-30'`.",
        "`toMimiDate(instant, 'America/Lima')` gives the day in another time zone.",
        "`fromMimiDate('2026-09-30')` gives a `Date` at local midnight.",
        'The three functions are imported from `@/components/ui/calendar`.',
      ],
    },
  },
  examples: {
    sizes: [
      {
        title: 'Sizes',
        sentence:
          '`size` changes the button height (34, 44 or 50 px), its text and the calendar cells.',
      },
    ],
    states: [
      {
        title: 'States',
        sentence:
          'Disabled, read-only (focusable, but does not open the calendar) and with an error, as a form leaves it.',
      },
    ],
    advanced: [
      {
        title: 'Another language, min and max',
        sentence:
          'With `locale="en-US"` the week starts on Sunday; `[format]` changes the button text and the texts are in English.',
      },
      {
        title: 'Standalone calendar',
        sentence:
          '`<mimi-calendar>` without a panel: the same one the Date Picker and Date Range use, with `[(value)]`.',
      },
      {
        title: 'On the phone',
        sentence:
          'Below 640 px the calendar opens in a full-width bottom sheet; `presentation="sheet"` requests it here.',
      },
    ],
  },
  accessibility: {
    points: [
      'Name it with a `<label for>`, `aria-label` or `aria-labelledby`.',
      'The button opens a dialog with focus on the selected date or on today; Escape closes and focus returns to the button.',
      'The grid is a single Tab stop: ← and → move one day, ↑ and ↓ one week.',
      'Home and End go to the start and end of the week; Page Up and Page Down, a month, and with Shift, a year. Enter or Space select.',
      'Each day is read in full ("September 30, 2026"); today has `aria-current="date"`.',
      'Unavailable days are announced as such and receive focus, but cannot be selected. The month change is announced.',
    ],
    more: [
      'The title button changes the view: days, months and years. The arrows also move through months and years.',
      'In a right-to-left document, ← and → are swapped.',
      'With `readonly`, the button is focusable and has `aria-disabled` (a button does not support `aria-readonly`), but it does not open the calendar.',
    ],
  },
  api: {
    inputs: [
      { description: 'How it opens. `auto`: bottom sheet below 640 px and a panel above.' },
      {
        description: 'Sheet title. By default, the `aria-label` or the `<label for>` text.',
      },
      {
        description: 'The selected date, an ISO string without time. With `[(value)]` or a form.',
      },
      {
        description:
          'First and last selectable dates. They also bind with `[formField]`; validation goes in the schema.',
      },
      { description: 'Dates that cannot be selected (weekends, holidays).' },
      { description: 'Language of the names, the format and the first day of the week.' },
      {
        default: 'the locale’s',
        description: 'First day of the week (1 = Monday, 7 = Sunday).',
      },
      { description: 'Date format on the button: by default, "Sep 30, 2026".' },
      { description: 'Button text when there is no date.' },
      {
        default: "'md' (or the container’s, with mimiSize)",
        description: 'Size of the button and calendar: the same height as Input.',
      },
      { description: 'It cannot open. A form sets it automatically.' },
      {
        description: 'The date is visible and focusable, but does not change or open the calendar.',
      },
      {
        description:
          'Set by the form. The error shows if it is invalid and was touched or modified.',
      },
      {
        description: 'The button’s: `id` for an external `<label for>`, or the accessible name.',
      },
      { description: 'Button and panel classes, merged with `cn()`: yours win.' },
    ],
    outputs: [{ description: 'The panel closed: the form marks the field as touched.' }],
    parts: [
      {
        description:
          'The standalone calendar: the same date and language inputs, with `[(value)]` and the `(selected)` output.',
      },
    ],
  },
  texts: [{ note: 'those of the calendar, Date Picker and Date Range' }],
};
