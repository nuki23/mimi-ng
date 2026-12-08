import {
  ChangeDetectionStrategy,
  Component,
  ViewContainerRef,
  computed,
  effect,
  input,
  viewChild,
} from '@angular/core';
import { trimCode } from '../code/code-block';
import type { DocExample } from '../doc-page/doc-page.types';
import { FoldedCode } from './folded-code';

/**
 * Un ejemplo de las páginas nuevas (1.0-20): la vista previa en una tarjeta plana y, debajo, su
 * código plegado. El ejemplo se crea con `ViewContainerRef` por lo mismo que `app-doc-example`.
 * Los ejemplos que no fijan tamaño siguen el tamaño del sitio (heredado de `<html>`).
 */
@Component({
  selector: 'app-example-card',
  imports: [FoldedCode],
  template: `
    <div class="overflow-hidden rounded-card border bg-card" data-slot="example">
      <div
        data-slot="example-preview"
        class="flex flex-wrap items-center justify-center gap-2.5 px-6 py-9"
        [class.min-h-45]="!large()"
        [class.min-h-75]="large()"
      >
        <ng-container #host />
      </div>
      <div class="border-t">
        <app-folded-code [code]="code()" />
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExampleCard {
  readonly example = input.required<DocExample>();
  /** La vista previa grande de «Uso». */
  readonly large = input(false);

  /** El código: el archivo, o todos con su nombre si el ejemplo tiene varios. */
  protected readonly code = computed(() => {
    const files = this.example().files ?? [];
    return files.length
      ? files.map((file) => `// ${file.name}\n${trimCode(file.code)}`).join('\n\n')
      : this.example().source;
  });

  private readonly host = viewChild.required('host', { read: ViewContainerRef });

  constructor() {
    effect(() => {
      const host = this.host();
      host.clear();
      host.createComponent(this.example().component);
    });
  }
}
