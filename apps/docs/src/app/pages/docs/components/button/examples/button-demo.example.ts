import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import { MimiButton } from '@/components/ui/button';
import type { MimiButtonSize, MimiButtonTone, MimiButtonVariant } from '@/components/ui/button';

// La demo de «Uso»: las entradas las cambian los controles de la página (Opciones del ejemplo).
@Component({
  selector: 'app-button-demo-example',
  imports: [MimiButton],
  template: `
    <button
      mimiBtn
      [variant]="variant()"
      [tone]="tone()"
      [size]="size()"
      [disabled]="disabled()"
      [loading]="loading() || saving()"
      (click)="save()"
    >
      Guardar
    </button>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ButtonDemoExample {
  readonly variant = input<MimiButtonVariant>('solid');
  readonly tone = input<MimiButtonTone>();
  readonly size = input<MimiButtonSize>();
  readonly disabled = input(false);
  readonly loading = input(false);

  protected readonly saving = signal(false);

  protected save(): void {
    this.saving.set(true);
    setTimeout(() => this.saving.set(false), 2000);
  }
}
