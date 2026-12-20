import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/** Un trozo de una línea: texto normal, o `[tipo, texto]` con su color. */
export type CodePart = string | readonly ['k' | 's' | 't' | 'c', string];
/** Las líneas de un bloque; una línea vacía es `[]`. */
export type CodeLines = readonly (readonly CodePart[])[];

/** Palabra clave, cadena, aviso y comentario, con los colores de texto del tema. */
const COLORS = {
  k: 'text-brand-text',
  s: 'text-success-soft-foreground',
  t: 'text-warning-soft-foreground',
  c: 'text-muted-foreground',
} as const;

/**
 * El código de la portada, con los colores del tema y números de línea, como en el diseño
 * (1.0-16). No usa Shiki (`app-code-block`): son tres bloques fijos, y en la portada traería el
 * resaltador entero. `gutter="prompt"` pone un `$` en las líneas que empiezan por `$ `.
 */
@Component({
  selector: 'app-home-code',
  template: `
    <pre
      tabindex="0"
      role="region"
      [attr.aria-label]="label()"
      class="max-w-full min-w-0 overflow-x-auto rounded-card border bg-card py-[18px] font-mono text-[12.5px] leading-[1.8] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
    ><code class="block w-max min-w-full">@for (line of rows(); track $index) {<span class="flex min-h-[1.8em] px-5"><span aria-hidden="true" class="mr-[18px] w-[22px] flex-none text-right text-muted-foreground select-none">{{ line.gutter }}</span><span class="whitespace-pre">@for (part of line.parts; track $index) {<span [class]="part.color">{{ part.text }}</span>}</span></span>}</code></pre>
  `,
  host: { class: 'block min-w-0' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeCode {
  readonly lines = input.required<CodeLines>();
  /** Nombre de la región (el bloque se desplaza con el teclado). */
  readonly label = input.required<string>();
  readonly gutter = input<'numbers' | 'prompt'>('numbers');

  protected readonly rows = computed(() =>
    this.lines().map((line, i) => {
      const first = line[0];
      const command = this.gutter() === 'prompt' && typeof first === 'string' && /^\$ /.test(first);
      const parts = command ? [first.slice(2), ...line.slice(1)] : line;
      return {
        gutter: this.gutter() === 'numbers' ? `${i + 1}` : command ? '$' : '',
        parts: parts.map((part) =>
          typeof part === 'string'
            ? { text: part, color: '' }
            : { text: part[1], color: COLORS[part[0]] },
        ),
      };
    }),
  );
}
