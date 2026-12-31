import type { Translation } from '../../../../i18n/translate';
import type { CALENDAR_PAGE } from './calendar.page';

/** La página de Calendar en inglés: solo los textos, con la forma de `calendar.page.ts`. */
export const CALENDAR_PAGE_EN: Translation<typeof CALENDAR_PAGE> = {
  lead: 'A month in view to pick a day or show a period, always open on the page.',
  purpose: 'Shows a month to pick a day or a period, with no button and no panel',
  whenToUse: [
    'A schedule or a booking, with the calendar always in view',
    'A side panel that filters by day',
  ],
  whenNotToUse: [{ when: 'A date inside a form' }, { when: 'A period inside a form' }],
  keywords: ['calendar', 'month', 'schedule', 'booking', 'date', 'day'],
  demo: {
    sentence: 'A picked day, with `[(value)]`. The title switches to the months and years views.',
  },
  usage: {
    note: "The date is an ISO string with no time (`'2026-09-30'`), as in [Date Picker](/docs/components/date-picker).",
  },
  examples: {
    variants: [
      {
        title: 'A period',
        sentence:
          'With `mode="range"` it paints from `[rangeStart]` to `[rangeEnd]`; `(selected)` gives each day and you decide the period.',
      },
    ],
    states: [
      {
        title: 'Unavailable days',
        sentence: 'Between `minDate` and `maxDate`, and without weekends with `[isDateDisabled]`.',
      },
    ],
    custom: [
      {
        title: 'Full width',
        sentence: 'With `fill`, the days share the width; `[weekStart]="7"` starts on Sunday.',
      },
    ],
  },
  accessibility: {
    points: [
      'The grid is named after the month and is a single Tab stop: ← and → move one day, ↑ and ↓ one week.',
      'Home and End go to the start and the end of the week; Page Up and Page Down, one month, and with Shift, one year. Enter or Space pick.',
      'Each day is read in full (“September 30, 2026”); today has `aria-current="date"`.',
      'Unavailable days are announced as such and take focus, but cannot be picked. The month change is announced.',
      'In a right-to-left document, ← and → are reversed.',
    ],
  },
  api: {
    inputs: [
      { description: 'The picked day, as an ISO string with no time. With `[(value)]`.' },
      {
        description: '`range` paints the period and does not change `value`: you keep the period.',
      },
      { description: 'The period painted with `mode="range"`.' },
      { description: 'First and last dates that can be picked, both included.' },
      { description: 'Dates that cannot be picked (weekends, holidays).' },
      { description: 'Language of the names and of the first day of the week.' },
      {
        default: 'the language’s',
        description: 'First day of the week (1 = Monday, 7 = Sunday).',
      },
      { description: 'Takes the full width: the columns share the space.' },
      {
        default: "'md' (or the container’s, with mimiSize)",
        description: 'Size of the cells.',
      },
      { description: 'Classes of the calendar, merged with `cn()`: yours win.' },
    ],
    outputs: [{ description: 'An available day was picked, with the pointer, Enter or Space.' }],
  },
  texts: [{ note: 'those of the calendar, the Date Picker and the Date Range' }],
  related: [
    { text: 'The same calendar, behind a button and with forms.' },
    { text: 'A whole period, with shortcuts.' },
  ],
};
