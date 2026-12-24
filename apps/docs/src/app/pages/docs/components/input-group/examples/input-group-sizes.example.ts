import { ChangeDetectionStrategy, Component } from '@angular/core';
import { LucideSearch } from '@lucide/angular';
import { MimiInput } from '@/components/ui/input';
import { MimiInputGroupImports } from '@/components/ui/input-group';

@Component({
  selector: 'app-input-group-sizes-example',
  imports: [MimiInputGroupImports, MimiInput, LucideSearch],
  template: `
    <div class="flex w-full max-w-sm flex-col gap-4">
      @for (size of sizes; track size) {
        <div mimiInputGroup [size]="size">
          <svg lucideSearch></svg>
          <input mimiInput placeholder="Buscar…" [attr.aria-label]="'Buscar, tamaño ' + size" />
          <button mimiInputGroupButton>Buscar</button>
        </div>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InputGroupSizesExample {
  protected readonly sizes = ['sm', 'md', 'lg'] as const;
}
