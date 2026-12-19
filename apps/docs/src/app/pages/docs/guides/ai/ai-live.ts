import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MimiBadge } from '@/components/ui/badge';
import { CopyButton } from '../../../../code/copy-button';
import { ScrollRegion } from '../../../../core/scroll-region';
import { DocText } from '../../../../doc-page/doc-text';
import { injectSiteText } from '../../../../i18n/site-text';
import { SITE_ORIGIN } from '../../../../page-v2/markdown';
import { injectAiText } from './ai-text';

/** Un bloque de texto en monoespaciada que todavía no se usa: sin botón de copiar. */
const PRE =
  'overflow-x-auto rounded-card border bg-card px-4.5 py-4 font-mono text-[0.78125rem] leading-[1.75] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring';

/** Los cuatro pasos: tu asistente → lee Mimi → escribe con Mimi → lo revisa. */
@Component({
  selector: 'app-ai-flow',
  template: `
    <ol class="flex flex-col gap-2 md:flex-row md:items-stretch" [attr.aria-label]="t.flow.label">
      @for (step of t.flow.steps; track step.title; let last = $last; let i = $index) {
        <li class="flex min-w-0 flex-1 flex-col items-center gap-2 md:flex-row">
          <span
            class="flex w-full flex-1 flex-col gap-0.5 self-stretch rounded-card border px-3.5 py-3 text-[0.8125rem] leading-snug data-last:border-transparent data-last:bg-success-soft data-last:text-success-soft-foreground"
            [attr.data-last]="last ? '' : null"
          >
            <span class="font-semibold">{{ i + 1 }} · {{ step.title }}</span>
            <span [class.text-muted-foreground]="!last">{{ step.text }}</span>
          </span>
          @if (!last) {
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
              class="size-4 flex-none rotate-90 text-muted-foreground md:rotate-0"
            >
              <path d="M5 12h14M13 18l6-6-6-6" />
            </svg>
          }
        </li>
      }
    </ol>
  `,
  host: { class: 'block' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AiFlow {
  protected readonly t = injectAiText().t;
}

/** Los dos niveles: lo que se puede usar hoy y lo que llega con `ng g mimi:ai`. */
@Component({
  selector: 'app-ai-levels',
  imports: [DocText, MimiBadge, RouterLink],
  template: `
    <ul class="grid gap-3 sm:grid-cols-2">
      @for (level of t.levels; track level.title; let first = $first) {
        <li class="flex flex-col gap-2 rounded-card border p-4 text-[0.8125rem] leading-normal">
          <span class="flex items-center justify-between gap-2">
            <span class="text-[0.875rem] font-semibold">{{ level.title }}</span>
            <span mimiBadge variant="soft" [tone]="first ? 'success' : 'secondary'">{{
              first ? site.nav.available : site.nav.soon
            }}</span>
          </span>
          <span class="text-muted-foreground"><app-doc-text [text]="level.text" /></span>
          <a
            routerLink="/docs/ai"
            [fragment]="first ? 'llms' : 'install'"
            class="mt-auto inline-flex min-h-6 items-center self-start rounded-sm font-medium text-brand-text hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >{{ level.link }}</a
          >
        </li>
      }
    </ul>
  `,
  host: { class: 'block' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AiLevels {
  protected readonly t = injectAiText().t;
  protected readonly site = injectSiteText();
}

/** Los archivos que ya existen, con su dirección, y el texto para pegarle al asistente. */
@Component({
  selector: 'app-ai-files',
  imports: [CopyButton, DocText, ScrollRegion],
  template: `
    <div
      class="overflow-x-auto rounded-card border focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      appScrollRegion
      role="region"
      [attr.aria-label]="t.files.label"
    >
      <table class="w-full min-w-120 text-start text-[0.8125rem]">
        <thead class="bg-muted text-[0.75rem] text-muted-foreground">
          <tr>
            @for (column of t.files.columns; track column) {
              <th scope="col" class="px-4 py-2.5 text-start font-medium">{{ column }}</th>
            }
          </tr>
        </thead>
        <tbody>
          @for (url of files; track url; let i = $index) {
            <tr class="border-t align-top">
              <th scope="row" class="px-4 py-2.5 text-start leading-normal font-normal">
                <a
                  [href]="url"
                  class="font-mono text-[0.75rem] text-brand-text underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  >{{ url }}</a
                >
              </th>
              <td class="px-4 py-2.5 leading-normal">
                <app-doc-text [text]="t.files.rows[i]" />
              </td>
            </tr>
          }
        </tbody>
      </table>
    </div>
    <div class="rounded-card border bg-card">
      <div class="flex items-center justify-between gap-2 border-b py-1.5 ps-4.5 pe-2">
        <p class="text-[0.8125rem] font-medium">{{ t.files.pasteTitle }}</p>
        <app-copy-button [text]="paste" [label]="t.files.copy" />
      </div>
      <p
        data-slot="prompt"
        class="px-4.5 py-4 font-mono text-[0.78125rem] leading-[1.75] wrap-anywhere whitespace-pre-line"
      >
        {{ paste }}
      </p>
    </div>
  `,
  host: { class: 'flex flex-col gap-3.5' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AiFiles {
  private readonly ai = injectAiText();
  protected readonly t = this.ai.t;
  protected readonly files = this.ai.files;
  protected readonly paste = this.t.files.paste(`${SITE_ORIGIN}${this.files[0]}`);
}

/** Lo que agregará `ng g mimi:ai`: el árbol de archivos y el bloque de AGENTS.md. */
@Component({
  selector: 'app-ai-install',
  // prettier-ignore
  template: `
    <pre tabindex="0" role="region" [attr.aria-label]="t.install.treeLabel" [class]="pre">@for (row of t.install.tree; track row[0]) {<span class="block">{{ row[0].padEnd(20) }}@if (row[1]) {<span class="text-muted-foreground">← {{ row[1] }}</span>}</span>}</pre>
    <pre tabindex="0" role="region" [attr.aria-label]="t.install.blockLabel" [class]="pre">@for (line of t.install.block; track line) {<span class="block" [class.text-muted-foreground]="$first || $last">{{ line }}</span>}</pre>
  `,
  host: { class: 'flex flex-col gap-3.5' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AiInstall {
  protected readonly t = injectAiText().t;
  protected readonly pre = PRE;
}

/** Un ejemplo de la salida de `mimi:check`. */
@Component({
  selector: 'app-ai-check',
  // prettier-ignore
  template: `<pre tabindex="0" role="region" [attr.aria-label]="t.check.label" [class]="pre">@for (line of t.check.lines; track $index) {<span class="block data-[tone=error]:text-destructive-soft-foreground data-[tone=muted]:text-muted-foreground data-[tone=ok]:text-success-soft-foreground" [attr.data-tone]="line.tone">{{ line.text }}</span>}</pre>`,
  host: { class: 'block' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AiCheck {
  protected readonly t = injectAiText().t;
  protected readonly pre = PRE;
}

/** Las cuatro herramientas del MCP: qué pregunta la IA y qué recibe. */
@Component({
  selector: 'app-ai-tools',
  template: `
    <ul class="grid gap-2.5 sm:grid-cols-2">
      @for (tool of t.tools; track tool.name) {
        <li
          class="flex flex-col items-start gap-1.5 rounded-card border p-3.5 text-[0.8125rem] leading-snug"
        >
          <code class="rounded-[6px] bg-primary-subtle px-2 py-0.5 font-mono text-brand-text">{{
            tool.name
          }}</code>
          <span class="text-muted-foreground">{{ tool.question }}</span>
          <span class="rounded-[6px] bg-muted px-2 py-1 font-mono text-[0.71875rem]">{{
            tool.answer
          }}</span>
        </li>
      }
    </ul>
  `,
  host: { class: 'block' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AiTools {
  protected readonly t = injectAiText().t;
}
