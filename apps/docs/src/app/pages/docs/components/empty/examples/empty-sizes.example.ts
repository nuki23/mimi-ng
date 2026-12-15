import { ChangeDetectionStrategy, Component } from '@angular/core';
import { LucideInbox } from '@lucide/angular';
import { MimiEmptyImports } from '@/components/ui/empty';

@Component({
  selector: 'app-empty-sizes-example',
  imports: [MimiEmptyImports, LucideInbox],
  template: `
    <div class="grid w-full gap-4 sm:grid-cols-3">
      @for (size of sizes; track size) {
        <mimi-empty variant="dashed" [size]="size">
          <span mimiEmptyIcon><svg lucideInbox></svg></span>
          <h3 mimiEmptyTitle>Bandeja vacía</h3>
          <p mimiEmptyDescription>Tamaño {{ size }}.</p>
        </mimi-empty>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmptySizesExample {
  protected readonly sizes = ['sm', 'md', 'lg'] as const;
}
