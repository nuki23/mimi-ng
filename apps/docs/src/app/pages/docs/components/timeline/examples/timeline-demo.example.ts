import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MimiTimelineImports, type MimiTimelineStatus } from '@/components/ui/timeline';

/** El seguimiento de un pedido: hecho, actual y por venir. */
@Component({
  selector: 'app-timeline-demo-example',
  imports: [MimiTimelineImports],
  template: `
    <ol mimiTimeline aria-label="Seguimiento del pedido 1024" class="w-full max-w-sm">
      @for (step of steps; track step.title) {
        <li mimiTimelineItem [status]="step.status">
          <div mimiTimelineHeader>
            <span mimiTimelineTitle>{{ step.title }}</span>
            @if (step.time) {
              <time mimiTimelineTime [attr.datetime]="step.datetime">{{ step.time }}</time>
            }
          </div>
          <p mimiTimelineDescription>{{ step.text }}</p>
        </li>
      }
    </ol>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TimelineDemoExample {
  protected readonly steps: {
    title: string;
    text: string;
    status: MimiTimelineStatus;
    time?: string;
    datetime?: string;
  }[] = [
    {
      title: 'Pedido recibido',
      text: 'Pagaste con tarjeta terminada en 4242.',
      status: 'done',
      time: '15 dic · 09:12',
      datetime: '2026-12-15T09:12',
    },
    {
      title: 'Preparado',
      text: 'Tres productos, en una caja.',
      status: 'done',
      time: '15 dic · 14:30',
      datetime: '2026-12-15T14:30',
    },
    {
      title: 'En camino',
      text: 'Lo lleva Envíos Rápidos.',
      status: 'current',
      time: '16 dic · 08:05',
      datetime: '2026-12-16T08:05',
    },
    { title: 'Entregado', text: 'Llega entre el 17 y el 18 de diciembre.', status: 'upcoming' },
  ];
}
