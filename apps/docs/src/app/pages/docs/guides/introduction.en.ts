import type { Translation } from '../../../i18n/translate';
import { INTRODUCTION_COMPONENTS } from './introduction-components';
import type { INTRODUCTION_ES } from './introduction.es';

/** Introducción en inglés (1.0-22): solo los textos, con la forma de `introduction.es.ts`. */
export const INTRODUCTION_EN: Translation<typeof INTRODUCTION_ES> = {
  name: 'Introduction',
  group: 'Get started',
  lead: 'Angular 22 and Tailwind CSS 4 components you don’t install as a dependency: the CLI copies the code into your project, where it is yours.',
  sections: [
    {
      title: 'What is Mimi?',
      blocks: [
        {
          text: 'Each component is a standalone Angular file with Tailwind classes and `--mimi-*` CSS variables. You can read it, change it or delete it without asking anyone.',
        },
        {
          text: 'They ship as source code, like shadcn/ui, with a single prefix (`mimi`) and an optional typed theme, in the style of PrimeNG presets. The main goal: that they are very easy to use.',
        },
      ],
    },
    {
      title: 'Why Mimi',
      blocks: [
        {
          cards: [
            {
              title: 'Updates that respect your changes',
              text: 'Components you modified are never overwritten; the ones you did not touch update themselves. If something does not fit, nothing changes: `--dry-run` shows the plan.',
            },
            {
              title: 'One mental model',
              text: 'One prefix and all the code in your project. What you see in the docs is what the CLI delivers.',
            },
            {
              title: 'Familiar if you come from PrimeNG or NG-ZORRO',
              text: 'Select with search, dialogs and confirmations from code, notifications and typed presets.',
            },
            {
              title: 'Forms ready to go',
              text: 'Fields turn red and show the error on their own, based on the form’s validators.',
            },
          ],
        },
      ],
    },
    {
      title: 'How it works',
      blocks: [
        {
          steps: [
            {
              title: 'The CLI copies',
              text: '`ng g mimi` writes the component to `src/app/components/ui`. No package to update blindly.',
            },
            {
              title: 'One prefix',
              text: 'Directives and components start with `mimi`. No `p-`, no `nz-`, no intermediate layers.',
            },
            {
              title: 'Optional theme',
              text: 'The `--mimi-*` variables work on their own. If you want more control, a typed preset defines them.',
            },
          ],
        },
      ],
    },
    {
      title: 'Components',
      blocks: [
        {
          label: 'Available components',
          links: INTRODUCTION_COMPONENTS.map((c) => ({ label: c.name })),
        },
      ],
    },
    {
      title: 'Guides',
      blocks: [
        {
          cards: [
            {
              title: 'Customization',
              text: 'The preset, CSS variables, sizes, dark mode and `class`.',
            },
            {
              title: 'Forms',
              text: 'Complete forms with Signal Forms and with Reactive Forms.',
            },
            {
              title: 'Icons',
              text: 'Your icons inside the components.',
            },
            {
              title: 'Testing',
              text: 'How to test a screen with Select, Confirm and Dialog.',
            },
            {
              title: 'Updating',
              text: 'Bring what you copied up to date, without losing your changes.',
            },
            {
              title: 'Accessibility',
              text: 'What Mimi meets, how it is checked and its limits.',
            },
            {
              title: 'Compatibility',
              text: 'Angular, Tailwind and Node versions, browsers and screen readers.',
            },
            {
              title: 'Migrate from PrimeNG / NG-ZORRO',
              text: 'Component and API equivalents.',
            },
          ],
        },
      ],
    },
    {
      title: 'Why "Mimi"',
      blocks: [
        {
          text: 'Mimi comes from "mi, mi" (Spanish for "my, my"): my components, my tools, my projects. It started as what I used in my own projects.',
        },
        {
          text: 'But the idea I care about most is the opposite: that what you build with Mimi is yours. That is why Mimi is not installed as a closed box: the CLI copies each component into your project and, from that moment on, the code is yours. You can change it however you want, and Mimi respects your changes when new versions come out.',
        },
        { text: 'Mimi was born as "mine". It promises to be yours.' },
      ],
    },
  ],
};
