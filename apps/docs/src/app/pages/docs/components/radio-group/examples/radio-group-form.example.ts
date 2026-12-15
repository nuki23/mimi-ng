import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { form, FormField, required, submit } from '@angular/forms/signals';
import { MimiButton } from '@/components/ui/button';
import { MimiFormField } from '@/components/ui/form-field';
import { MimiRadioGroupImports } from '@/components/ui/radio-group';

@Component({
  selector: 'app-radio-group-form-example',
  imports: [FormField, MimiFormField, MimiRadioGroupImports, MimiButton],
  template: `
    <form class="flex w-full max-w-sm flex-col gap-4" (submit)="save($event)">
      <!-- La etiqueta de Form Field nombra el grupo; el error lo describe. -->
      <mimi-form-field label="Método de pago" required>
        <mimi-radio-group [formField]="checkout.payment">
          <mimi-radio-group-item value="card">Tarjeta</mimi-radio-group-item>
          <mimi-radio-group-item value="transfer">
            Transferencia
            <span mimiRadioGroupDescription>Se confirma en un día hábil.</span>
          </mimi-radio-group-item>
          <mimi-radio-group-item value="cash">Efectivo al recibir</mimi-radio-group-item>
        </mimi-radio-group>
      </mimi-form-field>
      <button mimiBtn type="submit" class="self-start">Pagar</button>
      @if (sent()) {
        <p class="text-sm text-muted-foreground" role="status">
          Pago con {{ checkout.payment().value() }}.
        </p>
      }
    </form>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RadioGroupFormExample {
  private readonly data = signal<{ payment: string | null }>({ payment: null });
  protected readonly checkout = form(this.data, (p) => {
    required(p.payment, { message: 'Elige cómo quieres pagar.' });
  });
  protected readonly sent = signal(false);

  protected save(event: Event): void {
    event.preventDefault();
    submit(this.checkout, async () => {
      this.sent.set(true);
    });
  }
}
