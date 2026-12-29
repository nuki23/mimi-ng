import { ChangeDetectionStrategy, Component, type Type, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { MimiButton } from '@/components/ui/button';
import { MimiDialogImports } from '@/components/ui/dialog';
import { MimiFormFieldImports } from '@/components/ui/form-field';
import { MimiInput } from '@/components/ui/input';
import { MimiBlock, injectMimiLoading } from '@/components/ui/loading';
import { MimiNumberInput } from '@/components/ui/number-input';
import { MimiPopoverImports } from '@/components/ui/popover';
import { MimiRadioGroupImports } from '@/components/ui/radio-group';
import { MimiRating } from '@/components/ui/rating';
import { MimiSelectImports } from '@/components/ui/select';
import { MimiSlider } from '@/components/ui/slider';
import { injectMimiToast } from '@/components/ui/toast';
import { MimiTooltip } from '@/components/ui/tooltip';
import { MimiSizeScope } from '@/components/ui/utils/size';

/*
 * Lo que los ejemplos no muestran: componentes que arrancan abiertos u ocupados, un `size` del
 * contenedor y nombres que salen de otra etiqueta. Cada uno, en `/x/<nombre>`.
 */

@Component({
  selector: 'app-case-size',
  imports: [MimiSizeScope, MimiSelectImports, MimiPopoverImports, MimiTooltip, MimiButton],
  template: `
    <form mimiSize="sm">
      <mimi-select aria-label="País" placeholder="País" [(value)]="country">
        <mimi-option value="pe">Perú</mimi-option>
      </mimi-select>
      <mimi-popover aria-label="Información">
        <button mimiBtn type="button" mimiPopoverTrigger>Abrir</button>
        <ng-template mimiPopoverContent>Hola</ng-template>
      </mimi-popover>
      <button mimiBtn type="button" mimiTooltip="Copiar">Copiar</button>
    </form>
    <p>Después</p>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class SizeCase {
  protected readonly country = signal<string | null>('pe');
}

@Component({
  selector: 'app-case-names',
  imports: [
    MimiFormFieldImports,
    MimiNumberInput,
    MimiRadioGroupImports,
    MimiRating,
    MimiSlider,
    MimiTooltip,
  ],
  template: `
    <span id="volume">Volumen</span>
    <mimi-slider aria-labelledby="volume" [value]="40" />
    <mimi-slider range aria-labelledby="volume" [value]="[20, 60]" />
    <span id="amount">Cantidad</span>
    <mimi-number-input aria-labelledby="amount" [value]="3" />
    <span id="copy">Copiar el enlace</span>
    <button type="button" aria-labelledby="copy" mimiTooltip="Copiar">C</button>
    <mimi-form-field label="Servicio"><mimi-rating [value]="4" /></mimi-form-field>
    <mimi-form-field label="Envío">
      <mimi-radio-group value="a">
        <mimi-radio-group-item value="a">Normal</mimi-radio-group-item>
      </mimi-radio-group>
    </mimi-form-field>
    <p>Después</p>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class NamesCase {}

@Component({
  selector: 'app-case-busy',
  imports: [MimiBlock, MimiButton],
  template: `
    <div [mimiBlock]="true" [mimiBlockDelay]="0">
      <p>Contenido ocupado</p>
      <button mimiBtn type="button">Guardar</button>
    </div>
    <button mimiBtn type="button" [loading]="true">Enviar</button>
    <p>Después</p>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class BusyCase {}

@Component({
  selector: 'app-case-dialog',
  imports: [MimiDialogImports, MimiButton],
  template: `
    <mimi-dialog [(open)]="open" aria-label="Aviso">
      <button mimiBtn type="button" mimiDialogTrigger>Abrir</button>
      <ng-template mimiDialogContent><p>Contenido</p></ng-template>
    </mimi-dialog>
    <p>Después</p>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class DialogCase {
  protected readonly open = signal(true);
}

@Component({
  selector: 'app-case-services',
  template: '<p>Después</p>',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class ServicesCase {
  private readonly toast = injectMimiToast();
  private readonly loading = injectMimiLoading();

  constructor() {
    this.toast.success('Hola desde el constructor');
    this.loading.show('Cargando', { delay: 0 });
  }
}

@Component({
  selector: 'app-case-touched',
  imports: [MimiFormFieldImports, MimiInput, ReactiveFormsModule],
  template: `
    <mimi-form-field label="Correo">
      <input mimiInput [formControl]="email" />
    </mimi-form-field>
    <p>Después</p>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class TouchedCase {
  protected readonly email = new FormControl('', Validators.required);

  constructor() {
    this.email.markAsTouched();
  }
}

export const CASES: Record<string, Type<unknown>> = {
  size: SizeCase,
  names: NamesCase,
  busy: BusyCase,
  dialog: DialogCase,
  services: ServicesCase,
  touched: TouchedCase,
};
