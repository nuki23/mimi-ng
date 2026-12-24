import { ChangeDetectionStrategy, Component, computed, output, signal } from '@angular/core';
import { MimiAvatarImports } from '@/components/ui/avatar';
import { MimiBadge, type MimiBadgeTone } from '@/components/ui/badge';
import { MimiButton } from '@/components/ui/button';
import { MimiChip } from '@/components/ui/chip';
import { MimiSortableListImports } from '@/components/ui/sortable-list';
import { HomeIcon } from '../home-icon';
import { DEMO_PEOPLE, type DemoTask, type Priority, injectDemoText } from './demo-text';

const TONES: Readonly<Record<Priority, MimiBadgeTone>> = {
  P1: 'danger',
  P2: 'warning',
  P3: 'secondary',
};

/** El punto de cada columna, en el orden del tablero. */
const DOTS = ['bg-muted-foreground', 'bg-primary', 'bg-warning', 'bg-success'] as const;
/** La columna «En curso», para la cuenta del encabezado. */
const DOING = 2;

/**
 * Vista «Proyecto» de la app de ejemplo: un tablero de verdad, con Sortable List. Las tarjetas se
 * mueven entre columnas con el puntero, el dedo o el teclado, y las cuentas cambian con ellas.
 */
@Component({
  selector: 'app-demo-project',
  imports: [MimiAvatarImports, MimiBadge, MimiButton, MimiChip, MimiSortableListImports, HomeIcon],
  template: `
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <p class="text-base font-semibold">{{ t.title }}</p>
        <p class="mt-0.5 text-[13px] text-muted-foreground">{{ summary() }}</p>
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
          variant="outline"
          class="aria-pressed:bg-[color:var(--mimi-selected-bg,var(--mimi-primary))] aria-pressed:text-[color:var(--mimi-selected-fg,var(--mimi-primary-foreground))] aria-pressed:shadow-[shadow:var(--mimi-selected-shadow,0_0_transparent)] forced-colors:aria-pressed:underline"
          [attr.aria-pressed]="urgent()"
          (click)="toggleUrgent()"
        >
          {{ t.filter }}
        </button>
        <button mimiBtn type="button" (click)="add()">
          <svg appHomeIcon="plus"></svg>
          {{ t.add }}
        </button>
      </div>
    </div>

    <p role="status" data-slot="news" class="sr-only">{{ news() }}</p>

    <mimi-sortable-group
      class="mt-4 grid flex-1 grid-cols-2 gap-3 md:grid-cols-4 md:gap-4"
      (moved)="used.emit()"
    >
      @for (column of columns(); track column.name; let i = $index) {
        <!-- La columna entera recibe la tarjeta, también el hueco de abajo. -->
        <mimi-sortable-list
          data-slot="column"
          class="min-w-0 rounded-card border bg-muted p-2 [--mimi-sortable-gap-s:6px] md:p-2.5"
          size="sm"
          [listId]="column.name"
          [aria-label]="column.name"
          [items]="column.tasks"
          (itemsChange)="place(i, $event)"
          [itemLabel]="title"
          [trackBy]="title"
          (reordered)="used.emit()"
        >
          <p
            mimiSortableHeader
            class="flex items-center gap-2 px-1 pt-0.5 text-[13px] font-semibold"
          >
            <span aria-hidden="true" class="size-2 flex-none rounded-full" [class]="dots[i]"></span>
            {{ column.name }}
            <span mimiBadge variant="outline" class="bg-card text-muted-foreground">{{
              column.count
            }}</span>
          </p>
          <ng-template mimiSortableItem let-task>
            <div class="flex min-w-0 flex-1 flex-col gap-2 py-2.5">
              <span class="flex flex-wrap gap-1">
                @for (tag of task.tags; track tag) {
                  <!-- En el teléfono, solo la primera: dos no caben en una línea. -->
                  <mimi-chip size="sm" class="max-md:nth-[n+2]:hidden">{{ tag }}</mimi-chip>
                }
              </span>
              <span class="text-[13px] leading-[1.35] font-semibold">{{ task.title }}</span>
              <span class="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                <span mimiBadge variant="soft" [tone]="tone(task)">{{ task.priority }}</span>
                {{ day(task.date) }}
                <mimi-avatar class="ms-auto size-6 text-[10px]">
                  <mimi-avatar-fallback [label]="people[task.who]">{{
                    task.who
                  }}</mimi-avatar-fallback>
                </mimi-avatar>
              </span>
            </div>
          </ng-template>
        </mimi-sortable-list>
      }
    </mimi-sortable-group>
  `,
  host: { class: 'flex flex-col' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DemoProject {
  private readonly text = injectDemoText();
  protected readonly t = this.text.project;
  protected readonly dots = DOTS;
  protected readonly people = DEMO_PEOPLE;
  protected readonly team = Object.entries(DEMO_PEOPLE).map(([initials, name]) => ({
    initials,
    name,
  }));

  /** Alguien movió una tarjeta: la portada deja de cambiar de vista sola. */
  readonly used = output<void>();

  /** Solo las tareas P1. */
  protected readonly urgent = signal(false);
  /** Lo que se anuncia al filtrar o agregar. */
  protected readonly news = signal('');
  private added = 0;
  /** Las tareas de cada columna, en su orden. */
  private readonly board = signal<readonly (readonly DemoTask[])[]>(
    this.t.columns.map((column) => column.tasks),
  );

  protected readonly columns = computed(() =>
    this.board().map((tasks, i) => ({
      name: this.t.columns[i].name,
      count: tasks.length,
      tasks: tasks.filter((task) => this.visible(task)),
    })),
  );
  protected readonly summary = computed(() => {
    const board = this.board();
    return this.t.summary(
      board.reduce((total, tasks) => total + tasks.length, 0),
      board[DOING].length,
    );
  });

  protected readonly title = (task: DemoTask) => task.title;

  private visible(task: DemoTask): boolean {
    return !this.urgent() || task.priority === 'P1';
  }

  /** El orden nuevo de una columna; las tareas que el filtro oculta siguen en ella, al final. */
  protected place(column: number, tasks: readonly DemoTask[]): void {
    this.board.update((board) =>
      board.map((current, i) =>
        i === column ? [...tasks, ...current.filter((task) => !this.visible(task))] : current,
      ),
    );
  }

  protected toggleUrgent(): void {
    this.urgent.update((urgent) => !urgent);
    this.news.set(this.t.shown(this.columns().reduce((n, column) => n + column.tasks.length, 0)));
  }

  protected add(): void {
    // La nueva no es urgente: con el filtro puesto no se vería.
    this.urgent.set(false);
    const n = this.added++;
    const task: DemoTask = {
      tags: [this.t.addedTag],
      title: n ? `${this.t.added} ${n + 1}` : this.t.added,
      priority: 'P3',
      date: '2026-12-20',
      who: 'LM',
    };
    this.board.update(([first, ...rest]) => [[task, ...first], ...rest]);
    this.news.set(this.t.addedTo(task.title, this.t.columns[0].name));
  }

  protected tone(task: DemoTask): MimiBadgeTone {
    return TONES[task.priority];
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
