import type { Translation } from '../../../i18n/translate';
import type { INSTALLATION_ES } from './installation.es';

/** Instalación en inglés (1.0-22): solo los textos, con la forma de `installation.es.ts`. */
export const INSTALLATION_EN: Translation<typeof INSTALLATION_ES> = {
  name: 'Installation',
  group: 'Get started',
  lead: 'Mimi is installed with a CLI that copies the components into your project. From then on, the code is yours.',
  intro: [
    {
      text: 'Coming from PrimeNG or NG-ZORRO? The [migration guide](/docs/migration) has the equivalent of each component and how to move your screens over gradually.',
    },
  ],
  sections: [
    {
      title: 'Requirements',
      blocks: [
        { text: 'Angular 22.3 or later and Tailwind CSS 4. For a new project:' },
        { label: 'Create a project' },
        {
          text: 'If your project already exists and does not use Tailwind yet, follow the [Tailwind CSS guide for Angular](https://tailwindcss.com/docs/installation/framework-guides/angular). Mimi checks it before starting: if something is missing, it stops with a message that explains what to do. It does not change your files; only the CLI stays in your `devDependencies`, because Angular installs it before running it.',
        },
      ],
    },
    {
      title: 'Install Mimi',
      blocks: [
        { text: 'Install the CLI as a dev dependency and set up the project:' },
        { label: 'Install Mimi' },
        {
          text: 'This is what changes in your project. If you run it again it does not duplicate anything: it tells you Mimi was already set up.',
        },
        {
          table: {
            label: 'What changes',
            columns: ['File', 'What changes'],
            rows: [
              [
                '`src/styles.css`',
                'Imports the Mimi theme right after `@import "tailwindcss"` and, with Tailwind 4.1 or later, excludes `.mimi/` from Tailwind’s scan (`@source not "../.mimi";`).',
              ],
              [
                '`tsconfig.json`',
                'Adds the `@/components/ui/*` alias pointing to the components folder, without removing your comments or your paths. If `tsconfig.app.json` has its own paths, there too.',
              ],
              [
                '`angular.json`',
                'Adds `@mimi-ng/cli` to `cli.schematicCollections`, after `@schematics/angular`: that way both `ng g mimi` and `ng g component` work.',
              ],
              [
                '`package.json`',
                'Adds `clsx`, `tailwind-merge` and `class-variance-authority`, and installs them with your package manager (pnpm, npm, yarn or bun).',
              ],
              [
                '`src/app/components/ui/`',
                'Copies the theme (`theme/`) and the base utilities (`utils/cn.ts` and `utils/control-styles.ts`).',
              ],
              ['`mimi.json`', 'Creates the Mimi configuration.'],
              ['`.mimi/`', 'Keeps the original copies of the files and their versions.'],
            ],
          },
        },
        { title: 'Options' },
        {
          table: {
            label: 'ng add options',
            columns: ['Option', 'What it does'],
            rows: [
              [
                '`--icons`',
                'Installs `@lucide/angular` for your icons. If the terminal is interactive, it asks; if not, it does not install it.',
              ],
              ['`--project`', 'Picks the application if the workspace has several.'],
              [
                '`--overwrite`',
                'Replaces the Mimi files you modified. Your version stays in `.mimi/base/`, to compare.',
              ],
            ],
          },
        },
        { label: 'Install Mimi with the icons' },
      ],
    },
    {
      title: 'Add components',
      blocks: [
        {
          text: 'Each component is copied to `src/app/components/ui/<name>`, along with what it needs (for example, FormField brings `utils/field-state.ts`), and any missing dependencies are installed:',
        },
        { label: 'Add Button' },
        { text: 'You can ask for several at once:' },
        { label: 'Add several components' },
        {
          text: 'Without names, the CLI shows a menu to pick them (in an interactive terminal):',
        },
        { label: 'Pick from a menu' },
      ],
    },
    {
      title: 'Use them',
      blocks: [
        {
          text: 'Import the component with the `@/components/ui` alias in your standalone component.',
        },
        { label: 'Use Button' },
      ],
    },
    {
      title: 'More details',
      blocks: [
        {
          summary: 'If you modified a component',
          blocks: [
            {
              text: 'Components you modified are never overwritten unless you ask: when you run `ng g mimi` again, they are skipped with a warning. With `--overwrite` they are replaced by the Mimi version, and your copy stays in `.mimi/base/<file>.modificado`. How to move to a new version, step by step, is in [Updating](/docs/updating).',
            },
            { label: 'Replace a modified component' },
            {
              text: 'The ones you did not touch are updated with `ng g mimi --all` and a new version of the CLI, and it tells you which ones (for example, button from 0.12.0 to 0.13.0). If only their format (your Prettier) or their line endings changed, they do not count as modified.',
            },
            {
              text: 'The theme is updated too (`components/ui/theme/` and the utilities that `ng add` copied), if you did not modify it: new components use new tokens. If you modified it, it is left alone: if it did not change in the new version, the update goes on and says so; if it did, the warning tells you what to do.',
            },
            {
              text: 'All or nothing: if you modified a file of a component from an earlier version, none of its files is updated (so versions do not mix), nor the components that need it (Confirm uses Button). The warning says which one was not updated and why. To update it, use `--overwrite` and apply your changes again, or adapt it by hand comparing with the original copy in `.mimi/base/`, and say so with `--adapted`.',
            },
            {
              text: 'No mismatched pieces: if what you modified would stay on its version while something it uses is updated (your old Button with the new theme, or your Data Table with the new table), the CLI changes nothing and shows you the plan with three ways out: `--overwrite` on what you modified, adapt it by hand and say so with `--adapted`, or `--partial` to apply what it can (it may not compile until you adapt it). A Block you modified does not stop it: it is your screen.',
            },
            { text: 'To see the plan without changing anything, `--dry-run`:' },
            { label: 'See the plan without changing anything' },
          ],
        },
        {
          summary: 'mimi.json and the .mimi/ folder',
          blocks: [
            {
              text: '`mimi.json` is the Mimi configuration: where the global CSS and the components folder are, and which version of each component you have.',
            },
            {
              text: '`aliases.blocks` is the folder for Blocks that are a section (part of a page) and `aliases.pages`, the one for those that are a whole page (`ng g mimi login-01` generates `src/app/pages/login/`). Both are paths relative to the project root and you can change them; if they are missing, the CLI uses these and writes them the first time. Each Block you add goes into `blocks`, with its version and, if it is a page, its folder and its name.',
            },
            { label: 'mimi.json' },
            {
              text: '`.mimi/` keeps the original copy of each file Mimi wrote (`.mimi/base/`) and its version (`.mimi/manifest.json`). With those copies, Mimi knows what you changed.',
            },
            {
              text: 'Commit .mimi/ to git: without it, Mimi cannot tell your changes apart and would treat all your components as modified.',
            },
          ],
        },
        {
          summary: 'Keep Tailwind from scanning .mimi/',
          blocks: [
            {
              text: 'Tailwind looks for classes in the whole project except what git ignores, and `.mimi/` goes into git: unless you exclude it, your CSS also carries the classes of the original copies, even if you already changed them in your components. `ng add` leaves it like this in `src/styles.css`:',
            },
            { label: 'src/styles.css' },
            {
              text: 'If you set up the CSS by hand, or installed Mimi with 0.3.0 or earlier, add the line `@source not "../.mimi";` after `@import "tailwindcss"`. The path is relative to your global CSS, up to the `.mimi/` folder at the workspace root. `ng g mimi` warns you, with the exact line, if it is missing. It needs Tailwind 4.1 or later: 4.0 does not understand `@source not` (do not add it; update Tailwind).',
            },
          ],
        },
        {
          summary: 'When to use the long form of the command',
          blocks: [
            {
              text: '`ng g mimi` works because `ng add` registered Mimi in `schematicCollections`, inside `angular.json`. If Mimi is not in that list (for example, because you edited it or another tool replaced it), the Angular CLI does not find `mimi` and you need the long form, which names the package and always works:',
            },
            { label: 'The long form' },
            {
              text: 'If you have not run `ng add @mimi-ng/cli` yet, neither works: the Mimi configuration (`mimi.json`) is missing, and the CLI asks you to run it first.',
            },
          ],
        },
        {
          summary: 'If you use pnpm',
          blocks: [
            {
              text: 'Since pnpm 10, dependency install scripts are blocked except the ones you approve. Angular’s (esbuild, lmdb…) stay pending, and until you approve them, `pnpm add` (and the install that `ng add` and `ng g mimi` run) can fail with:',
            },
            { label: 'The pnpm error' },
            { text: 'Approve them with:' },
            { label: 'Approve the scripts' },
            { text: 'Or by hand, setting `true` in `allowBuilds`:' },
            { label: 'pnpm-workspace.yaml' },
            { title: 'Newly published versions' },
            {
              text: 'Since pnpm 11, `minimumReleaseAge` defaults to 1440 minutes: pnpm waits 24 hours before installing a newly published version. If `minimumReleaseAgeStrict` is not set, pnpm installs a version that does not meet that wait anyway, so the install does not fail. More details in the [pnpm documentation](https://pnpm.io/settings/dependency-resolution#minimumreleaseage).',
            },
            { title: 'In CI' },
            {
              text: '`ng add @mimi-ng/cli` runs on your machine: it adds dependencies and updates the lockfile, which you push to the repository with the rest. In CI, `ng add` does not run. pnpm installs there with `frozen-lockfile`, and if the lockfile does not have the dependencies Mimi added, it fails with `ERR_PNPM_OUTDATED_LOCKFILE`.',
            },
          ],
        },
        {
          summary: 'If the components show up without styles',
          blocks: [
            {
              text: 'If `ng build` succeeds but the components show up without styles, and the compiled CSS is much smaller than usual (in one test, about 33 kB instead of about 100 kB), your system may be blocking Tailwind’s native binary. We saw it on Windows, with Application Control, which blocked the Tailwind 4.3.5 binary: Tailwind then uses a fallback that does not scan your files, and gives no error. It is not a Mimi issue, but you will notice it here.',
            },
            {
              text: 'To check, look for a class from your components (for example `bg-background`) in the `styles-*.css` of `dist/<project>/browser`: if it is not there, Tailwind scanned nothing. And to see whether it is the block, load the binary from the project root (Windows x64):',
            },
            { label: 'Load the Tailwind binary' },
            {
              text: 'If it fails with `ERR_DLOPEN_FAILED` (on Windows in English: "An Application Control policy has blocked this file"), you have two paths: allow that file in your system’s policy (with whoever manages it), or pin a Tailwind version whose binary does load. In the test where we saw it, 4.3.3 loaded:',
            },
            { label: 'Pin Tailwind 4.3.3' },
            {
              text: 'Do not turn off your machine’s security policy for this. With another version, or on another machine, the result may differ.',
            },
          ],
        },
        {
          summary: 'Browsers for viewing this site',
          blocks: [
            {
              text: 'This site (not the library) uses CSS `@scope` to load the styles of the component pages, so, to display it properly, it needs Chrome 118, Safari 17.4 or Firefox 128 (or newer). The components the CLI copies into your project do not use `@scope`.',
            },
          ],
        },
      ],
    },
  ],
};
