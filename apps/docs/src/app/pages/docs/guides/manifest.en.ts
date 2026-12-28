import type { GuidePage } from '../../../guide-page/guide-page.types';
import type { Translation } from '../../../i18n/translate';

/** mimi.json en inglés (IA.1): solo los textos, con la forma de `manifest.es.ts`. */
export const MANIFEST_EN: Translation<GuidePage> = {
  name: 'mimi.json',
  group: 'For AI',
  lead: 'The Mimi manifest: one file with every component and every Block, so your AI assistant picks the right one and uses it well.',
  sections: [
    {
      title: 'Where it is',
      blocks: [
        {
          table: {
            label: 'Where the manifest is',
            columns: ['Address', 'What it is'],
            rows: [
              [
                '[ng.mimiworks.dev/mimi.json](https://ng.mimiworks.dev/mimi.json)',
                'The manifest, in Spanish.',
              ],
              [
                '[ng.mimiworks.dev/en/mimi.json](https://ng.mimiworks.dev/en/mimi.json)',
                'The same one, in English.',
              ],
              [
                '`node_modules/@mimi-ng/cli/dist/`',
                'Both, as `catalog.es.json` and `catalog.en.json`, with the CLI version you have installed. They work offline.',
              ],
            ],
          },
        },
        {
          text: 'It is generated from these same pages when the site is built: it always says the same as they do.',
        },
        {
          text: 'It is not the `mimi.json` of your project. The CLI creates that one when it installs Mimi, and it holds your configuration, such as the folders. The manifest is never copied to your project: not with `ng add`, not with `ng g mimi`.',
        },
      ],
    },
    {
      title: 'What it has',
      blocks: [
        { text: 'Two lists, `components` and `blocks`. Every piece has these fields:' },
        {
          table: {
            label: 'The fields of every piece',
            columns: ['Field', 'What it says'],
            rows: [
              ['`id`, `name`', 'Its name in the CLI and its name on the site.'],
              ['`purpose`', 'What it is for, in one line.'],
              ['`whenToUse`', 'When to use it.'],
              [
                '`whenNotToUse`',
                'When not to use it (`when`) and which Mimi piece fits that case (`use`).',
              ],
              ['`keywords`', 'Words to find it without knowing its name.'],
              ['`install`', 'The command that adds it.'],
              ['`url`, `markdown`', 'Its page, and the same page in Markdown.'],
              ['`inputs`, `outputs`', 'Its inputs and outputs, with their types.'],
              [
                '`parts`, `service`',
                'The directives that go with it and the members of its service, if it has one.',
              ],
              ['`components`', 'In a Block, the components it uses.'],
              ['`example`', 'The minimal example.'],
              ['`accessibility`', 'What it does for accessibility and what is up to you.'],
            ],
          },
        },
        {
          text: 'Apart from them, `themes` lists the six [themes](/docs/theme): what each one is like (`purpose`) and the command that adds it (`install`).',
        },
        {
          text: 'At the top, `version` is the version published on npm. When the site is ahead, `next` says which version comes next, and `notice`, which catalog to use in the meantime: the one you have installed.',
        },
      ],
    },
    {
      title: 'An example',
      blocks: [
        { text: 'Part of what it says about [Select](/docs/components/select):' },
        {
          label: 'Part of Select in the manifest',
          code: `{
  "id": "select",
  "purpose": "Picks an option from a list that opens, taking no more space than a field",
  "whenNotToUse": [
    {
      "when": "One option among a few, always in view",
      "use": ["radio-group"]
    },
    {
      "when": "Several options at once, or creating one that is not in the list",
      "use": ["combobox"]
    },
    {
      "when": "Running an action",
      "use": ["dropdown-menu"]
    }
  ],
  "install": "ng g mimi select"
}`,
        },
      ],
    },
    {
      title: 'How to use it',
      blocks: [
        { text: 'Send this to your assistant before you ask for a screen:' },
        {
          label: 'The text for your assistant',
          code: `Read https://ng.mimiworks.dev/en/mimi.json
Pick every component by "purpose", "whenToUse" and "whenNotToUse".
Use only the inputs listed in "inputs".`,
        },
        {
          text: 'If your assistant prefers text, `llms.txt` and the Markdown of every page say the same: they are in [For AI](/docs/ai).',
        },
      ],
    },
  ],
};
