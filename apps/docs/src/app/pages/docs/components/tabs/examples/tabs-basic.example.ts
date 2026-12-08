import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import { MimiTabsImports } from '@/components/ui/tabs';
import type { MimiTabsVariant } from '@/components/ui/tabs';
import type { MimiSize } from '@/components/ui/utils/size';

// La demo de «Uso»: `variant`, `orientation` y `size` los cambian los controles de la página.
@Component({
  selector: 'app-tabs-basic-example',
  imports: [MimiTabsImports],
  template: `
    <div class="w-full">
      <mimi-tabs
        [(value)]="section"
        aria-label="Secciones de la cuenta"
        [variant]="variant()"
        [orientation]="orientation()"
        [size]="size()"
      >
        <ng-template mimiTab="account" label="Cuenta">
          <p class="text-sm text-muted-foreground">Nombre, correo y foto de perfil.</p>
        </ng-template>
        <ng-template mimiTab="security" label="Seguridad">
          <p class="text-sm text-muted-foreground">
            Contraseña, verificación en dos pasos y sesiones activas.
          </p>
        </ng-template>
        <ng-template mimiTab="notifications" label="Notificaciones" [count]="3">
          <p class="text-sm text-muted-foreground">Tienes 3 avisos sin leer de este proyecto.</p>
        </ng-template>
        <ng-template mimiTab="billing" label="Facturación">
          <p class="text-sm text-muted-foreground">
            Plan Equipo · próxima factura el 1 de noviembre.
          </p>
        </ng-template>
      </mimi-tabs>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TabsBasicExample {
  readonly variant = input<MimiTabsVariant>('underline');
  readonly orientation = input<'horizontal' | 'vertical'>('horizontal');
  readonly size = input<MimiSize>();

  protected readonly section = signal('account');
}
