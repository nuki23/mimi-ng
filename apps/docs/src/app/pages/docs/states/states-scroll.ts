import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MimiButton } from '@/components/ui/button';
import { MimiColorInput } from '@/components/ui/color-picker';
import { MimiComboboxImports } from '@/components/ui/combobox';
import { MimiDatePicker } from '@/components/ui/date-picker';
import { MimiDateRangePicker } from '@/components/ui/date-range';
import { MimiDropdownMenuImports } from '@/components/ui/dropdown-menu';
import { MimiSelectImports } from '@/components/ui/select';
import { MimiTooltip } from '@/components/ui/tooltip';

/**
 * La pieza viva de «Paneles en un contenedor con scroll» (Estados): cada panel sigue a su campo
 * y se cierra cuando el campo sale de la vista del recuadro.
 */
@Component({
  selector: 'app-states-scroll',
  imports: [
    MimiButton,
    MimiColorInput,
    MimiComboboxImports,
    MimiDatePicker,
    MimiDateRangePicker,
    MimiDropdownMenuImports,
    MimiSelectImports,
    MimiTooltip,
  ],
  template: `
    <div
      data-test="scroll-box"
      class="h-64 overflow-y-auto rounded-card border bg-background p-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      tabindex="0"
      aria-label="Contenedor con scroll"
    >
      <div class="flex flex-col gap-4 pb-[28rem]">
        <div class="flex flex-wrap items-start gap-3">
          <mimi-select aria-label="Talla (scroll)" data-test="scroll-select" class="w-44">
            <mimi-option value="s">Pequeño</mimi-option>
            <mimi-option value="m">Mediano</mimi-option>
            <mimi-option value="l">Grande</mimi-option>
          </mimi-select>
          <mimi-combobox aria-label="Ciudad (scroll)" data-test="scroll-combobox" class="w-44">
            <mimi-option value="lima">Lima</mimi-option>
            <mimi-option value="quito">Quito</mimi-option>
          </mimi-combobox>
          <mimi-date-picker aria-label="Fecha (scroll)" data-test="scroll-date" class="w-44" />
          <mimi-date-range-picker
            aria-label="Fechas (scroll)"
            data-test="scroll-range"
            class="w-56"
          />
          <mimi-color-input aria-label="Color (scroll)" data-test="scroll-color" class="w-44" />
        </div>
        <div class="flex flex-wrap items-start gap-3">
          <mimi-dropdown-menu>
            <button mimiBtn variant="outline" mimiDropdownMenuTrigger data-test="scroll-menu">
              Menú
            </button>
            <ng-template mimiDropdownMenuContent>
              <mimi-menu-item>Editar</mimi-menu-item>
              <mimi-menu-item>Duplicar</mimi-menu-item>
            </ng-template>
          </mimi-dropdown-menu>
          <button
            mimiBtn
            variant="outline"
            data-test="scroll-tooltip"
            mimiTooltip="Sigue al botón con el scroll"
          >
            Tooltip
          </button>
        </div>
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StatesScroll {}
