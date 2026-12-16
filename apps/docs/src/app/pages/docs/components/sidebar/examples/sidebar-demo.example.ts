import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { LucideDynamicIcon, LucideHouse, LucideInbox, LucidePackage } from '@lucide/angular';
import { LucideSettings } from '@lucide/angular';
import { MimiSidebarImports } from '@/components/ui/sidebar';

/** La barra de una aplicación: grupos con título, insignias y el ítem actual; se pliega. */
@Component({
  selector: 'app-sidebar-demo-example',
  imports: [MimiSidebarImports, LucideDynamicIcon],
  template: `
    <div class="flex h-[26rem] w-full overflow-hidden rounded-[var(--mimi-radius-card)] border">
      <mimi-sidebar #bar="mimiSidebar" aria-label="Menú de la app">
        <div mimiSidebarHeader>
          <span class="size-[26px] shrink-0 rounded-[var(--mimi-radius-sm)] bg-primary"></span>
          <button mimiSidebarCollapse></button>
        </div>
        <div mimiSidebarContent>
          @for (group of groups; track group.label) {
            <div mimiSidebarGroup>
              <span mimiSidebarGroupLabel>{{ group.label }}</span>
              @for (item of group.items; track item.label) {
                <button
                  mimiSidebarItem
                  [current]="page() === item.label"
                  (click)="page.set(item.label); bar.close()"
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
      <div class="flex flex-1 flex-col items-start gap-3 p-4 text-sm text-muted-foreground">
        <button [mimiSidebarTrigger]="bar"></button>
        Página: {{ page() }}
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SidebarDemoExample {
  protected readonly page = signal('Inicio');
  protected readonly groups = [
    {
      label: 'General',
      items: [
        { label: 'Inicio', icon: LucideHouse },
        { label: 'Pedidos', icon: LucidePackage, badge: 12 },
        { label: 'Mensajes', icon: LucideInbox, badge: 3 },
      ],
    },
    { label: 'Cuenta', items: [{ label: 'Ajustes', icon: LucideSettings, badge: 0 }] },
  ];
}
