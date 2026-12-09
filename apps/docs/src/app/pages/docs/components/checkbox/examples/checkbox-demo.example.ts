import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import { MimiButton } from '@/components/ui/button';
import { MimiCheckbox } from '@/components/ui/checkbox';
import type { MimiSize } from '@/components/ui/utils/size';

// La demo de «Uso»: `size`, `disabled` e `indeterminate` (en la primera casilla) los cambian
// los controles de la página.
@Component({
  selector: 'app-checkbox-demo-example',
  imports: [MimiButton, MimiCheckbox],
  template: `
    <div class="flex flex-col gap-4">
      <mimi-checkbox
        [size]="size()"
        [disabled]="disabled()"
        [indeterminate]="indeterminate()"
        [(checked)]="news"
        >Enviarme novedades por correo</mimi-checkbox
      >
      <mimi-checkbox [size]="size()" [disabled]="disabled()" [(checked)]="terms">
        Acepto los términos y la política de privacidad
      </mimi-checkbox>
      <button mimiBtn type="button" class="self-start" [disabled]="!terms()">Crear cuenta</button>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CheckboxDemoExample {
  readonly size = input<MimiSize>();
  readonly disabled = input(false);
  readonly indeterminate = input(false);

  protected readonly news = signal(true);
  protected readonly terms = signal(false);
}
