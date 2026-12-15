import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MimiButton } from '@/components/ui/button';
import { MimiCheckbox } from '@/components/ui/checkbox';
import { MimiFormField } from '@/components/ui/form-field';
import { MimiRadioGroupImports } from '@/components/ui/radio-group';

@Component({
  selector: 'app-forms-plan-reactive-example',
  imports: [ReactiveFormsModule, MimiButton, MimiCheckbox, MimiFormField, MimiRadioGroupImports],
  template: `
    <form class="flex w-full max-w-xl flex-col gap-4" [formGroup]="order" (ngSubmit)="subscribe()">
      <!-- La etiqueta de Form Field nombra el grupo; el error lo describe. -->
      <mimi-form-field label="Plan">
        <mimi-radio-group variant="card" orientation="horizontal" formControlName="plan">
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
        <mimi-checkbox formControlName="terms">Acepto los términos del servicio</mimi-checkbox>
      </mimi-form-field>
      <button mimiBtn type="submit" class="self-start">Suscribirme</button>
      <p role="status" class="text-sm text-muted-foreground">{{ status() }}</p>
    </form>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FormsPlanReactiveExample {
  protected readonly order = new FormGroup({
    plan: new FormControl<string | null>(null, Validators.required),
    terms: new FormControl(false, { nonNullable: true, validators: Validators.requiredTrue }),
  });
  protected readonly status = signal('');

  protected subscribe(): void {
    if (this.order.invalid) {
      this.order.markAllAsTouched();
      return this.status.set('Revisa los campos marcados.');
    }
    this.status.set(`Plan ${this.order.controls.plan.value} activo.`);
  }
}
