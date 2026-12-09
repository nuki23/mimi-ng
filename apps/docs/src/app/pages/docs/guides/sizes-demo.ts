import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MimiAvatarImports } from '@/components/ui/avatar';
import { MimiBadge } from '@/components/ui/badge';
import { MimiButton } from '@/components/ui/button';
import { MimiInput } from '@/components/ui/input';
import { MimiSwitch } from '@/components/ui/switch';
import { MimiSizeScope } from '@/components/ui/utils/size';

/**
 * La pieza viva de Tamaños («En vivo»): los mismos controles en los tres tamaños, pedidos en el
 * contenedor (`mimiSize`), no en cada control.
 */
@Component({
  selector: 'app-sizes-demo',
  imports: [MimiSizeScope, MimiButton, MimiInput, MimiBadge, MimiAvatarImports, MimiSwitch],
  template: `
    <div class="flex flex-col gap-4 rounded-card border bg-card p-5">
      @for (size of sizes; track size) {
        <div
          class="flex flex-wrap items-center gap-3"
          [mimiSize]="size"
          [attr.data-test]="'demo-' + size"
        >
          <span class="w-8 font-mono text-[0.8125rem] text-muted-foreground">{{ size }}</span>
          <button mimiBtn>Guardar</button>
          <input mimiInput class="w-40" aria-label="Nombre" placeholder="Nombre" />
          <mimi-switch>Avisos</mimi-switch>
          <span mimiBadge tone="primary">Nuevo</span>
          <mimi-avatar>
            <mimi-avatar-fallback label="Ana Torres">AT</mimi-avatar-fallback>
          </mimi-avatar>
        </div>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SizesDemo {
  protected readonly sizes = ['sm', 'md', 'lg'] as const;
}
