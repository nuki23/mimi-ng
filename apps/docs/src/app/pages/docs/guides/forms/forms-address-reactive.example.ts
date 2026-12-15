import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MimiButton } from '@/components/ui/button';
import { MimiComboboxImports } from '@/components/ui/combobox';
import { MimiFormField } from '@/components/ui/form-field';
import { MimiInput } from '@/components/ui/input';
import { MimiSelectImports } from '@/components/ui/select';

const CITIES: Record<string, readonly string[]> = {
  co: ['Bogotá', 'Cali', 'Medellín'],
  es: ['Barcelona', 'Madrid', 'Sevilla'],
  mx: ['Ciudad de México', 'Guadalajara', 'Monterrey'],
};

@Component({
  selector: 'app-forms-address-reactive-example',
  imports: [
    ReactiveFormsModule,
    MimiButton,
    MimiComboboxImports,
    MimiFormField,
    MimiInput,
    MimiSelectImports,
  ],
  template: `
    <form class="flex w-full max-w-sm flex-col gap-4" [formGroup]="address" (ngSubmit)="save()">
      <mimi-form-field label="País">
        <mimi-select placeholder="Elige un país" formControlName="country">
          <mimi-option value="co">Colombia</mimi-option>
          <mimi-option value="es">España</mimi-option>
          <mimi-option value="mx">México</mimi-option>
        </mimi-select>
      </mimi-form-field>
      <mimi-form-field label="Ciudad" hint="Las del país elegido.">
        <mimi-combobox placeholder="Busca una ciudad" formControlName="city">
          @for (city of cities(); track city) {
            <mimi-option [value]="city">{{ city }}</mimi-option>
          }
        </mimi-combobox>
      </mimi-form-field>
      <mimi-form-field label="Dirección">
        <input mimiInput autocomplete="street-address" formControlName="street" />
      </mimi-form-field>
      <button mimiBtn type="submit">Guardar</button>
      <p role="status" class="text-sm text-muted-foreground">{{ status() }}</p>
    </form>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FormsAddressReactiveExample {
  protected readonly address = new FormGroup({
    country: new FormControl<string | null>(null, Validators.required),
    // Sin país, la ciudad empieza deshabilitada (y no se valida).
    city: new FormControl<string | null>({ value: null, disabled: true }, Validators.required),
    street: new FormControl('', { nonNullable: true, validators: Validators.required }),
  });
  private readonly country = toSignal(this.address.controls.country.valueChanges);
  protected readonly cities = computed(() => CITIES[this.country() ?? ''] ?? []);
  protected readonly status = signal('');

  constructor() {
    // Al cambiar de país, la ciudad se borra y se habilita (o se deshabilita sin país).
    this.address.controls.country.valueChanges.pipe(takeUntilDestroyed()).subscribe((country) => {
      const city = this.address.controls.city;
      city.reset(null);
      if (country) city.enable();
      else city.disable();
    });
  }

  protected save(): void {
    if (this.address.invalid) {
      this.address.markAllAsTouched();
      return this.status.set('Revisa los campos marcados.');
    }
    this.status.set('Dirección guardada.');
  }
}
