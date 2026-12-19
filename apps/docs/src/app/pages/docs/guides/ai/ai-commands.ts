import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MimiBadge } from '@/components/ui/badge';
import { MimiButton } from '@/components/ui/button';
import { MimiCardImports } from '@/components/ui/card';
import { MimiFormField } from '@/components/ui/form-field';
import { MimiSelect } from '@/components/ui/select';
import { DocText } from '../../../../doc-page/doc-text';
import { injectSiteText } from '../../../../i18n/site-text';
import { AI_COMMANDS, injectAiText } from './ai-text';

/**
 * Los cinco comandos `/mimi:*`: lo que se escribe, lo que hace y cómo queda. Todavía no existen
 * («Pronto»): los resultados están hechos con componentes de Mimi, pero son un dibujo (`inert`).
 */
@Component({
  selector: 'app-ai-commands',
  imports: [DocText, MimiBadge, MimiButton, MimiCardImports, MimiFormField, MimiSelect],
  template: `
    @for (id of commands; track id) {
      @let command = t.commands[id];
      <article
        class="overflow-hidden rounded-card border bg-card"
        [attr.aria-labelledby]="'command-' + id"
      >
        <header class="flex flex-wrap items-center gap-2.5 border-b px-4 py-3">
          <code
            class="rounded-[6px] bg-primary-subtle px-2 py-0.5 font-mono text-[0.78125rem] text-brand-text"
            >/mimi:{{ id }}</code
          >
          <h3 [id]="'command-' + id" class="me-auto text-[0.875rem] font-semibold">
            {{ command.title }}
          </h3>
          <span mimiBadge variant="soft" tone="secondary">{{ site.nav.soon }}</span>
        </header>
        <div class="grid md:grid-cols-2">
          <div class="flex flex-col gap-2 p-4">
            <p [class]="label">{{ t.commands.write }}</p>
            <p
              class="mb-1.5 max-w-full self-start rounded-[14px] rounded-bl-[4px] bg-primary px-3 py-2 font-mono text-[0.75rem] leading-normal wrap-anywhere text-primary-foreground"
            >
              {{ command.prompt }}
            </p>
            <p [class]="label">{{ t.commands.does }}</p>
            <ol class="flex flex-col gap-1.5 text-[0.8125rem] leading-snug">
              @for (step of command.steps; track step; let last = $last; let i = $index) {
                <li class="flex gap-2">
                  <span
                    aria-hidden="true"
                    class="grid size-5 flex-none place-items-center rounded-full bg-muted text-[0.6875rem] font-semibold text-muted-foreground data-last:bg-success-soft data-last:text-success-soft-foreground"
                    [attr.data-last]="last ? '' : null"
                    >{{ last ? '✓' : i + 1 }}</span
                  >
                  <span><app-doc-text [text]="step" /></span>
                </li>
              }
            </ol>
          </div>
          <div class="flex min-w-0 flex-col gap-2 bg-muted p-4">
            <p [class]="label">{{ t.commands.result }}</p>
            <div class="flex flex-1 flex-col items-center justify-center gap-2.5" inert>
              @switch (id) {
                @case ('use') {
                  @let c = t.commands.use;
                  <div mimiCard class="flex w-full max-w-60 flex-col gap-2.5 p-3.5 shadow-none">
                    <p class="text-[0.8125rem] font-semibold">{{ c.form }}</p>
                    <mimi-form-field [label]="c.country">
                      <mimi-select
                        [options]="[{ value: c.value, label: c.value }]"
                        [value]="c.value"
                      />
                    </mimi-form-field>
                    <button mimiBtn type="button">{{ c.submit }}</button>
                  </div>
                  <code [class]="code">{{ c.code }}</code>
                }
                @case ('component') {
                  @let c = t.commands.component;
                  <div mimiCard class="w-55 overflow-hidden p-0 shadow-none">
                    <div
                      class="grid h-22 place-items-center bg-linear-to-br from-primary-subtle to-muted text-brand-text"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="1.75"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        aria-hidden="true"
                        class="size-8"
                      >
                        <path
                          d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3"
                        />
                      </svg>
                    </div>
                    <div class="flex flex-col gap-1.5 p-3">
                      <div class="flex items-center justify-between gap-1.5">
                        <p class="text-[0.8125rem] font-semibold">{{ c.product }}</p>
                        <span mimiBadge variant="soft">{{ c.badge }}</span>
                      </div>
                      <p class="text-[0.9375rem] font-bold">{{ c.price }}</p>
                      <button mimiBtn type="button" class="w-full">{{ c.buy }}</button>
                    </div>
                  </div>
                  <code [class]="code">{{ c.code }}</code>
                }
                @case ('page') {
                  @let c = t.commands.page;
                  <div class="flex w-full items-stretch gap-2">
                    <div
                      class="flex w-24 flex-none flex-col gap-1.5 rounded-[var(--mimi-radius)] border border-dashed bg-card p-2"
                    >
                      <p class="text-[0.6875rem] text-muted-foreground">{{ c.image }}</p>
                      <span class="h-3 rounded-[3px] bg-muted"></span>
                      <span class="flex gap-1">
                        <span class="h-2.5 flex-1 rounded-[3px] bg-muted"></span>
                        <span class="h-2.5 flex-1 rounded-[3px] bg-muted"></span>
                        <span class="h-2.5 flex-1 rounded-[3px] bg-muted"></span>
                      </span>
                      <span class="min-h-11 flex-1 rounded-[3px] bg-muted"></span>
                    </div>
                    <ul class="flex min-w-0 flex-1 flex-col gap-1">
                      @for (part of c.map; track part[0]; let last = $last) {
                        <li
                          class="flex flex-wrap justify-between gap-x-2 rounded-[6px] border bg-card px-2 py-1 text-[0.71875rem] text-muted-foreground"
                          [class.border-dashed]="last"
                        >
                          {{ part[0] }}
                          <span
                            class="text-end font-mono text-[0.6875rem] text-brand-text data-missing:text-warning-soft-foreground"
                            [attr.data-missing]="last ? '' : null"
                            >{{ part[1] }}</span
                          >
                        </li>
                      }
                    </ul>
                  </div>
                }
                @case ('theme') {
                  @let c = t.commands.theme;
                  <div class="flex items-center gap-2.5 text-[0.6875rem] text-muted-foreground">
                    <div class="flex flex-col items-center gap-1">
                      <span [class]="swatches">
                        <span class="w-5.5 bg-background"></span>
                        <span class="w-5.5 bg-primary"></span>
                        <span class="w-5.5 bg-muted"></span>
                        <span class="w-5.5 bg-foreground"></span>
                      </span>
                      Mimi
                    </div>
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="2"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      aria-hidden="true"
                      class="size-4"
                    >
                      <path d="M5 12h14M13 18l6-6-6-6" />
                    </svg>
                    <div class="flex flex-col items-center gap-1">
                      <span [class]="swatches">
                        @for (color of seaColors; track color) {
                          <span class="w-5.5" [style.background]="color"></span>
                        }
                      </span>
                      {{ c.name }}
                    </div>
                  </div>
                  <span mimiBadge variant="soft" tone="success">✓ {{ c.contrast }}</span>
                  <code [class]="code">{{ c.code }}</code>
                }
                @case ('review') {
                  @let c = t.commands.review;
                  <ul class="flex w-full flex-col gap-1.5 text-[0.78125rem]">
                    @for (finding of c.findings; track finding[0]) {
                      <li
                        class="flex gap-2 rounded-[var(--mimi-radius)] border bg-card px-2.5 py-2"
                      >
                        <span class="font-bold text-destructive-soft-foreground">✗</span>
                        <span>
                          <app-doc-text [text]="finding[0]" />
                          <span
                            class="block font-mono text-[0.71875rem] text-success-soft-foreground"
                            >→ {{ finding[1] }}</span
                          >
                        </span>
                      </li>
                    }
                    <li
                      class="flex gap-2 rounded-[var(--mimi-radius)] bg-success-soft px-2.5 py-2 font-semibold text-success-soft-foreground"
                    >
                      <span>✓</span>{{ c.fixed }}
                    </li>
                  </ul>
                }
              }
            </div>
            @if (id === 'component') {
              <p class="text-[0.75rem] text-muted-foreground">
                <app-doc-text [text]="t.commands.component.note" />
              </p>
            }
          </div>
        </div>
      </article>
    }
  `,
  host: { class: 'flex flex-col gap-3.5' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AiCommands {
  protected readonly t = injectAiText().t;
  protected readonly site = injectSiteText();
  protected readonly commands = AI_COMMANDS;

  /** Los colores del tema de ejemplo «Mar» (diseño): datos de la muestra, no del sitio. */
  protected readonly seaColors = ['#F2FBFC', '#0E7490', '#DDF3F6', '#0B2A33'];

  protected readonly label =
    'text-[0.6875rem] font-semibold tracking-[0.05em] text-muted-foreground uppercase';
  protected readonly code =
    'max-w-full rounded-[6px] bg-card px-2 py-1 font-mono text-[0.71875rem] wrap-anywhere';
  protected readonly swatches = 'flex h-8.5 overflow-hidden rounded-[var(--mimi-radius)] border';
}
