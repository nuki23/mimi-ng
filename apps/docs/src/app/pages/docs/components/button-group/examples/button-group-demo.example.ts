import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import { LucideChevronDown } from '@lucide/angular';
import { MimiButton } from '@/components/ui/button';
import { MimiButtonGroup, type MimiButtonGroupOrientation } from '@/components/ui/button-group';
import { MimiDropdownMenuImports } from '@/components/ui/dropdown-menu';
import type { MimiSize } from '@/components/ui/utils/size';

// La demo de «Uso»: `orientation` y `size` los cambian los controles de la página.
@Component({
  selector: 'app-button-group-demo-example',
  imports: [MimiButtonGroup, MimiButton, MimiDropdownMenuImports, LucideChevronDown],
  template: `
    <div class="flex flex-col items-center gap-3">
      <div
        mimiButtonGroup
        aria-label="Acciones del borrador"
        [orientation]="orientation()"
        [size]="size()"
      >
        <button mimiBtn variant="outline" (click)="last.set('Guardar')">Guardar</button>
        <button mimiBtn variant="outline" (click)="last.set('Vista previa')">Vista previa</button>
        <mimi-dropdown-menu aria-label="Más acciones">
          <button
            mimiBtn
            variant="outline"
            size="icon"
            mimiDropdownMenuTrigger
            aria-label="Más acciones"
          >
            <svg lucideChevronDown></svg>
          </button>
          <ng-template mimiDropdownMenuContent>
            <mimi-menu-item (selected)="last.set('Duplicar')">Duplicar</mimi-menu-item>
            <mimi-menu-item (selected)="last.set('Archivar')">Archivar</mimi-menu-item>
          </ng-template>
        </mimi-dropdown-menu>
      </div>
      <p class="text-sm text-muted-foreground">Última acción: {{ last() ?? '—' }}</p>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ButtonGroupDemoExample {
  readonly orientation = input<MimiButtonGroupOrientation>('horizontal');
  readonly size = input<MimiSize>();

  protected readonly last = signal<string | null>(null);
}
