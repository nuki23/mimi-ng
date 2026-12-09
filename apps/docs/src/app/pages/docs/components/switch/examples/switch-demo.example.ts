import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import { MimiSwitch } from '@/components/ui/switch';
import type { MimiSize } from '@/components/ui/utils/size';

// La demo de «Uso»: `size` y `disabled` los cambian los controles de la página.
@Component({
  selector: 'app-switch-demo-example',
  imports: [MimiSwitch],
  template: `
    <div class="flex flex-col gap-4">
      <mimi-switch [(checked)]="airplane" [size]="size()" [disabled]="disabled()">
        Modo avión
      </mimi-switch>
      <mimi-switch [(checked)]="wifi" [size]="size()" [disabled]="disabled() || airplane()">
        Wifi
      </mimi-switch>
      <p class="text-sm text-muted-foreground">
        @if (airplane()) {
          Sin conexión: el modo avión apaga el wifi.
        } @else {
          Wifi {{ wifi() ? 'encendido' : 'apagado' }}.
        }
      </p>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SwitchDemoExample {
  readonly size = input<MimiSize>();
  readonly disabled = input(false);

  protected readonly airplane = signal(false);
  protected readonly wifi = signal(true);
}
