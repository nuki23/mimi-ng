import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MimiInput } from '@/components/ui/input';
import { MimiInputGroupImports } from '@/components/ui/input-group';

@Component({
  selector: 'app-input-group-custom-class-example',
  imports: [MimiInputGroupImports, MimiInput],
  template: `
    <div mimiInputGroup class="max-w-52">
      <input mimiInput class="text-end font-mono" value="120" aria-label="Peso en kilos" />
      <span mimiInputGroupText class="font-mono text-foreground">kg</span>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InputGroupCustomClassExample {}
