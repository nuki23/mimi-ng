import { ChangeDetectionStrategy, Component } from '@angular/core';
import { LucideInbox } from '@lucide/angular';
import { MimiEmptyImports } from '@/components/ui/empty';

@Component({
  selector: 'app-empty-variants-example',
  imports: [MimiEmptyImports, LucideInbox],
  template: `
    <div class="grid w-full gap-4 sm:grid-cols-2">
      <mimi-empty>
        <span mimiEmptyIcon><svg lucideInbox></svg></span>
        <h3 mimiEmptyTitle>plain</h3>
        <p mimiEmptyDescription>Sin marco: dentro de una tarjeta o de un panel.</p>
      </mimi-empty>
      <mimi-empty variant="dashed">
        <span mimiEmptyIcon><svg lucideInbox></svg></span>
        <h3 mimiEmptyTitle>dashed</h3>
        <p mimiEmptyDescription>Con borde punteado: una zona por llenar.</p>
      </mimi-empty>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmptyVariantsExample {}
