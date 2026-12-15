import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { disabled, form, FormField, required, submit } from '@angular/forms/signals';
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
  selector: 'app-forms-address-signal-example',
  imports: [
    FormField,
    MimiButton,
    MimiComboboxImports,
    MimiFormField,
    MimiInput,
    MimiSelectImports,
  ],
  template: `
    <form novalidate class="flex w-full max-w-sm flex-col gap-4" (submit)="save($event)">
      <mimi-form-field label="País">
        <!-- Al cambiar de país, la ciudad elegida ya no vale: se borra. -->
        <mimi-select
          placeholder="Elige un país"
          [formField]="address.country"
          (valueChange)="address.city().value.set(null)"
        >
          <mimi-option value="co">Colombia</mimi-option>
          <mimi-option value="es">España</mimi-option>
          <mimi-option value="mx">México</mimi-option>
        </mimi-select>
      </mimi-form-field>
      <mimi-form-field label="Ciudad" hint="Las del país elegido.">
        <mimi-combobox placeholder="Busca una ciudad" [formField]="address.city">
          @for (city of cities(); track city) {
            <mimi-option [value]="city">{{ city }}</mimi-option>
          }
        </mimi-combobox>
      </mimi-form-field>
      <mimi-form-field label="Dirección">
        <input mimiInput autocomplete="street-address" [formField]="address.street" />
      </mimi-form-field>
      <button mimiBtn type="submit">Guardar</button>
      <p role="status" class="text-sm text-muted-foreground">{{ status() }}</p>
    </form>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FormsAddressSignalExample {
  private readonly data = signal<{ country: string | null; city: string | null; street: string }>({
    country: null,
    city: null,
    street: '',
  });
  protected readonly address = form(this.data, (p) => {
    required(p.country, { message: 'Elige un país.' });
    // Sin país, la ciudad está deshabilitada (y no se valida).
    disabled(p.city, ({ valueOf }) => !valueOf(p.country));
    required(p.city, { message: 'Elige una ciudad.' });
    required(p.street, { message: 'Escribe la dirección.' });
  });
  protected readonly cities = computed(() => CITIES[this.data().country ?? ''] ?? []);
  protected readonly status = signal('');

  protected save(event: Event): void {
    event.preventDefault();
    submit(this.address, {
      action: async () => this.status.set('Dirección guardada.'),
      onInvalid: () => this.status.set('Revisa los campos marcados.'),
    });
  }
}
