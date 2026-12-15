import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MimiRadioGroupImports } from '@/components/ui/radio-group';

@Component({
  selector: 'app-radio-group-states-example',
  imports: [MimiRadioGroupImports],
  template: `
    <div class="flex flex-col gap-6">
      <!-- Una opción deshabilitada: las flechas la saltan. -->
      <mimi-radio-group aria-label="Talla" orientation="horizontal" value="m">
        <mimi-radio-group-item value="s">S</mimi-radio-group-item>
        <mimi-radio-group-item value="m">M</mimi-radio-group-item>
        <mimi-radio-group-item value="l" disabled>L (agotada)</mimi-radio-group-item>
        <mimi-radio-group-item value="xl">XL</mimi-radio-group-item>
      </mimi-radio-group>
      <!-- Todo el grupo: fuera del orden de Tab. -->
      <mimi-radio-group aria-label="Color" orientation="horizontal" value="black" disabled>
        <mimi-radio-group-item value="black">Negro</mimi-radio-group-item>
        <mimi-radio-group-item value="white">Blanco</mimi-radio-group-item>
      </mimi-radio-group>
      <!-- Solo lectura: se enfoca y se lee, pero no cambia. -->
      <mimi-radio-group
        aria-label="Idioma de la cuenta"
        orientation="horizontal"
        value="es"
        readonly
      >
        <mimi-radio-group-item value="es">Español</mimi-radio-group-item>
        <mimi-radio-group-item value="en">Inglés</mimi-radio-group-item>
      </mimi-radio-group>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RadioGroupStatesExample {}
