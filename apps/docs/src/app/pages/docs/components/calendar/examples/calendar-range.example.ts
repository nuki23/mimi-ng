import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { MimiCalendar, type MimiDate } from '@/components/ui/calendar';

@Component({
  selector: 'app-calendar-range-example',
  imports: [MimiCalendar],
  template: `
    <div class="flex flex-col items-start gap-3">
      <mimi-calendar
        locale="es"
        mode="range"
        class="rounded-[var(--mimi-radius)] border border-border p-3"
        [rangeStart]="start()"
        [rangeEnd]="end()"
        (selected)="pick($event)"
      />
      <p class="text-[13px] text-muted-foreground" role="status">
        {{ end() ? 'Del ' + start() + ' al ' + end() : 'Elige el día final' }}
      </p>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CalendarRangeExample {
  protected readonly start = signal<MimiDate>('2026-09-14');
  protected readonly end = signal<MimiDate | null>('2026-09-18');

  /** Con el periodo completo, o un día anterior al inicio, empieza otro. */
  protected pick(date: MimiDate): void {
    if (this.end() || date < this.start()) {
      this.start.set(date);
      this.end.set(null);
    } else {
      this.end.set(date);
    }
  }
}
