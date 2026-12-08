import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MimiTextarea } from '@/components/ui/textarea';
import type { MimiSize } from '@/components/ui/utils/size';

// La demo de «Uso»: `size` y `disabled` los cambian los controles de la página.
@Component({
  selector: 'app-textarea-basic-example',
  imports: [MimiTextarea],
  template: `
    <div class="flex w-80 flex-col gap-1.5">
      <label for="message" class="text-sm font-medium">Mensaje</label>
      <textarea
        mimiTextarea
        id="message"
        rows="3"
        placeholder="Cuéntanos más…"
        [size]="size()"
        [disabled]="disabled()"
      ></textarea>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TextareaBasicExample {
  readonly size = input<MimiSize>();
  readonly disabled = input(false);
}
