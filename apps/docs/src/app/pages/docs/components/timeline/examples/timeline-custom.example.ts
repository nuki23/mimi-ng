import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MimiTimelineImports } from '@/components/ui/timeline';

/** Con `class`: el avance en el color de éxito del tema y los pasos más juntos. */
@Component({
  selector: 'app-timeline-custom-example',
  imports: [MimiTimelineImports],
  template: `
    <ol
      mimiTimeline
      aria-label="Despliegue"
      class="w-full max-w-sm [--mimi-timeline-done:var(--mimi-success)] [--mimi-timeline-done-foreground:var(--mimi-success-foreground)] [--mimi-timeline-halo-color:color-mix(in_oklch,var(--mimi-success)_32%,transparent)] [--mimi-timeline-gap:0.75rem]"
    >
      <li mimiTimelineItem status="done">
        <div mimiTimelineHeader>
          <span mimiTimelineTitle>Compilar</span>
          <time mimiTimelineTime datetime="PT42S">42 s</time>
        </div>
      </li>
      <li mimiTimelineItem status="done">
        <div mimiTimelineHeader>
          <span mimiTimelineTitle>Pruebas</span>
          <time mimiTimelineTime datetime="PT3M10S">3 min 10 s</time>
        </div>
      </li>
      <li mimiTimelineItem status="current">
        <div mimiTimelineHeader>
          <span mimiTimelineTitle>Publicar</span>
        </div>
      </li>
    </ol>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TimelineCustomExample {}
