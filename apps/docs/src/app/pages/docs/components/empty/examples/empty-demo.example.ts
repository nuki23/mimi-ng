import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { LucideFolderOpen } from '@lucide/angular';
import { MimiButton } from '@/components/ui/button';
import { MimiEmptyImports, type MimiEmptyVariant } from '@/components/ui/empty';
import type { MimiSize } from '@/components/ui/utils/size';

// La demo de «Uso»: `variant` y `size` los cambian los controles de la página.
@Component({
  selector: 'app-empty-demo-example',
  imports: [MimiEmptyImports, MimiButton, LucideFolderOpen],
  template: `
    <mimi-empty class="max-w-md" [variant]="variant()" [size]="size()">
      <span mimiEmptyIcon><svg lucideFolderOpen></svg></span>
      <h3 mimiEmptyTitle>Todavía no hay proyectos</h3>
      <p mimiEmptyDescription>
        Crea tu primer proyecto para organizar tareas, archivos y personas en un solo lugar.
      </p>
      <div mimiEmptyActions>
        <button mimiBtn>Nuevo proyecto</button>
        <button mimiBtn variant="outline">Importar</button>
      </div>
    </mimi-empty>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmptyDemoExample {
  readonly variant = input<MimiEmptyVariant>('dashed');
  readonly size = input<MimiSize>();
}
