import type { Translation } from '../../../../i18n/translate';
import type { STEPPER_PAGE } from './stepper.page';

/** La página de Stepper en inglés (1.0-22): solo los textos, con la forma de `stepper.page.ts`. */
export const STEPPER_PAGE_EN: Translation<typeof STEPPER_PAGE> = {
  lead: 'A process in numbered steps, with their status, for sign-ups, checkouts or wizards. On phones, the list turns vertical.',
  purpose: 'Splits a long process into ordered steps, and shows which one people are on',
  whenToUse: [
    'A purchase, a registration or a setup wizard',
    'Forms where each step is validated before moving on',
  ],
  whenNotToUse: [
    { when: 'Sections visited in any order' },
    { when: 'The history or the tracking of something, without buttons' },
    { when: 'Only the percentage of a task' },
  ],
  keywords: ['steps', 'assistant', 'wizard', 'process', 'checkout', 'multi-step form'],
  demo: {
    sentence:
      'Five steps with back and next buttons. Tapping a step’s number also changes step; the current one has `aria-current="step"`.',
  },
  usage: {
    note: '`value` is the step index, from 0. With `linear`, you cannot move past a step whose `form` is invalid.',
  },
  examples: {
    sizes: [
      {
        title: 'Sizes',
        sentence: '`size` changes the circle (28, 32 or 40 px) and the texts.',
      },
    ],
    variants: [
      {
        title: 'Vertical and states',
        sentence:
          '`orientation="vertical"`, with the states: completed, error (`error`), current, pending and an `optional` step.',
      },
    ],
    advanced: [
      {
        title: 'Linear with Signal Forms',
        sentence:
          'Each step’s form part goes in `form`. Next on an empty field won’t advance: it marks it and shows the error.',
      },
      {
        title: 'Linear with Reactive Forms',
        sentence: 'The same with one `FormGroup` per step, in `form` and in `formGroup`.',
      },
    ],
    custom: [
      {
        title: 'With class',
        sentence: '`class` goes on the host and is merged with `cn()`: here, inside a card.',
      },
    ],
  },
  accessibility: {
    points: [
      'The steps are an ordered list (`ol`) with a name (`aria-label`); the current one has `aria-current="step"`.',
      'Each step is a button: "Step 2 of 5: Shipping, Current". Unreachable ones have `aria-disabled`.',
      'When the step changes, a `role="status"` announces it: "Step 3 of 5: Payment".',
      'The step content is a group named after the step; the others are hidden.',
      'With `linear`, Next marks the invalid form as touched: its errors show and the step is marked as an error.',
      'The status does not rely on color alone: the circle changes its icon and the text says it.',
    ],
  },
  api: {
    inputs: [
      { description: 'Index of the current step, from 0. Supports `[(value)]`.' },
      { description: 'One at a time, only from a valid step (optional ones never block).' },
      { description: 'Horizontal turns vertical below 640 px.' },
      {
        default: "'md' (or the container’s, with mimiSize)",
        description: 'Circle and texts of the steps.',
      },
      { description: 'Name of the step list.' },
      { description: 'Host classes, merged with `cn()`.' },
    ],
    outputs: [
      { description: 'The current step changed.' },
      { description: 'Next from the last step, with its form valid.' },
    ],
    parts: [
      {
        description:
          'The list and the content. `next()`, `prev()`, `goTo(i)`, `isFirst()` and `isLast()`.',
      },
      {
        description:
          '`title`, `description`, `optional`, `completed`, `error`, `disabled` and `form`.',
      },
      { description: 'On your button: goes to the next step (or emits `finish`).' },
      { description: 'On your button: goes back to the previous step.' },
    ],
  },
};
