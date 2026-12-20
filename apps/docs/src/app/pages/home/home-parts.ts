import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { CopyButton } from '../../code/copy-button';

/** El encabezado de una sección de la portada: rótulo, `h2` y la frase que la explica. */
@Component({
  selector: 'app-home-heading',
  template: `
    <p
      class="font-mono text-[11.5px] leading-normal tracking-[0.08em] text-muted-foreground uppercase"
    >
      {{ eyebrow() }}
    </p>
    <h2
      class="my-3 text-[26px] leading-[1.12] font-semibold tracking-[-0.025em] text-balance md:text-4xl md:leading-[1.12]"
    >
      @for (line of heading(); track $index) {
        <span class="block">{{ line }}</span>
      }
    </h2>
    <p
      class="max-w-[460px] text-[15px] leading-[1.65] text-pretty text-muted-foreground"
      [class.mx-auto]="centered()"
    >
      {{ lead() }}
    </p>
  `,
  host: { class: 'block', '[class.text-center]': 'centered()' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeHeading {
  readonly eyebrow = input.required<string>();
  /** El título; con una lista, una línea por cada uno. */
  readonly heading = input.required<readonly string[], string | readonly string[]>({
    transform: (value: string | readonly string[]) => (typeof value === 'string' ? [value] : value),
  });
  readonly lead = input.required<string>();
  readonly centered = input(false);
}

/** Un comando de una línea con su botón de copiar. */
@Component({
  selector: 'app-home-command',
  imports: [CopyButton],
  template: `
    <span aria-hidden="true" class="text-muted-foreground select-none">$</span>
    <code class="whitespace-nowrap">{{ command() }}</code>
    <app-copy-button [text]="command()" [label]="label()" />
  `,
  host: {
    class:
      'inline-flex min-h-[var(--mimi-button-h,2.5rem)] w-fit max-w-full items-center gap-2.5 rounded-lg border-[length:var(--mimi-border-width,1px)] border-input bg-card ps-3 pe-0.5 font-mono text-[12.5px]',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeCommand {
  readonly command = input.required<string>();
  readonly label = input.required<string>();
}
