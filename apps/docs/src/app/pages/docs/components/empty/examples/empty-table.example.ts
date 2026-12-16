import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { LucideFolderOpen } from '@lucide/angular';
import { MimiButton } from '@/components/ui/button';
import { MimiCard } from '@/components/ui/card';
import { MimiEmptyImports } from '@/components/ui/empty';
import { MimiTableImports } from '@/components/ui/table';

interface Invoice {
  id: string;
  client: string;
}

@Component({
  selector: 'app-empty-table-example',
  imports: [MimiCard, MimiTableImports, MimiEmptyImports, MimiButton, LucideFolderOpen],
  template: `
    <div mimiCard class="w-full overflow-x-auto">
      <!-- tabindex -1: al crear la factura, el botón desaparece y el foco pasa a la tabla. -->
      <table #table mimiTable tabindex="-1" class="outline-none">
        <caption mimiCaption>
          Facturas de diciembre
        </caption>
        <thead mimiThead>
          <tr>
            <th mimiTh>Factura</th>
            <th mimiTh>Cliente</th>
          </tr>
        </thead>
        <tbody mimiTbody>
          @for (row of invoices(); track row.id) {
            <tr mimiTr>
              <td mimiTd>{{ row.id }}</td>
              <td mimiTd>{{ row.client }}</td>
            </tr>
          } @empty {
            <tr>
              <td colspan="2">
                <mimi-empty size="sm">
                  <span mimiEmptyIcon><svg lucideFolderOpen></svg></span>
                  <h3 mimiEmptyTitle>Sin facturas este mes</h3>
                  <p mimiEmptyDescription>Las que emitas aparecerán aquí.</p>
                  <div mimiEmptyActions>
                    <button mimiBtn size="sm" (click)="add(); table.focus()">Crear factura</button>
                  </div>
                </mimi-empty>
              </td>
            </tr>
          }
        </tbody>
      </table>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmptyTableExample {
  protected readonly invoices = signal<Invoice[]>([]);

  protected add(): void {
    this.invoices.set([{ id: 'F-1101', client: 'Hotel Brisa' }]);
  }
}
