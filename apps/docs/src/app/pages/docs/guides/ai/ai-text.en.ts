import type { AiText } from './ai-text.es';

/** Los textos de las piezas vivas de «Para IA», en inglés (1.0-25). */
export const AI_TEXT_EN: AiText = {
  flow: {
    label: 'How your assistant works with Mimi',
    steps: [
      { title: 'Your assistant', text: 'Claude, Copilot, Cursor…' },
      { title: 'Reads Mimi', text: 'llms.txt or the MCP' },
      { title: 'Writes with Mimi', text: 'the /mimi commands' },
      { title: 'Checks it', text: 'mimi:check ✓' },
    ],
  },
  levels: [
    {
      title: 'Nothing to install',
      text: 'Give your assistant the link to `llms.txt`, or copy a page with “Copy as Markdown”.',
      link: 'See llms.txt',
    },
    {
      title: 'With ng g mimi:ai',
      text: 'Your assistant will know Mimi in every session: instructions, commands, the MCP and the check.',
      link: 'See what it will add',
    },
  ],
  files: {
    label: 'Documentation files for an AI',
    columns: ['Address', 'What it is'],
    rows: [
      'The index: what Mimi is and one link per page. Start here.',
      'Every page, in Markdown: its address with `.md` at the end. It is what “Copy as Markdown” copies.',
      'Everything in one file (over 210,000 tokens): only if your assistant needs all of it.',
      'The same, in Spanish.',
    ],
    copy: 'Copy the text for your assistant',
    pasteTitle: 'Send this to your assistant when you start',
    paste: (url: string) =>
      `Before using Mimi, read ${url}\nand the page of every component you are going to use.`,
  },
  install: {
    treeLabel: 'The files ng g mimi:ai will add',
    tree: [
      ['my-app/', ''],
      ['├─ AGENTS.md', 'the Mimi block (about 10 lines)'],
      ['├─ CLAUDE.md', '+ @AGENTS.md, only if you already had it'],
      ['├─ .mcp.json', 'the Mimi MCP'],
      ['├─ /mimi commands', 'in your assistant’s folder'],
      ['├─ package.json', 'the "mimi:check" script'],
      ['└─ src/', 'not touched'],
    ],
    blockLabel: 'The Mimi block in AGENTS.md',
    block: [
      '<!-- mimi:start -->',
      '## Mimi',
      '- Before creating UI, search Mimi (mimi_* tools, or llms.txt)',
      '- Import from @/components/ui/<name>',
      '- Use the --mimi-* tokens, not fixed colors',
      '- When you finish, run: npm run mimi:check',
      '<!-- mimi:end -->',
    ],
  },
  commands: {
    write: 'You write',
    does: 'What it does',
    result: 'Result',
    use: {
      title: 'Uses a component that already exists',
      prompt: '/mimi:use "add a country Select to the sign-up form"',
      steps: [
        'Reads the Select page',
        'Installs it if it is missing: `ng g mimi select`',
        'Connects it to the form, with its label',
        'Checks with mimi:check',
      ],
      form: 'Create your account',
      country: 'Country',
      value: 'Colombia',
      submit: 'Create account',
      code: '<mimi-select formControlName="country" />',
    },
    component: {
      title: 'Creates a new piece, with the Mimi design',
      prompt: '/mimi:component "product card with a price and a buy button"',
      steps: [
        'Searches before creating: does it exist, or can it be built from pieces?',
        'If it is missing, creates it in `components/ui/`',
        'With the Mimi rules: variables, cva, class, sm/md/lg',
        'Accessible, with an example, a test and mimi:check',
      ],
      product: 'Cloud headphones',
      badge: 'New',
      price: '$249.00',
      buy: 'Buy',
      code: 'components/ui/product-card/ · Card + Badge + Button',
      note: 'What it creates is yours: `ng g mimi` does not touch it when you update.',
    },
    page: {
      title: 'Builds a screen from an idea, a picture or Figma',
      prompt: '/mimi:page "orders dashboard like this picture" + screenshot',
      steps: [
        'Shows you which Mimi piece goes in each part',
        'You confirm',
        'Builds it, for the phone too',
        'Creates what is missing with /mimi:component',
      ],
      image: 'Your picture',
      map: [
        ['Header', 'Toolbar'],
        ['Filters', 'Select · Date Range'],
        ['List', 'Data Table'],
        ['Empty state', 'Empty'],
        ['Missing', 'summary card'],
      ],
    },
    theme: {
      title: 'Changes the look of the whole app',
      prompt: '/mimi:theme "sea colors"',
      steps: [
        'Creates the variables for light and dark',
        'Checks the contrast',
        'Shows it to you before installing it',
        'Installs it with a backup',
      ],
      name: 'Sea',
      contrast: '11 of 11 pairs with good contrast',
      code: 'You see it before installing it',
    },
    review: {
      title: 'Reviews what you already did',
      prompt: '/mimi:review',
      steps: [
        'Runs mimi:check in your project',
        'Explains each problem',
        'Fixes it, if you ask',
        'Checks again',
      ],
      findings: [
        ['`bg-white` in customers.ts', 'bg-background'],
        ['`*ngIf` in customers.ts', '@if'],
        ['Select without a label in new.html', 'aria-label'],
      ],
      fixed: 'Fixed: 3 of 3',
    },
  },
  check: {
    label: 'Example of the mimi:check output',
    lines: [
      { text: '$ npm run mimi:check' },
      { text: '✗ customers.ts:14  bg-white: use bg-background', tone: 'error' },
      { text: '✗ customers.ts:22  *ngIf: use @if', tone: 'error' },
      { text: '✗ new.html:8       mimi-select without aria-label or label', tone: 'error' },
      { text: '  …gets fixed…', tone: 'muted' },
      { text: '$ npm run mimi:check' },
      { text: '✓ All good: 12 files checked', tone: 'ok' },
    ],
  },
  tools: [
    {
      name: 'search',
      question: '“Does Mimi have something for a filter bar?”',
      answer: 'Toolbar, Select, Date Range…',
    },
    { name: 'component', question: '“How do I use Select?”', answer: 'Its inputs and an example' },
    { name: 'add', question: '“Install Select and Badge”', answer: 'ng g mimi select badge' },
    { name: 'check', question: '“Is it right?”', answer: 'mimi:check in JSON' },
  ],
};
