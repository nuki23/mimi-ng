import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { form, FormField, required, submit, validate } from '@angular/forms/signals';
import { MimiButton } from '@/components/ui/button';
import { MIMI_TODAY, type MimiDate } from '@/components/ui/calendar';
import { MimiDatePicker } from '@/components/ui/date-picker';
import { MimiFormField } from '@/components/ui/form-field';

/** Desde cuándo se aceptan compras. Las fechas son «AAAA-MM-DD»: se comparan como texto. */
const FIRST_DAY: MimiDate = '2025-12-10';

@Component({
  selector: 'app-forms-dates-signal-example',
  imports: [FormField, MimiButton, MimiDatePicker, MimiFormField],
  template: `
    <form novalidate class="flex w-full max-w-sm flex-col gap-4" (submit)="save($event)">
      <mimi-form-field label="Fecha de la compra" hint="Del 10/12/2025 a hoy.">
        <mimi-date-picker
          locale="es"
          [minDate]="firstDay"
          [maxDate]="today"
          [formField]="dates.purchase"
        />
      </mimi-form-field>
      <!-- Cada fecha limita el calendario de la otra. -->
      <mimi-form-field label="Fecha inicial">
        <mimi-date-picker locale="es" [maxDate]="dates.end().value()" [formField]="dates.start" />
      </mimi-form-field>
      <mimi-form-field label="Fecha final">
        <mimi-date-picker locale="es" [minDate]="dates.start().value()" [formField]="dates.end" />
      </mimi-form-field>
      <button mimiBtn type="submit">Guardar</button>
      <p role="status" class="text-sm text-muted-foreground">{{ status() }}</p>
    </form>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FormsDatesSignalExample {
  protected readonly firstDay = FIRST_DAY;
  /** Hoy, en el día del navegador (nunca con toISOString, que da el día en UTC). */
  protected readonly today = inject(MIMI_TODAY)();
  private readonly data = signal({
    purchase: null as MimiDate | null,
    start: null as MimiDate | null,
    end: null as MimiDate | null,
  });
  protected readonly dates = form(this.data, (p) => {
    required(p.purchase, { message: 'Elige la fecha de la compra.' });
    // minDate y maxDate solo bloquean el calendario: la regla va también en el formulario.
    validate(p.purchase, ({ value }) => {
      const day = value();
      return day && (day < FIRST_DAY || day > this.today)
        ? { kind: 'range', message: 'Tiene que ser del 10/12/2025 a hoy.' }
        : undefined;
    });
    required(p.start, { message: 'Elige la fecha inicial.' });
    required(p.end, { message: 'Elige la fecha final.' });
    validate(p.end, ({ value, valueOf }) => {
      const [start, end] = [valueOf(p.start), value()];
      return start && end && end < start
        ? { kind: 'order', message: 'No puede ser antes de la fecha inicial.' }
        : undefined;
    });
  });
  protected readonly status = signal('');

  protected save(event: Event): void {
    event.preventDefault();
    submit(this.dates, {
      action: async () => this.status.set('Fechas guardadas.'),
      onInvalid: () => this.status.set('Revisa los campos marcados.'),
    });
  }
}
