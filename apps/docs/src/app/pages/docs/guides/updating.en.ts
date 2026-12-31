import type { Translation } from '../../../i18n/translate';
import type { UPDATING_ES } from './updating.es';

/** La guía «Actualizar» en inglés: solo los textos, con la forma de `updating.es.ts`. */
export const UPDATING_EN: Translation<typeof UPDATING_ES> = {
  group: 'Guides',
  name: 'Updating',
  lead: 'How to move a project to the new version of Mimi: one command updates everything you have and never overwrites what you changed.',
  sections: [
    {
      title: 'Step by step',
      blocks: [
        {
          text: 'Start with your changes committed to git, so you can compare and go back. Then install the new version of the CLI and update everything:',
        },
        { label: 'Update Mimi' },
        {
          text: '`--all` brings the components, the Blocks, their utilities and the themes you already have up to date; it adds nothing you do not use, except what the new version needs. The summary says what went from which version to which. To see the plan without changing anything:',
        },
        { label: 'See the plan without changing anything' },
        {
          text: 'When it finishes, run `ng build` and check what changed in the [CHANGELOG](https://github.com/nuki23/mimi-ng/blob/main/CHANGELOG.md). With a name (`ng g mimi button`), only that component and what it needs are updated; if others are left behind, the CLI tells you which ones.',
        },
      ],
    },
    {
      title: 'What you changed',
      blocks: [
        {
          text: 'What you modified is not overwritten. If it can stay as it is, it is skipped with a warning and the rest is updated. If it would leave pieces that do not fit (your old Button with the new theme), nothing changes, and you choose:',
        },
        {
          table: {
            label: 'What to do with what you modified',
            columns: ['You want', 'Command', 'What happens'],
            rows: [
              [
                'The new version',
                '`ng g mimi button --overwrite`',
                'It replaces your copy. Yours stays in `.mimi/base/`, as `<file>.modificado`, so you can apply your changes again.',
              ],
              [
                'To keep yours, already adapted',
                '`ng g mimi button --adapted`',
                'Your copy is not touched, and Mimi takes it as up to date. Before that, bring over what changed by hand. It only counts for what you name; the theme is called `theme`.',
              ],
              [
                'To go on with the rest',
                '`ng g mimi --all --partial`',
                'It applies what it can. The project may not compile until you adapt yours.',
              ],
            ],
          },
        },
        {
          text: 'After `--overwrite` or `--adapted`, run `ng g mimi --all` again. A Block you modified stops nothing: it is your screen, and it stays as you left it.',
        },
        {
          text: 'Changing only the format (with Prettier) or the line endings does not count as modifying. A comment of yours does.',
        },
        {
          text: 'Keep the .mimi/ folder in git. It has the original copy of each file: without it, Mimi cannot know what you changed, and whatever is different stays as it is.',
        },
      ],
    },
    {
      title: 'On Windows',
      blocks: [
        {
          items: [
            'Windows line endings (CRLF, the ones git writes with `core.autocrlf`) do not count as a change, and each file keeps its own.',
            'A file saved with another encoding (not UTF-8) is not rewritten: save it as UTF-8 in your editor if you want Mimi to update it.',
            'If a file is read-only, the CLI says so before writing anything. Remove that attribute and try again.',
            'If the components have no styles afterwards, Windows may be blocking the Tailwind binary: how to check it is in [Installation](/docs/installation).',
          ],
        },
      ],
    },
    {
      title: 'If the CLI stops',
      blocks: [
        {
          table: {
            label: 'Why the CLI stops or warns',
            columns: ['What it says', 'What to do'],
            rows: [
              [
                'Another Mimi command is writing',
                'Wait for it to finish: two at once would leave the record half done.',
              ],
              [
                'Your project has Mimi from a later version than the CLI',
                'Someone on the team already updated. Install that version of the CLI, or a newer one.',
              ],
              [
                '`.mimi/manifest.json` is damaged',
                'It is usually an unresolved git conflict. Resolve it and try again.',
              ],
              [
                '`@angular/cdk` or `@angular/aria` is earlier than 22.3.2',
                'Update them with `ng update @angular/cdk @angular/aria`. Mimi warns you, but does not change them for you.',
              ],
            ],
          },
        },
      ],
    },
    {
      title: 'Remove a component',
      blocks: [
        {
          text: 'Delete its folder (`src/app/components/ui/<name>`). The next time you use `ng g mimi`, Mimi removes it from `mimi.json` and from `.mimi/`, and tells you.',
        },
      ],
    },
  ],
};
