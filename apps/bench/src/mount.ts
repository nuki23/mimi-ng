import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { MimiButton } from '@/components/ui/button';
import { MimiCheckbox } from '@/components/ui/checkbox';
import { MimiInput } from '@/components/ui/input';
import { MimiSelectImports } from '@/components/ui/select';
import { MimiTableImports } from '@/components/ui/table';

/*
 * Cuánto cuesta poner muchas piezas pequeñas a la vez: `/?c=mount&what=buttons&n=1000`. No aparecen
 * hasta tocar `#show`: así se mide solo ponerlas.
 */

const params = new URLSearchParams(location.search);
const N = Number(params.get('n') ?? 1000);

@Component({
  selector: 'app-bench-mount',
  imports: [MimiButton, MimiCheckbox, MimiInput, MimiSelectImports, MimiTableImports],
  template: `
    <button type="button" id="show" (click)="shown.set(!shown())">Mostrar</button>
    @if (shown()) {
      @switch (what) {
        @case ('buttons') {
          @for (i of items; track i) {
            <button mimiBtn variant="outline" size="sm">Editar {{ i }}</button>
          }
        }
        @case ('checkboxes') {
          @for (i of items; track i) {
            <mimi-checkbox>Fila {{ i }}</mimi-checkbox>
          }
        }
        @case ('inputs') {
          @for (i of items; track i) {
            <input mimiInput [attr.aria-label]="'Fila ' + i" />
          }
        }
        @case ('options') {
          <mimi-select aria-label="Persona">
            @for (i of items; track i) {
              <mimi-option [value]="i">Persona {{ i }}</mimi-option>
            }
          </mimi-select>
        }
        @case ('table') {
          <table mimiTable aria-label="Personas">
            <tbody mimiTbody>
              @for (i of items; track i) {
                <tr mimiTr>
                  <td mimiTd>Persona {{ i }}</td>
                  <td mimiTd>Ciudad {{ i % 97 }}</td>
                  <td mimiTd align="end">{{ i }}</td>
                </tr>
              }
            </tbody>
          </table>
        }
        @case ('native-table') {
          <table aria-label="Personas">
            <tbody>
              @for (i of items; track i) {
                <tr>
                  <td>Persona {{ i }}</td>
                  <td>Ciudad {{ i % 97 }}</td>
                  <td>{{ i }}</td>
                </tr>
              }
            </tbody>
          </table>
        }
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BenchMount {
  protected readonly what = params.get('what');
  protected readonly items = Array.from({ length: N }, (_, i) => i);
  protected readonly shown = signal(false);
}
