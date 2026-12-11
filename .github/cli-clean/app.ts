// Página de prueba de .github/workflows/cli-clean-projects.yml (5.12): reemplaza el app.ts de un
// proyecto recién creado con `ng new` y usa los componentes que instaló `ng g mimi`. Si la CLI
// copia algo que no compila en un proyecto limpio, `ng build` falla.
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { MimiButton } from '@/components/ui/button';
import { MimiContextMenuImports } from '@/components/ui/context-menu';
import { MimiDropdownMenuImports } from '@/components/ui/dropdown-menu';
import { MimiInput } from '@/components/ui/input';
import { MimiSelectImports } from '@/components/ui/select';

@Component({
  selector: 'app-root',
  imports: [
    MimiSelectImports,
    MimiDropdownMenuImports,
    MimiContextMenuImports,
    MimiButton,
    MimiInput,
  ],
  template: `
    <main class="flex flex-col gap-6 p-4">
      <h1 class="text-lg font-semibold">Proyecto limpio</h1>
      <input mimiInput aria-label="Nombre" placeholder="Nombre" />
      <mimi-select aria-label="Talla" placeholder="Elige una talla" [(value)]="size">
        @for (s of sizes; track s) {
          <mimi-option [value]="s">{{ s }}</mimi-option>
        }
      </mimi-select>
      <mimi-dropdown-menu align="end">
        <button mimiBtn variant="outline" mimiDropdownMenuTrigger>Ver</button>
        <ng-template mimiDropdownMenuContent>
          <mimi-menu-checkbox-item [(checked)]="sidebar">Barra lateral</mimi-menu-checkbox-item>
          <mimi-menu-separator />
          <mimi-menu-item tone="danger">Eliminar</mimi-menu-item>
        </ng-template>
      </mimi-dropdown-menu>
      <mimi-context-menu aria-label="Menú contextual">
        <div mimiContextMenuTrigger tabindex="0" class="rounded-card border border-dashed p-6">
          Clic derecho aquí
        </div>
        <ng-template mimiContextMenuContent>
          <mimi-menu-item>Copiar</mimi-menu-item>
        </ng-template>
      </mimi-context-menu>
    </main>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  protected readonly size = signal<string | null>('M');
  protected readonly sizes = ['S', 'M', 'L'];
  protected readonly sidebar = signal(true);
}
