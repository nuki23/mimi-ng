import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  computed,
  inject,
  input,
} from '@angular/core';
import { cn } from '@/components/ui/utils/cn';
import { MIMI_TIMELINE_TEXT } from './timeline-texts';

/**
 * Timeline: una lista ordenada de eventos, con una línea que une sus marcas. Las piezas van en
 * **tus** elementos, así que la lista es la de siempre (`ol` y `li`):
 *
 * ```html
 * <ol mimiTimeline aria-label="Pedido 1024">
 *   <li mimiTimelineItem status="done">
 *     <div mimiTimelineHeader>
 *       <span mimiTimelineTitle>Pedido recibido</span>
 *       <time mimiTimelineTime datetime="2026-12-15T09:12">09:12</time>
 *     </div>
 *     <p mimiTimelineDescription>Pagaste con tarjeta.</p>
 *   </li>
 * </ol>
 * ```
 *
 * Dos usos: el **seguimiento** de un proceso, con `status` en cada paso (`done`, `current` o
 * `upcoming`; el actual lleva `aria-current="step"` y cada uno, su estado en texto para los
 * lectores de pantalla), y la **actividad**, sin `status` y con tu marca
 * (`<span mimiTimelineMarker>`: un avatar o un ícono) o el punto pequeño.
 */

/** El estado de un paso del seguimiento. Sin él, un evento de actividad. */
export type MimiTimelineStatus = 'done' | 'current' | 'upcoming';

/** La lista: `<ol mimiTimeline aria-label="…">` (o `ul`). */
@Directive({
  selector: '[mimiTimeline]',
  host: { 'data-slot': 'timeline', '[class]': 'classes()' },
})
export class MimiTimeline {
  readonly userClass = input('', { alias: 'class' });
  protected readonly classes = computed(() =>
    cn('m-0 flex list-none flex-col p-0 font-sans text-foreground', this.userClass()),
  );
}

/** Tu marca en lugar del punto: `<span mimiTimelineMarker><mimi-avatar …/></span>`. */
@Directive({
  selector: '[mimiTimelineMarker]',
  host: { 'data-slot': 'marker', '[class]': 'classes()' },
})
export class MimiTimelineMarker {
  readonly userClass = input('', { alias: 'class' });
  protected readonly classes = computed(() =>
    cn(
      'relative z-[1] inline-flex size-[var(--mimi-timeline-marker,1.75rem)] shrink-0 items-center justify-center overflow-hidden rounded-[var(--mimi-radius-full,9999px)] bg-muted text-muted-foreground [&_svg]:size-4 [&_svg]:shrink-0',
      this.userClass(),
    ),
  );
}

/** El punto según el estado. Las clases, literales (Tailwind las detecta). */
const DOT_BASE =
  'relative z-[1] inline-flex shrink-0 items-center justify-center rounded-[var(--mimi-radius-full,9999px)] border-[length:calc(var(--mimi-border-width,1px)*2)] mimi-transition';
const STEP = 'size-[var(--mimi-timeline-marker,1.75rem)]';
const DOT: Record<MimiTimelineStatus | 'event', string> = {
  done: `${STEP} border-[color:var(--mimi-timeline-done,var(--mimi-primary))] bg-[color:var(--mimi-timeline-done,var(--mimi-primary))] text-[color:var(--mimi-timeline-done-foreground,var(--mimi-primary-foreground))]`,
  // Lo actual, como lo elegido: violeta suave con borde.
  current: `${STEP} border-[color:var(--mimi-timeline-done,var(--mimi-primary))] bg-[color:var(--mimi-mark-bg,var(--mimi-card))] text-[color:var(--mimi-timeline-done,var(--mimi-selected-fg,var(--mimi-primary)))] ring-[length:var(--mimi-timeline-halo,4px)] ring-[color:var(--mimi-timeline-halo-color,var(--mimi-ring-soft))]`,
  upcoming: `${STEP} border-[color:var(--mimi-timeline-upcoming,var(--mimi-input))] bg-card`,
  // Un evento de actividad sin marca propia: un punto pequeño, centrado en la columna.
  event:
    'my-[calc((var(--mimi-timeline-marker,1.75rem)-var(--mimi-timeline-dot,0.75rem))/2)] size-[var(--mimi-timeline-dot,0.75rem)] border-[color:var(--mimi-timeline-done,var(--mimi-primary))] bg-card',
};
/** La línea hacia el evento siguiente: del color del avance después de un paso hecho. */
const LINE_BASE =
  'min-h-3 w-[var(--mimi-timeline-line,2px)] flex-1 mimi-transition group-last/timeline-item:invisible';
const LINE_DONE = 'bg-[color:var(--mimi-timeline-done,var(--mimi-primary))]';
const LINE_OTHER = 'bg-[color:var(--mimi-timeline-line-color,var(--mimi-input))]';

/**
 * Un evento: `<li mimiTimelineItem status="current">`. A la izquierda, la marca (el punto o tu
 * `mimiTimelineMarker`) y la línea; a la derecha, tu contenido.
 */
@Component({
  selector: '[mimiTimelineItem]',
  template: `
    <span
      data-slot="rail"
      aria-hidden="true"
      class="flex w-[var(--mimi-timeline-marker,1.75rem)] shrink-0 flex-col items-center"
    >
      <ng-content select="[mimiTimelineMarker]">
        <span data-slot="dot" [class]="dotClasses()">
          @if (status() === 'done') {
            <!-- Lucide check (ISC) -->
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="3"
              stroke-linecap="round"
              stroke-linejoin="round"
              class="size-3.5"
            >
              <path d="M20 6 9 17l-5-5" />
            </svg>
          } @else if (status() === 'current') {
            <span class="size-2 rounded-[var(--mimi-radius-full,9999px)] bg-current"></span>
          }
        </span>
      </ng-content>
      <span data-slot="line" [class]="lineClasses()"></span>
    </span>
    <div
      data-slot="content"
      class="flex min-w-0 flex-1 flex-col gap-1 pb-[var(--mimi-timeline-gap,1.25rem)] group-last/timeline-item:pb-0"
    >
      @if (status(); as status) {
        <span data-slot="status" class="sr-only">{{ statusText()[status] }}</span>
      }
      <ng-content />
    </div>
  `,
  host: {
    '[class]': 'classes()',
    '[attr.data-status]': 'status() ?? null',
    '[attr.aria-current]': "status() === 'current' ? 'step' : null",
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MimiTimelineItem {
  /** El estado del paso (`done`, `current` o `upcoming`). Sin él, un evento de actividad. */
  readonly status = input<MimiTimelineStatus>();
  readonly userClass = input('', { alias: 'class' });

  private readonly text = inject(MIMI_TIMELINE_TEXT);
  protected readonly statusText = computed(() => ({
    done: this.text.done,
    current: this.text.current,
    upcoming: this.text.upcoming,
  }));

  protected readonly classes = computed(() =>
    cn('group/timeline-item relative flex gap-3', this.userClass()),
  );
  protected readonly dotClasses = computed(() => cn(DOT_BASE, DOT[this.status() ?? 'event']));
  protected readonly lineClasses = computed(() =>
    cn(LINE_BASE, this.status() === 'done' ? LINE_DONE : LINE_OTHER),
  );
}

/** La fila del título y la hora: `<div mimiTimelineHeader>`, a la altura de la marca. */
@Directive({
  selector: '[mimiTimelineHeader]',
  host: { 'data-slot': 'header', '[class]': 'classes()' },
})
export class MimiTimelineHeader {
  readonly userClass = input('', { alias: 'class' });
  protected readonly classes = computed(() =>
    cn(
      'flex min-h-[var(--mimi-timeline-marker,1.75rem)] flex-wrap items-center gap-x-2',
      this.userClass(),
    ),
  );
}

/** El título del evento. En un paso por venir, apagado. */
@Directive({
  selector: '[mimiTimelineTitle]',
  host: { 'data-slot': 'title', '[class]': 'classes()' },
})
export class MimiTimelineTitle {
  readonly userClass = input('', { alias: 'class' });
  protected readonly classes = computed(() =>
    cn(
      'text-sm font-semibold group-data-[status=upcoming]/timeline-item:text-muted-foreground',
      this.userClass(),
    ),
  );
}

/** La hora o la fecha: `<time mimiTimelineTime datetime="…">`. */
@Directive({
  selector: '[mimiTimelineTime]',
  host: { 'data-slot': 'time', '[class]': 'classes()' },
})
export class MimiTimelineTime {
  readonly userClass = input('', { alias: 'class' });
  protected readonly classes = computed(() =>
    cn('font-mono text-xs text-muted-foreground tabular-nums', this.userClass()),
  );
}

/** El texto del evento. */
@Directive({
  selector: '[mimiTimelineDescription]',
  host: { 'data-slot': 'description', '[class]': 'classes()' },
})
export class MimiTimelineDescription {
  readonly userClass = input('', { alias: 'class' });
  protected readonly classes = computed(() =>
    cn('m-0 text-[0.8125rem] text-muted-foreground', this.userClass()),
  );
}

/** Todas las piezas de Timeline, para importarlas juntas. */
export const MimiTimelineImports = [
  MimiTimeline,
  MimiTimelineItem,
  MimiTimelineMarker,
  MimiTimelineHeader,
  MimiTimelineTitle,
  MimiTimelineTime,
  MimiTimelineDescription,
] as const;
