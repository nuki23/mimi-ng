import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { MimiCalendar, type MimiDate } from '@/components/ui/calendar';

@Component({
  selector: 'app-calendar-demo-example',
  imports: [MimiCalendar],
  template: `
    <div class="flex flex-col items-start gap-3">
      <mimi-calendar
        locale="es"
        class="rounded-[var(--mimi-radius)] border border-border p-3"
        [(value)]="date"
      />
      <p class="text-[13px] text-muted-foreground">Elegida: {{ date() ?? 'ninguna' }}</p>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CalendarDemoExample {
  protected readonly date = signal<MimiDate | null>('2026-09-30');
}
