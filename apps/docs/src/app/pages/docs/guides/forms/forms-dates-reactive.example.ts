import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, type ValidatorFn } from '@angular/forms';
import { Validators } from '@angular/forms';
import { MimiButton } from '@/components/ui/button';
import { MIMI_TODAY, type MimiDate } from '@/components/ui/calendar';
import { MimiDatePicker } from '@/components/ui/date-picker';
import { MimiFormField } from '@/components/ui/form-field';

/** Desde cuándo se aceptan compras. Las fechas son «AAAA-MM-DD»: se comparan como texto. */
const FIRST_DAY: MimiDate = '2025-12-10';

/** minDate y maxDate solo bloquean el calendario: la regla va también en el control. */
const between =
  (min: MimiDate, max: MimiDate): ValidatorFn =>
  ({ value }) =>
    value && (value < min || value > max)
      ? { range: { message: 'Tiene que ser del 10/12/2025 a hoy.' } }
      : null;

const afterStart: ValidatorFn = ({ value, parent }) => {
  const start = parent?.get('start')?.value;
  return value && start && value < start
    ? { order: { message: 'No puede ser antes de la fecha inicial.' } }
    : null;
};

@Component({
  selector: 'app-forms-dates-reactive-example',
  imports: [ReactiveFormsModule, MimiButton, MimiDatePicker, MimiFormField],
  template: `
    <form class="flex w-full max-w-sm flex-col gap-4" [formGroup]="dates" (ngSubmit)="save()">
      <mimi-form-field label="Fecha de la compra" hint="Del 10/12/2025 a hoy.">
        <mimi-date-picker
          locale="es"
          [minDate]="firstDay"
          [maxDate]="today"
          formControlName="purchase"
        />
      </mimi-form-field>
      <mimi-form-field label="Fecha inicial">
        <mimi-date-picker locale="es" [maxDate]="end()" formControlName="start" />
      </mimi-form-field>
      <mimi-form-field label="Fecha final">
        <mimi-date-picker locale="es" [minDate]="start()" formControlName="end" />
      </mimi-form-field>
      <button mimiBtn type="submit">Guardar</button>
      <p role="status" class="text-sm text-muted-foreground">{{ status() }}</p>
    </form>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FormsDatesReactiveExample {
  protected readonly firstDay = FIRST_DAY;
  /** Hoy, en el día del navegador (nunca con toISOString, que da el día en UTC). */
  protected readonly today = inject(MIMI_TODAY)();
  protected readonly dates = new FormGroup({
    purchase: new FormControl<MimiDate | null>(null, [
      Validators.required,
      between(FIRST_DAY, this.today),
    ]),
    start: new FormControl<MimiDate | null>(null, Validators.required),
    end: new FormControl<MimiDate | null>(null, [Validators.required, afterStart]),
  });
  // Cada fecha limita el calendario de la otra (un control no es un signal: toSignal).
  protected readonly start = toSignal(this.dates.controls.start.valueChanges);
  protected readonly end = toSignal(this.dates.controls.end.valueChanges);
  protected readonly status = signal('');

  constructor() {
    this.dates.controls.start.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe(() => this.dates.controls.end.updateValueAndValidity());
  }

  protected save(): void {
    if (this.dates.invalid) this.dates.markAllAsTouched();
    this.status.set(this.dates.invalid ? 'Revisa los campos marcados.' : 'Fechas guardadas.');
  }
}
