import {
  ChangeDetectionStrategy,
  Component,
  type ComponentRef,
  ViewContainerRef,
  computed,
  effect,
  inject,
  input,
  linkedSignal,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { LucideSlidersHorizontal } from '@lucide/angular';
import { MimiButton } from '@/components/ui/button';
import { trimCode } from '../code/code-block';
import type { ApiRow, DocExample, DocPlayground } from '../doc-page/doc-page.types';
import { SITE_LOCALE } from '../i18n/locale';
import { injectSiteText } from '../i18n/site-text';
import { FoldedCode } from './folded-code';
import {
  demoValue,
  Playground,
  playgroundCode,
  playgroundControls,
  playgroundInitial,
} from './playground';

let nextId = 0;

/** El código de un ejemplo: el archivo, o todos con su nombre si tiene varios. */
export function exampleFileCode(example: DocExample): string {
  const files = example.files ?? [];
  return files.length
    ? files.map((file) => `// ${file.name}\n${trimCode(file.code)}`).join('\n\n')
    : example.source;
}

/**
 * Un ejemplo de las páginas nuevas (1.0-20): la vista previa en una tarjeta plana y, debajo, su
 * código plegado. El ejemplo se crea con `ViewContainerRef.createComponent`, no con
 * `NgComponentOutlet`: ese viene del módulo común de `@angular/common`, que esbuild movía al JS
 * inicial del sitio (+3,7 kB, medido el 14/11/2026).
 * Los ejemplos que no fijan tamaño siguen el tamaño del sitio (heredado de `<html>`).
 *
 * Con `playground` (la demo de «Uso», D-3): el botón «Opciones del ejemplo» arriba a la derecha
 * abre el panel de controles debajo de la vista previa; la demo recibe los valores como entradas
 * y el código es el de la configuración con los atributos elegidos.
 */
@Component({
  selector: 'app-example-card',
  imports: [FoldedCode, LucideSlidersHorizontal, MimiButton, Playground],
  template: `
    <div class="overflow-hidden rounded-card border bg-card" data-slot="example">
      <div
        data-slot="example-preview"
        class="relative flex flex-wrap items-center justify-center gap-2.5 bg-card px-6 py-9"
        [class.min-h-45]="!large()"
        [class.min-h-75]="large()"
      >
        <!-- Las demos están en español (su código no separa los textos): en /en lo declaran. Una de
             ancho fijo no pasa del de la tarjeta (con la letra al 200 % se cortaba); con :where,
             el max-w de la demo sigue ganando. -->
        <div
          class="contents [:where(&>*,&>*>*)]:max-w-full"
          data-slot="example-demo"
          [attr.lang]="demoLang"
        >
          <ng-container #host />
        </div>
        <!-- Después de la demo en el DOM: con Tab, demo → botón → panel (el panel va debajo). -->
        @if (controls().length) {
          <button
            mimiBtn
            variant="ghost"
            size="icon"
            type="button"
            data-slot="playground-toggle"
            class="absolute top-3 right-3 size-8 mimi-touch"
            [class.bg-muted]="open()"
            [attr.aria-label]="text.toggle"
            [attr.aria-expanded]="open()"
            [attr.aria-controls]="panelId"
            (click)="open.set(!open())"
          >
            <svg lucideSlidersHorizontal aria-hidden="true"></svg>
          </button>
        }
      </div>
      @if (controls().length) {
        <div [id]="panelId" [hidden]="!open()">
          @if (open()) {
            <app-playground [id]="panelId" [controls]="controls()" [(values)]="values" />
          }
        </div>
      }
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
  /** Los controles de la demo y la API de donde salen sus opciones. */
  readonly playground = input<DocPlayground>();
  readonly api = input<readonly ApiRow[]>([]);

  protected readonly text = injectSiteText().playground;
  protected readonly demoLang = inject(SITE_LOCALE) === 'es' ? null : 'es';
  protected readonly panelId = `playground-${nextId++}`;
  protected readonly open = signal(false);
  protected readonly controls = computed(() =>
    playgroundControls(this.playground(), this.api(), this.text.labels),
  );
  protected readonly values = linkedSignal(() =>
    playgroundInitial(this.controls(), this.playground()),
  );

  /** El código: el de los controles, el archivo, o todos con su nombre si tiene varios. */
  protected readonly code = computed(() => {
    const playground = this.playground();
    if (playground && this.controls().length) {
      return playgroundCode(playground, this.controls(), this.values());
    }
    return exampleFileCode(this.example());
  });

  private readonly host = viewChild.required('host', { read: ViewContainerRef });
  private readonly ref = signal<ComponentRef<unknown> | null>(null);

  constructor() {
    effect(() => {
      const host = this.host();
      host.clear();
      this.ref.set(host.createComponent(this.example().component));
    });
    // La demo cambia en vivo: cada control es una entrada de la demo con el mismo nombre.
    effect(() => {
      const ref = this.ref();
      const values = this.values();
      if (!ref || !this.controls().length) return;
      untracked(() => {
        for (const [name, value] of Object.entries(values)) {
          ref.setInput(name, demoValue(value));
        }
      });
    });
  }
}
