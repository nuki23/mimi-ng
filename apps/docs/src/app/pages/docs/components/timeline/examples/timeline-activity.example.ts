import { ChangeDetectionStrategy, Component } from '@angular/core';
import { LucideGitCommitHorizontal, LucideTag } from '@lucide/angular';
import { MimiAvatarImports } from '@/components/ui/avatar';
import { MimiBadge } from '@/components/ui/badge';
import { MimiTimelineImports } from '@/components/ui/timeline';

/** La actividad de un proyecto: sin estados, con un avatar o un ícono en lugar del punto. */
@Component({
  selector: 'app-timeline-activity-example',
  imports: [
    MimiTimelineImports,
    MimiAvatarImports,
    MimiBadge,
    LucideGitCommitHorizontal,
    LucideTag,
  ],
  template: `
    <ul mimiTimeline aria-label="Actividad del proyecto" class="w-full max-w-sm">
      <li mimiTimelineItem>
        <span mimiTimelineMarker>
          <mimi-avatar class="size-full text-[11px]">
            <mimi-avatar-fallback>AT</mimi-avatar-fallback>
          </mimi-avatar>
        </span>
        <div mimiTimelineHeader>
          <p mimiTimelineDescription class="text-foreground">
            <strong>Ana Torres</strong> comentó en <strong>Pantalla de pago</strong>
          </p>
          <time mimiTimelineTime datetime="2026-12-15T10:00">hace 2 h</time>
        </div>
        <blockquote class="m-0 rounded-[var(--mimi-radius-md)] border bg-card p-3 text-[13px]">
          ¿Podemos mostrar el total antes del último paso?
        </blockquote>
      </li>
      <li mimiTimelineItem>
        <span mimiTimelineMarker><svg lucideTag></svg></span>
        <div mimiTimelineHeader>
          <p mimiTimelineDescription class="text-foreground">
            <strong>Luis Pérez</strong> agregó la etiqueta
          </p>
          <span mimiBadge variant="outline">Diseño</span>
          <time mimiTimelineTime datetime="2026-12-15T09:00">hace 3 h</time>
        </div>
      </li>
      <li mimiTimelineItem>
        <span mimiTimelineMarker><svg lucideGitCommitHorizontal></svg></span>
        <div mimiTimelineHeader>
          <p mimiTimelineDescription class="text-foreground">
            <strong>Sara Ruiz</strong> subió 3 cambios
          </p>
          <time mimiTimelineTime datetime="2026-12-14T17:20">ayer</time>
        </div>
      </li>
    </ul>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TimelineActivityExample {}
