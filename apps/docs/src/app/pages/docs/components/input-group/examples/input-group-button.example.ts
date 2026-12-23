import { ChangeDetectionStrategy, Component } from '@angular/core';
import { LucideMail, LucideX } from '@lucide/angular';
import { MimiInput } from '@/components/ui/input';
import { MimiInputGroupImports } from '@/components/ui/input-group';

@Component({
  selector: 'app-input-group-button-example',
  imports: [MimiInputGroupImports, MimiInput, LucideMail, LucideX],
  template: `
    <div class="flex w-full max-w-sm flex-col gap-4">
      <div mimiInputGroup>
        <svg lucideMail></svg>
        <input mimiInput type="email" placeholder="ana@example.com" aria-label="Correo" />
        <button mimiInputGroupButton variant="solid">Suscribirme</button>
      </div>
      <div mimiInputGroup>
        <input mimiInput #city value="Medellín" aria-label="Ciudad" />
        <button mimiInputGroupButton aria-label="Borrar la ciudad" (click)="clear(city)">
          <svg lucideX></svg>
        </button>
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InputGroupButtonExample {
  protected clear(input: HTMLInputElement) {
    input.value = '';
    input.focus();
  }
}
