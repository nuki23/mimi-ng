import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MimiScrollArea } from '@/components/ui/scroll-area';

@Component({
  selector: 'app-scroll-area-horizontal-example',
  imports: [MimiScrollArea],
  template: `
    <div
      mimiScrollArea
      orientation="horizontal"
      edges
      aria-label="Colores del tema"
      class="w-full max-w-md rounded-card border"
    >
      <ul class="flex w-max gap-3 p-3">
        @for (token of tokens; track token) {
          <li class="flex w-24 shrink-0 flex-col gap-1.5">
            <span
              class="h-14 rounded-md border"
              [style.background]="'var(--mimi-' + token + ')'"
            ></span>
            <code class="text-xs text-muted-foreground">{{ token }}</code>
          </li>
        }
      </ul>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ScrollAreaHorizontalExample {
  protected readonly tokens = [
    'primary',
    'secondary',
    'accent',
    'muted',
    'destructive',
    'success',
    'warning',
    'info',
    'border',
    'ring',
  ];
}
