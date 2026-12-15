import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MimiButton } from '@/components/ui/button';
import { MimiButtonGroup } from '@/components/ui/button-group';

@Component({
  selector: 'app-button-group-custom-class-example',
  imports: [MimiButtonGroup, MimiButton],
  template: `
    <div class="w-full max-w-sm">
      <!-- A todo el ancho: el grupo con w-full y cada botón con flex-1. -->
      <div mimiButtonGroup aria-label="Responder a la invitación" class="w-full">
        <button mimiBtn variant="outline" class="flex-1">Sí</button>
        <button mimiBtn variant="outline" class="flex-1">Quizás</button>
        <button mimiBtn variant="outline" class="flex-1">No</button>
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ButtonGroupCustomClassExample {}
