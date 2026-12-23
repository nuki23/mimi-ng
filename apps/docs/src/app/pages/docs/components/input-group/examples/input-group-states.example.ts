import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MimiFormError, MimiFormField } from '@/components/ui/form-field';
import { MimiInput } from '@/components/ui/input';
import { MimiInputGroupImports } from '@/components/ui/input-group';

@Component({
  selector: 'app-input-group-states-example',
  imports: [MimiInputGroupImports, MimiInput, MimiFormField, MimiFormError],
  template: `
    <div class="flex w-full max-w-sm flex-col gap-4">
      <mimi-form-field label="Usuario">
        <div mimiInputGroup>
          <span mimiInputGroupText>&#64;</span>
          <input mimiInput value="ana" [showError]="true" />
        </div>
        <mimi-form-error>Ese usuario ya existe.</mimi-form-error>
      </mimi-form-field>
      <div mimiInputGroup>
        <input mimiInput disabled value="PLAN-ANUAL" aria-label="Cupón aplicado" />
        <button mimiInputGroupButton disabled>Aplicar</button>
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InputGroupStatesExample {}
