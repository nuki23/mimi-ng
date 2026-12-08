import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MimiButton } from '@/components/ui/button';
import { MimiFormFieldImports } from '@/components/ui/form-field';
import { MimiInput } from '@/components/ui/input';
import { MimiSheetImports, type MimiSheetSide } from '@/components/ui/sheet';
import type { MimiSize } from '@/components/ui/utils/size';

// La demo de «Uso»: `side` y `size` los cambian los controles de la página.
@Component({
  selector: 'app-sheet-basic-example',
  imports: [MimiSheetImports, MimiButton, MimiInput, MimiFormFieldImports],
  template: `
    <mimi-sheet [side]="side()" [size]="size()">
      <button mimiBtn variant="outline" mimiSheetTrigger>Editar cliente</button>
      <ng-template mimiSheetContent>
        <header mimiSheetHeader>
          <h2 mimiSheetTitle>Editar cliente</h2>
          <p mimiSheetDescription>Café Altura · CL-1003</p>
        </header>
        <div mimiSheetBody>
          <mimi-form-field label="Empresa">
            <input mimiInput value="Café Altura" />
          </mimi-form-field>
          <mimi-form-field label="Contacto">
            <input mimiInput value="Lucía Vera" />
          </mimi-form-field>
        </div>
        <footer mimiSheetFooter>
          <button mimiBtn variant="outline" mimiSheetClose>Cancelar</button>
          <button mimiBtn mimiSheetClose>Guardar</button>
        </footer>
      </ng-template>
    </mimi-sheet>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SheetBasicExample {
  readonly side = input<MimiSheetSide>('right');
  readonly size = input<MimiSize>();
}
