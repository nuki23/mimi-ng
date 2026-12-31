import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { MimiCalendar, type MimiDate } from '@/components/ui/calendar';

@Component({
  selector: 'app-calendar-fill-example',
  imports: [MimiCalendar],
  template: `
    <mimi-calendar
      fill
      locale="es"
      class="max-w-[440px] rounded-[var(--mimi-radius)] border border-border p-3"
      [weekStart]="7"
      [(value)]="date"
    />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CalendarFillExample {
  protected readonly date = signal<MimiDate | null>('2026-09-30');
}
