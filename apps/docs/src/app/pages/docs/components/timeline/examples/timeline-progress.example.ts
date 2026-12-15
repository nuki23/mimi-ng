import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { MimiButton } from '@/components/ui/button';
import { MimiTimelineImports, type MimiTimelineStatus } from '@/components/ui/timeline';

/** Un paso que avanza: el punto y la línea cambian con la transición de Mimi. */
@Component({
  selector: 'app-timeline-progress-example',
  imports: [MimiTimelineImports, MimiButton],
  template: `
    <div class="flex w-full max-w-sm flex-col gap-4">
      <ol mimiTimeline aria-label="Alta de la cuenta">
        @for (step of steps; track step; let i = $index) {
          <li mimiTimelineItem [status]="status(i)">
            <div mimiTimelineHeader>
              <span mimiTimelineTitle>{{ step }}</span>
            </div>
          </li>
        }
      </ol>
      <div class="flex gap-2">
        <button mimiBtn variant="outline" [disabled]="current() === 0" (click)="move(-1)">
          Atrás
        </button>
        <button mimiBtn [disabled]="current() === steps.length" (click)="move(1)">
          {{ current() === steps.length - 1 ? 'Terminar' : 'Siguiente' }}
        </button>
      </div>
      <p role="status" class="text-sm text-muted-foreground">{{ announcement() }}</p>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TimelineProgressExample {
  protected readonly steps = ['Tus datos', 'Verificar el correo', 'Elegir un plan'];
  /** El paso actual; al terminar, todos quedan hechos. */
  protected readonly current = signal(1);
  protected readonly announcement = computed(() =>
    this.current() === this.steps.length
      ? 'Todos los pasos hechos.'
      : `Paso ${this.current() + 1} de ${this.steps.length}.`,
  );

  protected status(index: number): MimiTimelineStatus {
    if (index < this.current()) return 'done';
    return index === this.current() ? 'current' : 'upcoming';
  }

  protected move(delta: number): void {
    this.current.update((c) => c + delta);
  }
}
