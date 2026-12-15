import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MimiScrollArea } from '@/components/ui/scroll-area';

// La demo de «Uso»: `edges` desde los controles de la página.
@Component({
  selector: 'app-scroll-area-demo-example',
  imports: [MimiScrollArea],
  template: `
    <div
      mimiScrollArea
      aria-label="Versiones"
      [edges]="edges()"
      class="h-64 w-full max-w-xs rounded-card border p-3"
    >
      <p class="mb-2 text-sm font-medium">Versiones</p>
      @for (version of versions; track version) {
        <p class="border-t py-2 text-sm text-muted-foreground tabular-nums">{{ version }}</p>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ScrollAreaDemoExample {
  readonly edges = input(false);

  protected readonly versions = Array.from({ length: 24 }, (_, i) => `v0.${24 - i}.0`);
}
