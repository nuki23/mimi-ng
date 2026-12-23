import type { Translation } from '../../../i18n/translate';
import { FOUNDATION_TEXTS } from './foundations.data';
import type { FOUNDATIONS_ES } from './foundations.es';

/** Las filas de «Textos e idioma» con los nombres de componente que llevan español traducidos. */
const TEXT_COMPONENTS_EN: Readonly<Record<string, string>> = {
  'Chip (Tags Input y Combobox)': 'Chip (Tags Input and Combobox)',
  'Calendario, Date Picker y Date Range': 'Calendar, Date Picker and Date Range',
};

/** Fundamentos en inglés (1.0-22): solo los textos, con la forma de `foundations.es.ts`. */
export const FOUNDATIONS_EN: Translation<typeof FOUNDATIONS_ES> = {
  name: 'Foundations',
  group: 'Guides',
  lead: 'What to know before using Mimi: what the CLI copies, how to import, where `class` goes, accessibility and the technical base.',
  sections: [
    {
      title: 'What the CLI copies',
      blocks: [
        {
          text: '`ng add @mimi-ng/cli` copies the theme (`theme/`) and two utilities to `src/app/components/ui/`: `cn`, which merges your classes with the component’s, and `control-styles`, with the focus, disabled and pressed styles the controls share. The rest of what it does (the theme import, the alias, the dependencies) is in [Installation](/docs/installation).',
        },
        {
          text: 'Each `ng g mimi <name>` copies the component’s folder and whatever it needs:',
        },
        {
          items: [
            '`utils/field-state.ts` (the form state: Input, Textarea, Switch, Checkbox, FormField, Select and Pagination).',
            '`utils/overlay.ts` (position and animation of the panels: Popover, Tooltip, the menus, Select, Dialog, Confirm, Toast and Pagination).',
            'Other components: Confirm brings Dialog and Button; Toast, Button; Pagination, Button, Input and Select; Dropdown Menu and Context Menu, the menu items (`menu/`).',
            'Any missing packages (see "Technical base").',
          ],
        },
        { label: 'Folders after ng add and ng g mimi select' },
        {
          text: 'All of that is your code: you can read and modify it. The `.mimi/` folder keeps the original of each file, so Mimi knows what you changed (see "Compatibility and updates").',
        },
      ],
    },
    {
      title: 'How to import',
      blocks: [
        {
          text: 'A one-piece component is imported on its own: `MimiButton`, `MimiPagination`. Multi-piece ones come with an array of all their pieces, `Mimi<Nombre>Imports`: Card, Avatar, FormField, Popover, Dropdown Menu, Context Menu, Select, Dialog, Tabs and Toolbar.',
        },
        {},
        {
          text: 'If you import only one piece, Angular does not recognize the others. With an element (`<mimi-avatar-fallback>`) the build fails, but with an attribute (`mimiPopoverTrigger`) there is no error: the button stays plain HTML and opens nothing. That is why the array is the better choice.',
        },
        {
          text: 'Toast and Confirm have no template: you use them from code, with `injectMimiToast()` and `injectMimiConfirm()`.',
        },
      ],
    },
    {
      title: 'Where class goes',
      blocks: [
        {
          text: '`class` goes to the component’s main visible element; if there is also a separate panel, use `panelClass`. Your classes are merged with the component’s and, if they clash, yours win: `<button mimiBtn class="w-full h-12">`.',
        },
        {
          table: {
            label: 'Where class goes',
            columns: ['Component', 'Where it goes'],
            rows: [
              ['Button, Input, Textarea, Badge, Card…', 'class → the element'],
              ['Switch and Checkbox', 'class → the wrapper (with the text)'],
              ['Select', 'class → the trigger; panelClass → the panel'],
              [
                'Popover, Dropdown Menu, Context Menu, Dialog',
                'class → the panel (the only thing they draw; the trigger is yours)',
              ],
              ['Tabs', 'class → the tab row; panelClass → the panels'],
              ['Toolbar and Pagination', 'class → the pill'],
              ['Tooltip (directive)', 'mimiTooltipClass → the tooltip'],
              ['Toast and Confirm', 'class as an option of the call'],
            ],
          },
        },
      ],
    },
    {
      title: 'Variant and tone',
      blocks: [
        {
          text: 'They are two separate things. `variant` is how it looks: `solid`, `soft`, `outline`, `ghost` and `link`. `tone` is which color: `primary`, `secondary`, `success`, `warning`, `info` and `danger`. In Button and Badge, without `tone` each variant uses its natural tone: solid, soft and link are primary; outline and ghost, secondary (neutral). `data-variant` and `data-tone` show the resolved values.',
        },
        {},
        {
          text: 'The other components use a subset of that same list; there are no other tone names. Without `tone`, each one uses its natural color ("neutral" is not a value you write):',
        },
        {
          table: {
            label: 'Tones by component',
            columns: ['Component', 'Values'],
            rows: [
              [
                'Toast',
                'the tone comes from the method: success(), info(), warning(), error() (danger); toast(), no tone · variant: outline, solid',
              ],
              ['Confirm', 'tone: primary (default), danger'],
              ['Menu items', 'tone: danger (without tone, the normal color)'],
              ['Tabs', 'variant: underline, pill (no tone)'],
              ['Pagination', 'variant: inline, floating (no tone)'],
            ],
          },
        },
      ],
    },
    {
      title: 'Customize',
      blocks: [
        {
          text: 'Tokens are `--mimi-*` CSS variables on three levels, in cascade: the global ones (`--mimi-primary`, `--mimi-radius`), the ones shared by the controls (`--mimi-control-height`) and each component’s own (`--mimi-button-height`). If you do not define a component’s token, it takes the shared one, and that one the global. Each component page lists its own under "CSS variables".',
        },
        {
          text: 'A component’s colors, only in CSS (they change between light and dark). Global colors, in CSS or in the preset:',
        },
        {},
        {
          text: 'Sizes, radii and timings, in the preset, with `provideMimiTheme()`, which also accepts the global colors (`colors` and `darkColors`):',
        },
        {},
        {
          items: [
            'A preset color wins over the same color in your `:root`: define each color in one place only.',
            'If you give `colors` without `darkColors`, dark mode keeps the base color.',
            'For a single instance, `class`; for a whole component, you can also edit its file.',
          ],
        },
      ],
    },
    {
      title: 'Texts and language',
      blocks: [
        {
          text: 'The texts Mimi adds (accessible names, announcements, error messages) come in English. Each component with texts ships its Spanish version:',
        },
        {
          table: {
            label: 'Texts by component',
            columns: ['Component', 'Function', 'Spanish', 'File'],
            rows: FOUNDATION_TEXTS.map((r) => [
              TEXT_COMPONENTS_EN[r.component] ?? r.component,
              `\`${r.provider}()\``,
              `\`${r.spanish}\``,
              `\`${r.file}\``,
            ]),
          },
        },
      ],
    },
    {
      title: 'Forms',
      blocks: [
        {
          text: 'They work with Angular’s three systems, without adapters: Signal Forms (`[formField]`), Reactive Forms (`formControlName`) and `ngModel`. Input and Textarea are directives on the native element; Switch and Checkbox implement `FormCheckboxControl` and Select `FormValueControl`. `mimi-form-field` shows the label and the first error without you writing anything. Complete forms, with both systems, in the [Forms](/docs/forms) guide.',
        },
        {},
        {
          text: 'To recognize Signal Forms, the field state loads about 10 kB of `@angular/forms/signals` even if you only use Reactive Forms or ngModel: it is the documented way to do it.',
        },
      ],
    },
    {
      title: 'Accessibility',
      blocks: [
        { title: 'What Mimi does' },
        {
          items: [
            'Keyboard following the WAI-ARIA patterns (APG) in the menus, Select, Tabs, Toolbar and Dialog; Tooltip follows WCAG 1.4.13 (it opens on focus and Escape closes it without moving focus); Toast is reachable with F8.',
            'Focus always visible: a test checks that no component removes its focus ring.',
            'AA contrast (4.5:1) in every variant and tone combination of Button and Badge, at rest and on hover, in light and dark, with an automated test on the tokens.',
            'Reduced motion (`prefers-reduced-motion`): no scaling on press and no sliding; panels and toasts appear without animation, the Skeleton stays still and the Tabs indicator changes without sliding. Spinners keep spinning.',
            'Its own names and announcements (in English or Spanish): the internal buttons, the regions, the Toast and Pagination announcements and the FormField error message.',
            'Development warnings when a name is missing: Dialog without a title, Popover and Context Menu without a name, the Toolbar or one of its buttons without `aria-label`, and an icon-only tab without `label`.',
            'How it is tested: automated tests, the keyboard in real Chrome and NVDA on the Select.',
          ],
        },
        { title: 'What is up to you' },
        {
          items: [
            'The name of icon-only buttons: `<button mimiBtn size="icon" aria-label="Cerrar">`.',
            'The `aria-label` of the regions: Toolbar, Tabs, and each pagination if there is more than one on the page.',
            'The contrast of the colors you change.',
            'Not putting essential information only in a tooltip: it is not shown on touch screens.',
            'The alternative text of images (Avatar) and the logical order of your page.',
          ],
        },
        {
          text: 'The target level, how it is checked, the known limits and how to report a problem are in the [accessibility statement](/docs/accessibility); the browsers and screen readers tested, in [Compatibility](/docs/compatibility).',
        },
      ],
    },
    {
      title: 'Technical base',
      blocks: [
        {
          text: 'The accessibility of a Select or a menu is very hard to get right by hand. That is why Mimi uses two official packages from the Angular team internally: `@angular/aria` (keyboard, focus and ARIA attributes) and `@angular/cdk` (panel positioning, dialogs, announcements and focus). Their fixes reach you with `ng update`.',
        },
        {
          table: {
            label: 'Technical base',
            columns: ['Uses', 'Components'],
            rows: [
              [
                'Only Angular and Tailwind',
                'Avatar, Badge, Button, Button Group, Card, Empty, Scroll Area, Separator, Skeleton and Timeline',
              ],
              [
                '@angular/forms (already in your project)',
                'Input, Input Group, Textarea, Switch, Checkbox and FormField',
              ],
              [
                '@angular/cdk',
                'Popover and Tooltip (positioning), Dialog, Confirm and Image Preview (dialog), Sheet and Sidebar (sheet), Toast (announcements) and Toolbar (FocusKeyManager)',
              ],
              ['@angular/aria and @angular/cdk', 'Select, Dropdown Menu, Context Menu and Tabs'],
              [
                '@angular/cdk, plus Select and Input',
                'Pagination (announcements; the page size selector arrives with @defer)',
              ],
            ],
          },
        },
        {
          text: 'The Toolbar uses the CDK’s `FocusKeyManager` instead of aria: that way its buttons stay native (Enter, Space and click work as always).',
        },
        {
          items: [
            'They are never part of Mimi’s API: no exposed inputs, types or directives. If aria or the CDK change, Mimi absorbs it internally and your code that uses the components stays the same (the copied file may need the new Mimi version).',
            'The CLI installs them when a component needs them: `@angular/aria` at the exact version of your `@angular/cdk` (aria requires it), and if you have neither, both at the version of your `@angular/core`.',
            'For the components with panels, the CLI adds the CDK styles to your global CSS, once and after the theme (if it cannot find your global CSS, it asks you to add them by hand):',
          ],
        },
      ],
    },
    {
      title: 'Bundle size',
      blocks: [
        {
          text: 'You pay for each component only if you use it: it is your code and the build leaves out what you do not import. aria and the CDK arrive only with the components that use them, and if those components are in lazy routes, they do not touch your initial JS.',
        },
        {
          text: 'For example, Pagination loads the page size selector (Select, aria and the overlay: about 105 kB raw, 28 kB gzip) with `@defer`, only if you use `pageSizeOptions`. `@defer` adds its part of Angular to your app once (about 6.5 kB raw, 2.3 kB gzip).',
        },
        {
          text: 'Use lazy routes (`loadComponent`) for pages with overlays. In a project just created with `ng new`, a page with Select, Dialog and Toast loaded from the start leaves the initial bundle at about 564 kB raw, and `ng build` shows a warning: the budget that `ng new` puts in `angular.json` warns from 500 kB (and fails from 1 MB).',
        },
        {
          text: 'It is only a warning from the default budget, not a Mimi error: with that page in a lazy route, the initial JS includes neither those components nor the CDK.',
        },
      ],
    },
    {
      title: 'Compatibility and updates',
      blocks: [
        {
          text: 'Mimi is at 0.x: until it reaches 1.0, the API can change between minor versions, and what changes, changes in that version, without old transition names. The CHANGELOG says in each version what breaks and how to update. It works with Angular 22 or later and Tailwind CSS 4.',
        },
        {
          text: 'To update a component, first update `@mimi-ng/cli` and run `ng g mimi <name>` again. It updates the component, what it needs and the theme, if you did not modify them. The unit is the component: if you modified any of its files, none of them is updated (nor the components that depend on it), and a warning tells you why and what to do; `--overwrite` replaces them.',
        },
        {
          text: 'The same goes for the theme: if you modified it, it is not touched. The details are in [Installation](/docs/installation).',
        },
      ],
    },
  ],
};
