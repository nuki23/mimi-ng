import type { GuideBlock } from '../../../../guide-page/guide-page.types';
import type { SiteLocale } from '../../../../i18n/locale';
import { SITE_ORIGIN } from '../../../../page-v2/markdown';
import { AI_COMMANDS, AI_FILES, AI_TEXT } from './ai-text';

/**
 * Lo que dicen las piezas vivas de «Para IA», como bloques de texto: es lo que lleva su Markdown
 * («Copiar como Markdown» y `/docs/ai.md`). Sale de los mismos textos que pinta `ai-live.ts`.
 */
export function aiMarkdown(locale: SiteLocale) {
  const t = AI_TEXT[locale];
  const code = (lines: readonly string[]): GuideBlock => ({
    kind: 'code',
    lang: 'bash',
    code: lines.join('\n'),
  });
  return {
    flow: [{ kind: 'steps', steps: t.flow.steps }],
    levels: [{ kind: 'list', items: t.levels.map((level) => `${level.title}: ${level.text}`) }],
    files: [
      {
        kind: 'table',
        table: {
          label: t.files.label,
          columns: t.files.columns,
          rows: t.files.rows.map((text, i) => [`\`${SITE_ORIGIN}${AI_FILES[locale][i]}\``, text]),
        },
      },
      { kind: 'text', text: `${t.files.pasteTitle}:` },
      code([t.files.paste(`${SITE_ORIGIN}${AI_FILES[locale][0]}`)]),
    ],
    install: [
      code(t.install.tree.map(([file, note]) => (note ? `${file}  ← ${note}` : file))),
      code(t.install.block),
    ],
    commands: AI_COMMANDS.flatMap((name): GuideBlock[] => {
      const command = t.commands[name];
      return [
        { kind: 'subtitle', id: name, title: `/mimi:${name}: ${command.title}` },
        { kind: 'text', text: `${t.commands.write}: \`${command.prompt}\`` },
        { kind: 'list', ordered: true, items: command.steps },
      ];
    }),
    check: [code(t.check.lines.map((line) => line.text))],
    tools: [
      {
        kind: 'list',
        items: t.tools.map((tool) => `\`${tool.name}\`: ${tool.question} → ${tool.answer}`),
      },
    ],
  } satisfies Record<string, readonly GuideBlock[]>;
}
