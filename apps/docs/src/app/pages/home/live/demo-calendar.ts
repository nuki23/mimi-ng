import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { MimiBadge } from '@/components/ui/badge';
import { MimiButton } from '@/components/ui/button';
import { MimiCalendar, type MimiDate } from '@/components/ui/calendar';
import { MimiCard } from '@/components/ui/card';
import { MimiChip } from '@/components/ui/chip';
import { MimiPopoverImports } from '@/components/ui/popover';
import { MimiSelect } from '@/components/ui/select';
import { injectMimiToast } from '@/components/ui/toast';
import { HomeIcon } from '../home-icon';
import { injectDemoText } from './demo-text';

interface DemoEvent {
  readonly id: number;
  readonly date: MimiDate;
  readonly time: string;
  readonly end: string;
  readonly title: string;
  readonly place: string;
  readonly team: string;
  readonly color: string;
}

const TODAY: MimiDate = '2026-12-09';
/** Los demás días de diciembre con una reunión: con las cuatro del 9, catorce en el mes. */
const OTHER_DAYS = ['01', '02', '04', '07', '11', '14', '16', '17', '21', '22'] as const;
const COLORS = ['bg-primary', 'bg-warning', 'bg-success', 'bg-info'] as const;

/** Vista «Calendario» de la app de ejemplo: el mes y las reuniones del día elegido. */
@Component({
  selector: 'app-demo-calendar',
  imports: [
    MimiBadge,
    MimiButton,
    MimiCalendar,
    MimiCard,
    MimiChip,
    MimiPopoverImports,
    MimiSelect,
    HomeIcon,
  ],
  template: `
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <p class="text-base font-semibold">{{ t.title }}</p>
        <p class="mt-0.5 text-[13px] text-muted-foreground">{{ t.text }}</p>
      </div>
      <div class="flex gap-2">
        <mimi-select class="w-35" [options]="teams" [(value)]="team" [aria-label]="t.filter" />
        <button mimiBtn type="button" (click)="add()">
          <svg appHomeIcon="plus"></svg>
          {{ t.add }}
        </button>
      </div>
    </div>

    <div class="mt-4 grid items-start gap-4 md:grid-cols-[auto_minmax(0,1fr)]">
      <div mimiCard class="flex justify-center p-4 shadow-none">
        <mimi-calendar [(value)]="date" [locale]="locale" [weekStart]="weekStart" />
      </div>
      <div mimiCard class="min-w-0 p-0 shadow-none">
        <!-- Se anuncia al cambiar de día o de reuniones; recibe el foco al mover una. -->
        <p
          role="status"
          data-slot="news"
          class="flex items-center justify-between gap-2 border-b px-4 py-3.5"
        >
          <span
            #day
            tabindex="-1"
            class="rounded-sm text-[13px] font-semibold outline-none first-letter:uppercase focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >{{ heading() }}</span
          >
          <span mimiBadge variant="soft"
            >{{ events().length }} {{ events().length === 1 ? t.count[0] : t.count[1] }}</span
          >
        </p>
        <ul>
          @for (event of events(); track event.id) {
            <li class="flex items-center gap-3 border-b px-4 py-2.5 last:border-b-0">
              <span class="w-11 flex-none font-mono text-xs text-muted-foreground">{{
                event.time
              }}</span>
              <span
                aria-hidden="true"
                class="w-[3px] flex-none self-stretch rounded-full"
                [class]="event.color"
              ></span>
              <div class="min-w-0 flex-1">
                <mimi-popover align="start" class="w-[260px]" [sheetTitle]="t.details">
                  <button
                    type="button"
                    mimiPopoverTrigger
                    class="relative mimi-touch cursor-pointer rounded-sm text-start text-[13px] font-semibold hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  >
                    {{ event.title }}
                  </button>
                  <ng-template mimiPopoverContent>
                    <p mimiPopoverTitle>{{ event.title }}</p>
                    <p mimiPopoverDescription>
                      {{ event.time }} – {{ event.end }} · {{ event.place }}
                    </p>
                    <div class="mt-2 flex gap-1.5">
                      <button
                        mimiBtn
                        mimiPopoverClose
                        type="button"
                        class="flex-1"
                        (click)="toast.success(t.joined)"
                      >
                        {{ t.join }}
                      </button>
                      <button
                        mimiBtn
                        mimiPopoverClose
                        type="button"
                        variant="outline"
                        class="flex-1"
                        (click)="move(event)"
                      >
                        {{ t.move }}
                      </button>
                    </div>
                  </ng-template>
                </mimi-popover>
                <p class="text-xs text-muted-foreground">{{ event.place }}</p>
              </div>
              <mimi-chip size="sm">{{ event.team }}</mimi-chip>
            </li>
          } @empty {
            <li class="px-4 py-6 text-[13px] text-muted-foreground">{{ t.none }}</li>
          }
        </ul>
      </div>
    </div>
  `,
  host: { class: 'block' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DemoCalendar {
  private readonly text = injectDemoText();
  protected readonly t = this.text.calendar;
  protected readonly locale = this.text.locale;
  protected readonly weekStart = this.text.weekStart;
  protected readonly toast = injectMimiToast();
  private readonly injector = inject(Injector);
  private readonly day = viewChild.required<ElementRef<HTMLElement>>('day');

  protected readonly date = signal<MimiDate | null>(TODAY);
  protected readonly team = signal<string | null>('');
  protected readonly teams = [
    { label: this.t.all, value: '' },
    ...this.t.events.map((event) => ({ label: event.team, value: event.team })),
  ];

  private readonly all = signal<readonly DemoEvent[]>([
    ...this.t.events.map((event, i) => ({ ...event, id: i, date: TODAY, color: COLORS[i] })),
    ...OTHER_DAYS.map((day, i) => ({
      ...this.t.events[i % 4],
      id: 4 + i,
      date: `2026-12-${day}` as MimiDate,
      color: COLORS[i % 4],
    })),
  ]);

  protected readonly events = computed(() =>
    this.all().filter(
      (event) => event.date === this.date() && (!this.team() || event.team === this.team()),
    ),
  );

  private readonly format = new Intl.DateTimeFormat(this.locale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  });
  protected readonly heading = computed(() =>
    this.format.format(new Date(this.date() ?? (TODAY as string))),
  );

  protected add(): void {
    const { added: title, addedPlace: place, events } = this.t;
    this.team.set('');
    this.all.update((all) => [
      ...all,
      {
        id: all.length,
        date: this.date() ?? TODAY,
        time: '17:30',
        end: '18:00',
        title,
        place,
        team: events[3].team,
        color: COLORS[3],
      },
    ]);
  }

  protected move(event: DemoEvent): void {
    const next = new Date(event.date);
    next.setUTCDate(next.getUTCDate() + 1);
    const date = next.toISOString().slice(0, 10) as MimiDate;
    this.all.update((all) => all.map((item) => (item.id === event.id ? { ...item, date } : item)));
    this.toast.success(this.t.moved);
    // El botón que abrió los detalles se fue con la reunión: sin esto, el foco se pierde.
    afterNextRender(() => this.day().nativeElement.focus(), { injector: this.injector });
  }
}
