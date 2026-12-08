import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MimiAvatarImports } from '@/components/ui/avatar';
import type { MimiSize } from '@/components/ui/utils/size';

// La demo de «Uso»: `size` lo cambian los controles de la página.
@Component({
  selector: 'app-avatar-demo-example',
  imports: [MimiAvatarImports],
  template: `
    <ul class="flex w-full max-w-xs flex-col gap-3 text-sm">
      <li class="flex items-center gap-3">
        <mimi-avatar [size]="size()">
          <img mimiAvatarImage src="/avatars/avatar-1.svg" alt="Lucía Pérez" />
          <mimi-avatar-fallback label="Lucía Pérez">LP</mimi-avatar-fallback>
        </mimi-avatar>
        <div class="flex flex-col">
          <span class="font-medium">Lucía Pérez</span>
          <span class="text-muted-foreground">Diseño</span>
        </div>
      </li>
      <li class="flex items-center gap-3">
        <!-- Sin foto: se ven las iniciales. -->
        <mimi-avatar [size]="size()">
          <mimi-avatar-fallback label="Jorge Ramos">JR</mimi-avatar-fallback>
        </mimi-avatar>
        <div class="flex flex-col">
          <span class="font-medium">Jorge Ramos</span>
          <span class="text-muted-foreground">Desarrollo</span>
        </div>
      </li>
    </ul>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AvatarDemoExample {
  readonly size = input<MimiSize>();
}
