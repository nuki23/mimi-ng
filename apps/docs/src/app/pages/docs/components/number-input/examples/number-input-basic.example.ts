import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import { MimiNumberInput } from '@/components/ui/number-input';
import type { MimiSize } from '@/components/ui/utils/size';

// La demo de «Uso»: `size` (en el contenedor) y `disabled` los cambian los controles de la página.
@Component({
  selector: 'app-number-input-basic-example',
  imports: [MimiNumberInput],
  template: `
    <div
      class="grid w-full max-w-2xl gap-x-5 gap-y-1.5 sm:grid-flow-col sm:grid-rows-3"
      [attr.data-size]="size()"
    >
      <label for="qty" class="text-sm font-medium">Cantidad</label>
      <mimi-number-input
        id="qty"
        aria-label="Cantidad"
        [(value)]="qty"
        [min]="0"
        [max]="10"
        [disabled]="disabled()"
      />
      <span class="text-xs text-muted-foreground">Entre 0 y 10</span>
      <label for="weight" class="mt-3.5 text-sm font-medium sm:mt-0">Peso</label>
      <mimi-number-input
        id="weight"
        aria-label="Peso"
        locale="es-MX"
        [(value)]="weight"
        [min]="0"
        [max]="50"
        [step]="0.25"
        [format]="{ style: 'unit', unit: 'kilogram', minimumFractionDigits: 2 }"
        [disabled]="disabled()"
      />
      <span class="text-xs text-muted-foreground">Paso de 0,25 kg</span>
      <label for="price" class="mt-3.5 text-sm font-medium sm:mt-0">Precio</label>
      <mimi-number-input
        id="price"
        aria-label="Precio"
        locale="es-MX"
        [(value)]="price"
        [min]="0"
        [max]="100000"
        [step]="50"
        [format]="{ style: 'currency', currency: 'MXN' }"
        [disabled]="disabled()"
      />
      <span class="text-xs text-muted-foreground">En pesos mexicanos, de 50 en 50</span>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NumberInputBasicExample {
  readonly size = input<MimiSize>();
  readonly disabled = input(false);
  protected readonly qty = signal<number | null>(2);
  protected readonly weight = signal<number | null>(12.5);
  protected readonly price = signal<number | null>(1250);
}
