import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { MimiAvatarImports } from '@/components/ui/avatar';
import { MimiBadge, type MimiBadgeTone } from '@/components/ui/badge';
import { MimiButton } from '@/components/ui/button';
import { MimiCard } from '@/components/ui/card';
import { MimiChip } from '@/components/ui/chip';
import { HomeIcon } from '../home-icon';
import { DEMO_PEOPLE, type DemoTask, type Priority, injectDemoText } from './demo-text';

const TONES: Readonly<Record<Priority, MimiBadgeTone>> = {
  P1: 'danger',
  P2: 'warning',
  P3: 'secondary',
};

/** El punto de cada columna, en el orden del tablero. */
const DOTS = ['bg-muted-foreground', 'bg-primary', 'bg-warning', 'bg-success'] as const;

/** Vista «Proyecto» de la app de ejemplo: un tablero con sus tareas. */
@Component({
  selector: 'app-demo-project',
  imports: [MimiAvatarImports, MimiBadge, MimiButton, MimiCard, MimiChip, HomeIcon],
  template: `
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <p class="text-base font-semibold">{{ t.title }}</p>
        <p class="mt-0.5 text-[13px] text-muted-foreground">{{ t.text }}</p>
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <span class="flex ps-2">
          @for (person of team; track person.initials) {
            <mimi-avatar size="sm" class="-ms-2 border-2 border-card">
              <mimi-avatar-fallback [label]="person.name">{{
                person.initials
              }}</mimi-avatar-fallback>
            </mimi-avatar>
          }
        </span>
        <button
          mimiBtn
          type="button"
          [variant]="urgent() ? 'soft' : 'outline'"
          [attr.aria-pressed]="urgent()"
          (click)="urgent.set(!urgent())"
        >
          {{ t.filter }}
        </button>
        <button mimiBtn type="button" (click)="add()">
          <svg appHomeIcon="plus"></svg>
          {{ t.add }}
        </button>
      </div>
    </div>

    <div class="mt-4 grid grid-cols-2 items-start gap-3 md:grid-cols-4 md:gap-4">
      @for (column of columns(); track column.name; let i = $index) {
        <div class="flex min-w-0 flex-col gap-1.5 rounded-card border bg-muted p-2 md:p-2.5">
          <p class="flex items-center gap-2 px-1 pt-0.5 pb-1.5 text-[13px] font-semibold">
            <span aria-hidden="true" class="size-2 flex-none rounded-full" [class]="dots[i]"></span>
            {{ column.name }}
            <span mimiBadge variant="outline" class="bg-card text-muted-foreground">{{
              column.count
            }}</span>
          </p>
          <ul class="flex flex-col gap-1.5">
            @for (task of column.tasks; track task.title) {
              <li mimiCard class="flex flex-col gap-2 px-3 py-2.5">
                <span class="flex flex-wrap gap-1">
                  @for (tag of task.tags; track tag) {
                    <mimi-chip size="sm">{{ tag }}</mimi-chip>
                  }
                </span>
                <span class="text-[13px] leading-[1.35] font-semibold">{{ task.title }}</span>
                <span class="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <span mimiBadge variant="soft" [tone]="tones[task.priority]">{{
                    task.priority
                  }}</span>
                  {{ day(task.date) }}
                  <mimi-avatar class="ms-auto size-6 text-[10px]">
                    <mimi-avatar-fallback [label]="people[task.who]">{{
                      task.who
                    }}</mimi-avatar-fallback>
                  </mimi-avatar>
                </span>
              </li>
            }
          </ul>
        </div>
      }
    </div>
  `,
  host: { class: 'block' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DemoProject {
  private readonly text = injectDemoText();
  protected readonly t = this.text.project;
  protected readonly tones = TONES;
  protected readonly dots = DOTS;
  protected readonly people = DEMO_PEOPLE;
  protected readonly team = Object.entries(DEMO_PEOPLE).map(([initials, name]) => ({
    initials,
    name,
  }));

  /** Solo las tareas P1. */
  protected readonly urgent = signal(false);
  private readonly added = signal<readonly DemoTask[]>([]);

  protected readonly columns = computed(() =>
    this.t.columns.map((column, i) => {
      const tasks = i === 0 ? [...this.added(), ...column.tasks] : column.tasks;
      return {
        name: column.name,
        count: column.count + (i === 0 ? this.added().length : 0),
        tasks: this.urgent() ? tasks.filter((task) => task.priority === 'P1') : tasks,
      };
    }),
  );

  protected add(): void {
    const n = this.added().length;
    const task: DemoTask = {
      tags: [this.t.addedTag],
      title: n ? `${this.t.added} ${n + 1}` : this.t.added,
      priority: 'P3',
      date: '2026-12-20',
      who: 'LM',
    };
    this.added.update((tasks) => [task, ...tasks]);
  }

  private readonly format = new Intl.DateTimeFormat(this.text.locale, {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  });
  protected day(date: string): string {
    return this.format.format(new Date(date));
  }
}
