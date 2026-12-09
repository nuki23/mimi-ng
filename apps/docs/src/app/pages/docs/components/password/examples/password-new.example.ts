import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import { disabled, form, FormField, required } from '@angular/forms/signals';
import { MimiInput } from '@/components/ui/input';
import { MimiPassword } from '@/components/ui/password';
import type { MimiSize } from '@/components/ui/utils/size';

// La demo de «Uso»: `size`, `meter` y `disabled` los cambian los controles de la página. Con
// Signal Forms, `disabled` va en el formulario (no en el <input>).
@Component({
  selector: 'app-password-new-example',
  imports: [MimiPassword, MimiInput, FormField],
  template: `
    <div class="flex w-full max-w-sm flex-col gap-2">
      <label for="new-password" class="text-sm font-medium">Contraseña nueva</label>
      <!-- meter: el medidor y las reglas. El input y su formulario son tuyos (Signal Forms). -->
      <mimi-password [meter]="meter()" [size]="size()">
        <input
          mimiInput
          id="new-password"
          type="password"
          autocomplete="new-password"
          placeholder="Al menos 8 caracteres"
          [formField]="account.password"
        />
      </mimi-password>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PasswordNewExample {
  readonly size = input<MimiSize>();
  readonly meter = input(true);
  readonly disabled = input(false);

  protected readonly data = signal({ password: '' });
  protected readonly account = form(this.data, (p) => {
    required(p.password);
    disabled(p.password, () => this.disabled());
  });
}
