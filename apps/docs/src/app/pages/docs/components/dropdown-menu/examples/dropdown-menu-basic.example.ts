import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import { MimiButton } from '@/components/ui/button';
import { MimiDropdownMenuImports } from '@/components/ui/dropdown-menu';
import type { MimiDropdownMenuAlign, MimiDropdownMenuSide } from '@/components/ui/dropdown-menu';
import type { MimiSize } from '@/components/ui/utils/size';

// La demo de «Uso»: `side`, `align` y `size` los cambian los controles de la página.
@Component({
  selector: 'app-dropdown-menu-basic-example',
  imports: [MimiDropdownMenuImports, MimiButton],
  template: `
    <div class="flex flex-col items-start gap-3">
      <mimi-dropdown-menu class="w-52" [side]="side()" [align]="align()" [size]="size()">
        <button mimiBtn variant="outline" mimiDropdownMenuTrigger>Opciones</button>
        <ng-template mimiDropdownMenuContent>
          <mimi-menu-item (selected)="last.set('Editar')">Editar</mimi-menu-item>
          <mimi-menu-item (selected)="last.set('Duplicar')">Duplicar</mimi-menu-item>
          <mimi-menu-item (selected)="last.set('Archivar')">Archivar</mimi-menu-item>
          <mimi-menu-item disabled>Mover a otro equipo</mimi-menu-item>
        </ng-template>
      </mimi-dropdown-menu>
      <p class="text-sm text-muted-foreground">Elegiste: {{ last() ?? '—' }}</p>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DropdownMenuBasicExample {
  readonly side = input<MimiDropdownMenuSide>('bottom');
  readonly align = input<MimiDropdownMenuAlign>('start');
  readonly size = input<MimiSize>();

  protected readonly last = signal<string | null>(null);
}
