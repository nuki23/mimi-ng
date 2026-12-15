import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { MimiButton } from '@/components/ui/button';
import { MimiButtonGroup } from '@/components/ui/button-group';
import { MimiToggleGroupImports } from '@/components/ui/toggle-group';

@Component({
  selector: 'app-button-group-toggle-example',
  imports: [MimiButtonGroup, MimiButton, MimiToggleGroupImports],
  template: `
    <div class="grid gap-6 sm:grid-cols-2">
      <div class="flex flex-col items-start gap-2">
        <p class="text-sm font-medium">Button Group: acciones</p>
        <div mimiButtonGroup aria-label="Exportar">
          <button mimiBtn variant="outline" (click)="exported.set('PDF')">PDF</button>
          <button mimiBtn variant="outline" (click)="exported.set('CSV')">CSV</button>
        </div>
        <p class="text-sm text-muted-foreground">Exportado: {{ exported() ?? '—' }}</p>
      </div>
      <div class="flex flex-col items-start gap-2">
        <p class="text-sm font-medium">Toggle Group: elegir</p>
        <mimi-toggle-group aria-label="Vista" [(value)]="view">
          <button mimiToggleGroupItem="list">Lista</button>
          <button mimiToggleGroupItem="grid">Cuadrícula</button>
        </mimi-toggle-group>
        <p class="text-sm text-muted-foreground">Vista: {{ view() }}</p>
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ButtonGroupToggleExample {
  protected readonly exported = signal<string | null>(null);
  protected readonly view = signal<string | null>('list');
}
