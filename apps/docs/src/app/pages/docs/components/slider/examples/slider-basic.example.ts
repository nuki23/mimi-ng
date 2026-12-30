import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import { MimiSlider, type MimiSliderShowValue, type MimiSliderValue } from '@/components/ui/slider';
import type { MimiSize } from '@/components/ui/utils/size';

// La demo de «Uso»: `size`, `disabled` y `showValue` (en Volumen) los cambian los controles.
@Component({
  selector: 'app-slider-basic-example',
  imports: [MimiSlider],
  template: `
    <div class="grid w-full max-w-2xl gap-9 sm:grid-cols-2">
      <div class="flex flex-col gap-3">
        <div class="flex justify-between text-sm">
          <span id="volume" class="font-medium">Volumen</span>
          <span class="text-muted-foreground tabular-nums">{{ volume() }}%</span>
        </div>
        <mimi-slider
          aria-labelledby="volume"
          [showValue]="showValue()"
          [size]="size()"
          [disabled]="disabled()"
          [format]="percent"
          [(value)]="volume"
        />
      </div>
      <div class="flex flex-col gap-3">
        <div class="mb-6 flex justify-between text-sm">
          <span id="opacity" class="font-medium">Opacidad · burbuja fija</span>
        </div>
        <mimi-slider
          aria-labelledby="opacity"
          showValue="always"
          [size]="size()"
          [disabled]="disabled()"
          [format]="percent"
          [(value)]="opacity"
        />
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SliderBasicExample {
  readonly size = input<MimiSize>();
  readonly disabled = input(false);
  readonly showValue = input<MimiSliderShowValue>('auto');

  protected readonly volume = signal<MimiSliderValue>(60);
  protected readonly opacity = signal<MimiSliderValue>(80);
  protected readonly percent = (v: number) => `${v}%`;
}
