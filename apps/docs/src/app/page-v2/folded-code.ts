import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { MimiButton } from '@/components/ui/button';
import { CodeBlock, trimCode } from '../code/code-block';
import { CopyButton } from '../code/copy-button';
import type { CodeLang } from '../code/highlighter.service';
import { injectSiteText } from '../i18n/site-text';
import { injectUiText } from '../i18n/ui-text';

let nextId = 0;

/**
 * Código plegado de las páginas nuevas (1.0-20; diseño, «Uso» y «Ejemplos»): se ven las primeras
 * líneas con un difuminado y «Ver código»; al abrirlo, «Copiar» y «Ocultar». El código completo
 * está siempre en la página (también para los lectores de pantalla): plegar solo lo recorta.
 */
@Component({
  selector: 'app-folded-code',
  imports: [CodeBlock, CopyButton, MimiButton],
  template: `
    <div
      class="relative bg-muted"
      data-slot="folded-code"
      [attr.data-state]="open() || short() ? 'open' : 'closed'"
    >
      <!--
        Plegado: el relleno, una línea entera y los 64 px del desvanecido (16 + 22 + 64 ≈ 102 px).
        Con los 84 px del lienzo, «Ver código» tapaba la segunda línea, que todavía se leía (08/12/2026).
      -->
      <div [id]="id" class="overflow-hidden" [class.max-h-[6.375rem]]="!open() && !short()">
        <app-code-block
          [code]="code()"
          [lang]="lang()"
          [bordered]="false"
          [copyable]="short()"
          [label]="label() ?? ui.exampleCode"
        />
      </div>
      @if (short()) {
        <!-- Tres líneas o menos caben enteras: sin plegar, con «Copiar» en el bloque. -->
      } @else if (open()) {
        <div class="flex justify-end gap-1 px-2.5 pb-2.5">
          <app-copy-button [text]="code()" [withLabel]="true" />
          <button
            type="button"
            mimiBtn
            variant="ghost"
            tone="secondary"
            size="sm"
            [attr.aria-controls]="id"
            aria-expanded="true"
            (click)="open.set(false)"
          >
            {{ text.hideCode }}
          </button>
        </div>
      } @else {
        <div
          data-slot="fade"
          class="absolute inset-x-0 bottom-0 flex h-16 items-end justify-center bg-linear-to-b from-transparent to-muted to-70% pb-2.5"
        >
          <button
            type="button"
            mimiBtn
            variant="outline"
            tone="secondary"
            size="sm"
            class="bg-card"
            [attr.aria-controls]="id"
            aria-expanded="false"
            (click)="open.set(true)"
          >
            {{ text.showCode }}
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              aria-hidden="true"
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>
        </div>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FoldedCode {
  readonly code = input.required<string>();
  readonly lang = input<CodeLang>('angular-ts');
  /** El nombre del bloque de código; por defecto, «Código del ejemplo» en el idioma de la página. */
  readonly label = input<string>();

  protected readonly text = injectSiteText();
  protected readonly ui = injectUiText();
  protected readonly id = `folded-code-${nextId++}`;
  readonly open = signal(false);
  /** Un código corto (el de los controles de «Uso», por ejemplo) no se pliega. */
  protected readonly short = computed(() => trimCode(this.code()).split('\n').length <= 3);
}
