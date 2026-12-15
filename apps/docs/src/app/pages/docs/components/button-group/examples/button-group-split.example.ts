import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { LucideChevronDown } from '@lucide/angular';
import { MimiButton } from '@/components/ui/button';
import { MimiButtonGroup } from '@/components/ui/button-group';
import { MimiDropdownMenuImports } from '@/components/ui/dropdown-menu';

type Merge = 'Fusionar' | 'Combinar en uno' | 'Reorganizar';

@Component({
  selector: 'app-button-group-split-example',
  imports: [MimiButtonGroup, MimiButton, MimiDropdownMenuImports, LucideChevronDown],
  template: `
    <div class="flex flex-col items-center gap-3">
      <div mimiButtonGroup aria-label="Fusionar la solicitud">
        <button mimiBtn (click)="done.set(mode())">{{ mode() }}</button>
        <mimi-dropdown-menu aria-label="Cómo fusionar">
          <button mimiBtn size="icon" mimiDropdownMenuTrigger aria-label="Cómo fusionar">
            <svg lucideChevronDown></svg>
          </button>
          <ng-template mimiDropdownMenuContent>
            @for (option of options; track option) {
              <mimi-menu-item (selected)="mode.set(option)">{{ option }}</mimi-menu-item>
            }
          </ng-template>
        </mimi-dropdown-menu>
      </div>
      <p class="text-sm text-muted-foreground">Hecho: {{ done() ?? '—' }}</p>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ButtonGroupSplitExample {
  protected readonly options: Merge[] = ['Fusionar', 'Combinar en uno', 'Reorganizar'];
  protected readonly mode = signal<Merge>('Fusionar');
  protected readonly done = signal<Merge | null>(null);
}
