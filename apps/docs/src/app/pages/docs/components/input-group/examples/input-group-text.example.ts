import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MimiInput } from '@/components/ui/input';
import { MimiInputGroupImports } from '@/components/ui/input-group';

@Component({
  selector: 'app-input-group-text-example',
  imports: [MimiInputGroupImports, MimiInput],
  template: `
    <div class="flex w-full max-w-sm flex-col gap-4">
      <div mimiInputGroup>
        <span mimiInputGroupText>$</span>
        <input mimiInput inputmode="decimal" placeholder="0,00" aria-label="Precio en dólares" />
        <span mimiInputGroupText>USD</span>
      </div>
      <div mimiInputGroup>
        <span mimiInputGroupText variant="filled">https://</span>
        <input mimiInput placeholder="tu-empresa.com" aria-label="Sitio web, sin https" />
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InputGroupTextExample {}
