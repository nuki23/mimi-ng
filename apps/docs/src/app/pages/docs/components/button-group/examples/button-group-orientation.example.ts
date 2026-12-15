import { ChangeDetectionStrategy, Component } from '@angular/core';
import { LucideMinus, LucidePlus } from '@lucide/angular';
import { MimiButton } from '@/components/ui/button';
import { MimiButtonGroup } from '@/components/ui/button-group';

@Component({
  selector: 'app-button-group-orientation-example',
  imports: [MimiButtonGroup, MimiButton, LucidePlus, LucideMinus],
  template: `
    <div class="flex items-center gap-8">
      <div mimiButtonGroup aria-label="Zoom">
        <button mimiBtn variant="outline" size="icon" aria-label="Acercar">
          <svg lucidePlus></svg>
        </button>
        <button mimiBtn variant="outline" size="icon" aria-label="Alejar">
          <svg lucideMinus></svg>
        </button>
      </div>
      <div mimiButtonGroup orientation="vertical" aria-label="Zoom del mapa">
        <button mimiBtn variant="outline" size="icon" aria-label="Acercar el mapa">
          <svg lucidePlus></svg>
        </button>
        <button mimiBtn variant="outline" size="icon" aria-label="Alejar el mapa">
          <svg lucideMinus></svg>
        </button>
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ButtonGroupOrientationExample {}
