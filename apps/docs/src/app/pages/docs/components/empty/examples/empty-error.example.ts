import { ChangeDetectionStrategy, Component } from '@angular/core';
import { LucideCloudAlert } from '@lucide/angular';
import { MimiButton } from '@/components/ui/button';
import { MimiEmptyImports } from '@/components/ui/empty';

@Component({
  selector: 'app-empty-error-example',
  imports: [MimiEmptyImports, MimiButton, LucideCloudAlert],
  template: `
    <mimi-empty role="alert" class="max-w-md">
      <span mimiEmptyIcon class="bg-destructive-soft text-destructive-soft-foreground">
        <svg lucideCloudAlert></svg>
      </span>
      <h3 mimiEmptyTitle>No se pudieron cargar los pedidos</h3>
      <p mimiEmptyDescription>Comprueba tu conexión e inténtalo de nuevo.</p>
      <div mimiEmptyActions>
        <button mimiBtn variant="outline">Reintentar</button>
      </div>
    </mimi-empty>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmptyErrorExample {}
