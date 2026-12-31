import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { MimiCalendar, type MimiDate, mimiWeekday } from '@/components/ui/calendar';

@Component({
  selector: 'app-calendar-limits-example',
  imports: [MimiCalendar],
  template: `
    <mimi-calendar
      locale="es"
      minDate="2026-09-07"
      maxDate="2026-10-16"
      class="rounded-[var(--mimi-radius)] border border-border p-3"
      [isDateDisabled]="weekend"
      [(value)]="date"
    />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CalendarLimitsExample {
  protected readonly date = signal<MimiDate | null>('2026-09-16');
  /** Sábado (6) y domingo (7) no se pueden elegir. */
  protected readonly weekend = (date: MimiDate) => mimiWeekday(date) > 5;
}
