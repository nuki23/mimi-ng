import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';
import { MimiSidebarImports } from '@/components/ui/sidebar';
import { APP_MENU } from './app-menu';

/**
 * En el teléfono, una hoja desde la izquierda que abre `mimiSidebarTrigger`. Aquí, con un
 * `breakpoint` muy alto, para verla así también en una pantalla ancha.
 */
@Component({
  selector: 'app-sidebar-phone-example',
  imports: [MimiSidebarImports, LucideDynamicIcon],
  template: `
    <div class="flex w-full items-center gap-3 rounded-[var(--mimi-radius-card)] border p-3">
      <button [mimiSidebarTrigger]="bar"></button>
      <span class="text-sm font-semibold">Acme · {{ page() }}</span>
      <mimi-sidebar #bar="mimiSidebar" aria-label="Menú de la app" breakpoint="100000">
        <div mimiSidebarContent>
          @for (group of menu; track group.label) {
            <div mimiSidebarGroup>
              <span mimiSidebarGroupLabel>{{ group.label }}</span>
              @for (item of group.items; track item.id) {
                <!-- Un enlace (routerLink) cierra la hoja solo; un botón, con close(). -->
                <button
                  mimiSidebarItem
                  [current]="page() === item.id"
                  (click)="page.set(item.id); bar.close()"
                >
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
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SidebarPhoneExample {
  protected readonly menu = APP_MENU;
  protected readonly page = signal('inicio');
}
