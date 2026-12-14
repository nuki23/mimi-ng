import type { Translation } from '../../../i18n/translate';
import type { STATES_ES } from './states.es';

/** Estados en inglés (1.0-22): solo los textos, con la forma de `states.es.ts`. */
export const STATES_EN: Translation<typeof STATES_ES> = {
  name: 'States',
  group: 'Guides',
  lead: 'Every form control with each state forced into view: hover, focus, click, disabled, read-only and error.',
  intro: [
    {
      text: 'They all use the same set of states (`utils/field-styles.ts`). On click, they all press down and their halo grows, like Button (the text fields too); with "reduce motion", they do not press down. Switch the site mode (top right) to see them in light and dark.',
    },
  ],
  sections: [
    {
      title: 'Controls by state',
      blocks: [{ label: 'The controls in each state' }],
    },
    {
      title: 'Panels in a scrolling container',
      blocks: [
        {
          text: 'Open a panel and scroll inside the box: the panel follows its field and closes when the field leaves the box’s view.',
        },
        { label: 'Panels inside a scrolling box' },
      ],
    },
  ],
};
