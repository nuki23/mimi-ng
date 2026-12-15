import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import {
  MimiRadioGroupImports,
  type MimiRadioGroupOrientation,
  type MimiRadioGroupVariant,
} from '@/components/ui/radio-group';
import type { MimiSize } from '@/components/ui/utils/size';

// La demo de «Uso»: variante, orientación, tamaño y deshabilitado, desde los controles.
@Component({
  selector: 'app-radio-group-demo-example',
  imports: [MimiRadioGroupImports],
  template: `
    <div class="flex w-full max-w-md flex-col gap-3">
      <mimi-radio-group
        aria-label="Método de envío"
        [(value)]="shipping"
        [variant]="variant()"
        [orientation]="orientation()"
        [size]="size()"
        [disabled]="disabled()"
      >
        <mimi-radio-group-item value="standard">
          Estándar
          <span mimiRadioGroupDescription>De 3 a 5 días hábiles. Gratis.</span>
        </mimi-radio-group-item>
        <mimi-radio-group-item value="express">
          Exprés
          <span mimiRadioGroupDescription>Mañana, antes de las 14:00.</span>
        </mimi-radio-group-item>
        <mimi-radio-group-item value="pickup">
          Retiro en tienda
          <span mimiRadioGroupDescription>Hoy, desde las 18:00.</span>
        </mimi-radio-group-item>
      </mimi-radio-group>
      <p class="text-sm text-muted-foreground">Elegido: {{ shipping() }}</p>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RadioGroupDemoExample {
  readonly variant = input<MimiRadioGroupVariant>('list');
  readonly orientation = input<MimiRadioGroupOrientation>('vertical');
  readonly size = input<MimiSize>();
  readonly disabled = input(false);

  protected readonly shipping = signal('standard');
}
