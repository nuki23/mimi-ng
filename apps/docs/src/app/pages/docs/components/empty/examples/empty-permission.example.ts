import { ChangeDetectionStrategy, Component } from '@angular/core';
import { LucideLock } from '@lucide/angular';
import { MimiButton } from '@/components/ui/button';
import { MimiEmptyImports } from '@/components/ui/empty';

@Component({
  selector: 'app-empty-permission-example',
  imports: [MimiEmptyImports, MimiButton, LucideLock],
  template: `
    <mimi-empty class="max-w-md">
      <span mimiEmptyIcon><svg lucideLock></svg></span>
      <h3 mimiEmptyTitle>No tienes acceso a este informe</h3>
      <p mimiEmptyDescription>
        Lo comparte el equipo de Finanzas. Pide acceso y te avisaremos cuando lo tengas.
      </p>
      <div mimiEmptyActions>
        <button mimiBtn>Pedir acceso</button>
        <a mimiBtn variant="ghost" href="/">Volver al inicio</a>
      </div>
    </mimi-empty>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmptyPermissionExample {}
