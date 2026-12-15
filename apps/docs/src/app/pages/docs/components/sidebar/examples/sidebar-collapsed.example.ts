import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';
import { MimiSidebarImports } from '@/components/ui/sidebar';
import { APP_MENU } from './app-menu';

/** Plegada desde el principio: solo los íconos; con Tab o el ratón, su nombre en un tooltip. */
@Component({
  selector: 'app-sidebar-collapsed-example',
  imports: [MimiSidebarImports, LucideDynamicIcon],
  template: `
    <div class="flex h-[26rem] w-full overflow-hidden rounded-[var(--mimi-radius-card)] border">
      <mimi-sidebar aria-label="Menú de la app" [(collapsed)]="collapsed">
        <div mimiSidebarHeader><button mimiSidebarCollapse></button></div>
        <div mimiSidebarContent>
          @for (group of menu; track group.label) {
            <div mimiSidebarGroup>
              <span mimiSidebarGroupLabel>{{ group.label }}</span>
              @for (item of group.items; track item.id) {
                <button mimiSidebarItem [current]="item.id === 'pedidos'">
                  <svg [lucideIcon]="item.icon" aria-hidden="true"></svg>
                  <span mimiSidebarLabel>{{ item.label }}</span>
                  @if (item.badge) {
                    <span mimiSidebarBadge>{{ item.badge }}</span>
                  }
                </button>
              }
            </div>
          }
        </div>
      </mimi-sidebar>
      <p class="m-0 flex-1 p-4 text-sm text-muted-foreground">
        {{ collapsed() ? 'Plegada' : 'Abierta' }}
      </p>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SidebarCollapsedExample {
  protected readonly menu = APP_MENU;
  protected readonly collapsed = signal(true);
}
