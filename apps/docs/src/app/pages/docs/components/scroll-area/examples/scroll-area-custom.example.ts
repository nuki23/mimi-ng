import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MimiScrollArea } from '@/components/ui/scroll-area';

@Component({
  selector: 'app-scroll-area-custom-example',
  imports: [MimiScrollArea],
  template: `
    <!-- Las variables de la barra, solo en esta zona: el pulgar en primary y una pista suave. -->
    <div
      mimiScrollArea
      aria-label="Registro de actividad"
      class="h-48 w-full max-w-sm rounded-card border p-3 font-mono text-xs [--mimi-scrollbar-thumb:var(--mimi-primary)] [--mimi-scrollbar-track:var(--mimi-muted)]"
    >
      @for (line of log; track $index) {
        <p class="py-0.5 text-muted-foreground">{{ line }}</p>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ScrollAreaCustomExample {
  protected readonly log = Array.from(
    { length: 30 },
    (_, i) => `12:${String(i * 2).padStart(2, '0')} · compilación ${i + 1} en verde`,
  );
}
