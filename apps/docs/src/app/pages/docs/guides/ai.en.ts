import type { GuidePage } from '../../../guide-page/guide-page.types';
import type { Translation } from '../../../i18n/translate';
import { aiMarkdown } from './ai/ai-markdown';

/** El Markdown de las piezas vivas en inglés, con la forma de una traducción. */
type LiveText = Translation<GuidePage['sections'][number]['blocks']>;
const live = aiMarkdown('en') as Record<keyof ReturnType<typeof aiMarkdown>, unknown> as Record<
  keyof ReturnType<typeof aiMarkdown>,
  LiveText
>;

/** Para IA en inglés (1.0-25): solo los textos, con la forma de `ai.es.ts`. */
export const AI_EN: Translation<GuidePage> = {
  name: 'For AI',
  group: 'For AI',
  lead: 'How your AI assistant uses Mimi without getting it wrong: it reads the documentation, writes with the Mimi components and checks its own work.',
  intro: [
    { label: 'The steps of your assistant', markdown: live.flow },
    { label: 'The two levels', markdown: live.levels },
    {
      text: 'Today you can already use `llms.txt`, `mimi.json`, the Markdown of every page and “Copy as Markdown”, in Spanish and in English. What says “Soon” does not exist yet: here you see what it will be like. All of it is optional.',
    },
  ],
  sections: [
    {
      title: 'llms.txt',
      blocks: [
        {
          text: 'All of the Mimi documentation in plain text, so an AI can read it without menus or styles. It is generated from these same pages when the site is built, so it always matches the published version.',
        },
        { label: 'The files and the text for your assistant', markdown: live.files },
        {
          text: 'Do I have to say it every time? Today, yes: in every new conversation. Once `ng g mimi-ai` exists, no longer.',
        },
      ],
    },
    {
      title: 'mimi.json',
      blocks: [
        {
          text: 'The manifest: every component and every Block, as data. It says what each one is for, when to use it and when not to, and which one fits in that case. It also has its inputs, a minimal example and its accessibility.',
        },
        {
          text: 'It is on this site, in Spanish and in English, and inside the CLI package. It is not copied to your project. Where it is and what it has: [mimi.json](/docs/ai/manifest).',
        },
      ],
    },
    {
      title: 'ng g mimi-ai',
      blocks: [
        {
          text: 'A command that will ask which assistant you use and add only what you ask for. It will not touch your code, and `--remove` will take everything out.',
        },
        {
          label: 'The files it will add and the AGENTS.md block',
          markdown: live.install,
        },
      ],
    },
    {
      title: '/mimi commands',
      blocks: [
        {
          text: 'Five commands for your assistant. All of them will search Mimi first and end with `mimi:check`.',
        },
        { label: 'The five commands', markdown: live.commands },
      ],
    },
    {
      title: 'mimi:check',
      blocks: [
        {
          text: 'The check that every command will use. You will also be able to run it yourself, with or without AI. It will look for fixed colors, inputs that do not exist, the old Angular syntax, imports and basic accessibility; the output will also come in JSON for agents.',
        },
        { label: 'An example of the output', markdown: live.check },
      ],
    },
    {
      title: 'MCP',
      blocks: [
        {
          text: '`llms.txt` is the manual the AI reads if you ask it to. The MCP will be tools the AI uses on its own when it needs them, with the API of the version you have installed. `ng g mimi-ai` will set it up.',
        },
        { label: 'The four tools', markdown: live.tools },
      ],
    },
    {
      title: 'And if you do not use AI',
      blocks: [
        {
          text: 'Mimi works in full without any of this. No AI file reaches your app or what the CLI copies: `llms.txt` lives on this site, so does `mimi.json` (and inside the CLI package), and the rest will only be added if you run `ng g mimi-ai`.',
        },
      ],
    },
  ],
};
