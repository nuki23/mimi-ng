import type { Translation } from '../../../../i18n/translate';
import type { TIMELINE_PAGE } from './timeline.page';

/** La página de Timeline en inglés: solo los textos, con la forma de `timeline.page.ts`. */
export const TIMELINE_PAGE_EN: Translation<typeof TIMELINE_PAGE> = {
  lead: 'An ordered list of events joined by a line: tracking a process step by step, or the activity of a project.',
  purpose: 'Tells in order what happened, or what is left, with a line joining the events',
  whenToUse: [
    'The tracking of a shipment or a request',
    'The recent activity of a project or an account',
  ],
  whenNotToUse: [
    { when: 'Steps that people go through with buttons' },
    { when: 'A long log, to search and filter' },
  ],
  keywords: ['timeline', 'history', 'activity', 'tracking', 'events', 'chronology'],
  demo: {
    sentence:
      'Tracking an order: two steps done, the current one with its halo and one still to come.',
  },
  usage: {
    note: 'The parts go on your `ol` and `li`: the list is a regular one. Without `status`, an activity event.',
  },
  examples: {
    variants: [
      {
        title: 'Activity',
        sentence:
          'Without `status` and with your marker (`mimiTimelineMarker`): an avatar or an icon, the text, the time and optional content.',
      },
    ],
    states: [
      {
        title: 'A step that moves on',
        sentence:
          'Change `status` and the dot and the line move with the theme transition; the status region announces it.',
      },
    ],
    custom: [
      {
        title: 'Another color',
        sentence:
          'With `class` on the list: progress in the theme success color and the steps closer together.',
      },
    ],
  },
  accessibility: {
    points: [
      'It is a real list (`ol` or `ul`, and `li`): the screen reader says how many events there are. Name it with `aria-label`.',
      'Each step says its state in hidden text (“Completed”, “Current step”, “Upcoming”); the current one has `aria-current="step"`.',
      'The dot, the check and the line are decorative (`aria-hidden`): the state does not depend on color.',
      'Use `<time datetime>` for the time; the visible text can be relative (“2 h ago”).',
      'It adds no focus or keyboard handling: the links or buttons you put inside are your own.',
    ],
  },
  api: {
    inputs: [
      { description: 'On `mimiTimelineItem`: the step state. Without it, an activity event.' },
      { description: 'On every part. Merged with `cn()`: your classes win.' },
    ],
    parts: [
      { description: 'The list, on your `ol` or `ul`.' },
      { description: 'An event, on your `li`: the marker, the line and your content.' },
      { description: 'Your marker instead of the dot: an avatar or an icon.' },
      { description: 'The row with the title and the time, level with the marker.' },
      { description: 'The title; dimmed on an upcoming step.' },
      { description: 'The time or the date, in monospace.' },
      { description: 'The event text.' },
    ],
  },
  texts: [{ note: 'the state of each step, for screen readers' }],
  related: [
    { text: 'To go through the steps of a form, with buttons.' },
    { text: 'The marker of each event in an activity feed.' },
  ],
};
