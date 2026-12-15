import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { form, FormField, required, submit, validate } from '@angular/forms/signals';
import { MimiButton } from '@/components/ui/button';
import { MimiCheckbox } from '@/components/ui/checkbox';
import { MimiFormField } from '@/components/ui/form-field';
import { MimiRadioGroupImports } from '@/components/ui/radio-group';

@Component({
  selector: 'app-forms-plan-signal-example',
  imports: [FormField, MimiButton, MimiCheckbox, MimiFormField, MimiRadioGroupImports],
  template: `
    <form novalidate class="flex w-full max-w-xl flex-col gap-4" (submit)="subscribe($event)">
      <!-- La etiqueta de Form Field nombra el grupo; el error lo describe. -->
      <mimi-form-field label="Plan">
        <mimi-radio-group variant="card" orientation="horizontal" [formField]="order.plan">
          <mimi-radio-group-item value="free">
            Gratis
            <span mimiRadioGroupDescription>Un proyecto y 1 GB.</span>
          </mimi-radio-group-item>
          <mimi-radio-group-item value="pro">
            Pro · 12 € al mes
            <span mimiRadioGroupDescription>Proyectos ilimitados y 100 GB.</span>
          </mimi-radio-group-item>
          <mimi-radio-group-item value="team">
            Equipo · 40 € al mes
            <span mimiRadioGroupDescription>Hasta 10 personas, con roles.</span>
          </mimi-radio-group-item>
        </mimi-radio-group>
      </mimi-form-field>
      <mimi-form-field>
        <mimi-checkbox [formField]="order.terms">Acepto los términos del servicio</mimi-checkbox>
      </mimi-form-field>
      <button mimiBtn type="submit" class="self-start">Suscribirme</button>
      <p role="status" class="text-sm text-muted-foreground">{{ status() }}</p>
    </form>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FormsPlanSignalExample {
  protected readonly data = signal<{ plan: string | null; terms: boolean }>({
    plan: null,
    terms: false,
  });
  protected readonly order = form(this.data, (p) => {
    required(p.plan, { message: 'Elige un plan.' });
    validate(p.terms, ({ value }) =>
      value() ? undefined : { kind: 'terms', message: 'Acepta los términos para seguir.' },
    );
  });
  protected readonly status = signal('');

  protected subscribe(event: Event): void {
    event.preventDefault();
    submit(this.order, {
      action: async () => this.status.set(`Plan ${this.data().plan} activo.`),
      onInvalid: () => this.status.set('Revisa los campos marcados.'),
    });
  }
}
