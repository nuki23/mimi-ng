import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MimiInput } from '@/components/ui/input';
import type { MimiInputSize } from '@/components/ui/input';

// La demo de «Uso»: `size` y `disabled` los cambian los controles de la página.
@Component({
  selector: 'app-input-basic-example',
  imports: [MimiInput],
  template: `
    <div class="flex w-full max-w-80 flex-col gap-1.5">
      <label for="email" class="text-sm font-medium">Correo</label>
      <input
        mimiInput
        id="email"
        type="email"
        placeholder="tu@correo.com"
        [size]="size()"
        [disabled]="disabled()"
      />
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InputBasicExample {
  readonly size = input<MimiInputSize>();
  readonly disabled = input(false);
}
