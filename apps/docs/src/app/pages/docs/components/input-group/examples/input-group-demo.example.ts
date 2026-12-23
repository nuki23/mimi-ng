import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { LucideCheck, LucideCopy } from '@lucide/angular';
import { MimiInput } from '@/components/ui/input';
import { MimiInputGroupImports } from '@/components/ui/input-group';

@Component({
  selector: 'app-input-group-demo-example',
  imports: [MimiInputGroupImports, MimiInput, LucideCheck, LucideCopy],
  template: `
    <div mimiInputGroup class="max-w-sm">
      <span mimiInputGroupText aria-hidden="true">$</span>
      <input mimiInput readonly aria-label="Comando" [value]="command" />
      <button mimiInputGroupButton (click)="copy()">
        @if (copied()) {
          <svg lucideCheck></svg>Copiado
        } @else {
          <svg lucideCopy></svg>Copiar
        }
      </button>
    </div>
    <span role="status" class="sr-only">{{ copied() ? 'Comando copiado' : '' }}</span>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InputGroupDemoExample {
  protected readonly command = 'ng add @mimi-ng/cli';
  protected readonly copied = signal(false);

  protected async copy() {
    await navigator.clipboard.writeText(this.command);
    this.copied.set(true);
    setTimeout(() => this.copied.set(false), 2000);
  }
}
