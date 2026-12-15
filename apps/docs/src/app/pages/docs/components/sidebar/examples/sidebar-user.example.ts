import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { LucideChevronsUpDown, LucideDynamicIcon } from '@lucide/angular';
import { MimiAvatarImports } from '@/components/ui/avatar';
import { MimiDropdownMenuImports } from '@/components/ui/dropdown-menu';
import { MimiSidebarImports } from '@/components/ui/sidebar';
import { APP_MENU } from './app-menu';

/** El pie con el usuario: un ítem más, que abre un Dropdown Menu hacia arriba. */
@Component({
  selector: 'app-sidebar-user-example',
  imports: [
    MimiSidebarImports,
    MimiAvatarImports,
    MimiDropdownMenuImports,
    LucideDynamicIcon,
    LucideChevronsUpDown,
  ],
  template: `
    <div class="flex h-[26rem] w-full overflow-hidden rounded-[var(--mimi-radius-card)] border">
      <mimi-sidebar aria-label="Menú de la app">
        <div mimiSidebarContent>
          <div mimiSidebarGroup>
            <span mimiSidebarGroupLabel>General</span>
            @for (item of menu[0].items; track item.id) {
              <button mimiSidebarItem [current]="item.id === 'inicio'">
                <svg [lucideIcon]="item.icon" aria-hidden="true"></svg>
                <span mimiSidebarLabel>{{ item.label }}</span>
              </button>
            }
          </div>
        </div>
        <div mimiSidebarFooter>
          <mimi-dropdown-menu side="top" align="start" class="w-52">
            <button mimiSidebarItem mimiDropdownMenuTrigger class="h-12" tooltip="Ana Torres">
              <mimi-avatar class="size-[30px] text-[11px]">
                <mimi-avatar-fallback>AT</mimi-avatar-fallback>
              </mimi-avatar>
              <span mimiSidebarLabel class="flex flex-col leading-tight">
                <span class="font-medium">Ana Torres</span>
                <span class="text-xs text-muted-foreground">Administradora</span>
              </span>
              <svg lucideChevronsUpDown aria-hidden="true"></svg>
            </button>
            <ng-template mimiDropdownMenuContent>
              <mimi-menu-item (selected)="last.set('Perfil')">Perfil</mimi-menu-item>
              <mimi-menu-item (selected)="last.set('Facturación')">Facturación</mimi-menu-item>
              <mimi-menu-item (selected)="last.set('Cerrar sesión')">Cerrar sesión</mimi-menu-item>
            </ng-template>
          </mimi-dropdown-menu>
        </div>
      </mimi-sidebar>
      <div class="flex-1 p-4 text-sm text-muted-foreground">Elegiste: {{ last() ?? '—' }}</div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SidebarUserExample {
  protected readonly menu = APP_MENU;
  protected readonly last = signal<string | null>(null);
}
