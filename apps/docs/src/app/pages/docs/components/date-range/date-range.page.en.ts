import type { Translation } from '../../../../i18n/translate';
import type { DATE_RANGE_PAGE } from './date-range.page';

/** La página de Date Range en inglés (1.0-22): solo los textos, con la forma de `date-range.page.ts`. */
export const DATE_RANGE_PAGE_EN: Translation<typeof DATE_RANGE_PAGE> = {
  lead: 'A field to pick a period between two dates on a calendar, with optional presets and a day count.',
  purpose: 'Picks a period between two dates, on a calendar or with a shortcut',
  whenToUse: [
    'Filtering a report by date, with shortcuts such as “Last 7 days”',
    'Bookings or vacations, with check-in and check-out',
  ],
  whenNotToUse: [{ when: 'A single day' }, { when: 'A range of numbers, such as a price' }],
  keywords: ['period', 'date range', 'from to', 'booking', 'last days', 'report'],
  demo: {
    sentence:
      'The first click sets the start and the second, the end (if earlier, they swap). With presets and no future dates.',
  },
  usage: {
    note: 'The value is `{ start, end }`, ISO dates with both ends included. For a single date, [Date Picker](/docs/components/date-picker).',
  },
  examples: {
    sizes: [
      {
        title: 'Sizes',
        sentence:
          '`size` changes the button height (32, 40 or 48 px; the text stays at 14 px) and the calendar cells.',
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
        title: 'On the phone',
        sentence:
          'Below 640 px, a bottom sheet like Date Picker: presets in a swipeable row and one full-width month. `presentation="sheet"` requests it here.',
      },
    ],
  },
  accessibility: {
    points: [
      'Name it with a `<label for>`, `aria-label` or `aria-labelledby`.',
      'The calendar keyboard is the Date Picker’s; Enter or Space set the start and the end.',
      'The hint below the calendar (asking for the end day) is announced when it changes.',
      'Presets are buttons with `aria-pressed`: the one for the selected period is pressed.',
      'The button reads the period and then the day count.',
      'Closing with only the start selected discards it and the value does not change.',
    ],
  },
  api: {
    inputs: [
      { description: 'How it opens. `auto`: bottom sheet below 640 px and a panel above.' },
      {
        description: 'Sheet title. By default, the `aria-label` or the `<label for>` text.',
      },
      {
        description:
          'The period, with both ends included. It changes only when both are set. With `[(value)]` or a form.',
      },
      { description: 'Left column presets. Without presets, no column.' },
      {
        description:
          'First and last selectable dates. Not `min` and `max`: a form would read them as a range.',
      },
      { description: 'Dates that cannot be picked as start or end.' },
      { description: 'Language of the names, the format and the first day of the week.' },
      {
        default: 'the locale’s',
        description: 'First day of the week (1 = Monday, 7 = Sunday).',
      },
      { description: 'Format of each date on the button.' },
      { description: 'Button text when there is no period.' },
      {
        default: "'md' (or the container’s, with mimiSize)",
        description: 'Size of the button and calendar: the same height as Input.',
      },
      { description: 'It cannot open. A form sets it automatically.' },
      {
        description:
          'The period is visible and focusable, but does not change or open the calendar.',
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
  },
  texts: [{ note: 'those of the calendar, Date Picker and Date Range' }],
};
