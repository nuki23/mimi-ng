import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import { MimiToggleGroupImports, type MimiToggleGroupVariant } from '@/components/ui/toggle-group';
import type { MimiSize } from '@/components/ui/utils/size';

// La demo de «Uso»: `variant`, `size` y `disabled` los cambian los controles de la página.
@Component({
  selector: 'app-toggle-group-text-example',
  imports: [MimiToggleGroupImports],
  template: `
    <div class="flex flex-col items-center gap-3">
      <mimi-toggle-group
        aria-label="Periodo"
        [variant]="variant()"
        [size]="size()"
        [disabled]="disabled()"
        [(value)]="period"
      >
        <button mimiToggleGroupItem="day">Diario</button>
        <button mimiToggleGroupItem="week">Semanal</button>
        <button mimiToggleGroupItem="month">Mensual</button>
        <button mimiToggleGroupItem="year">Anual</button>
      </mimi-toggle-group>
      <p class="text-sm text-muted-foreground">Periodo: {{ period() }}</p>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ToggleGroupTextExample {
  readonly variant = input<MimiToggleGroupVariant>('default');
  readonly size = input<MimiSize>();
  readonly disabled = input(false);

  protected readonly period = signal<string | null>('week');
}
