import {
  Directive,
  type EmbeddedViewRef,
  Injector,
  type TemplateRef,
  ViewContainerRef,
  booleanAttribute,
  effect,
  inject,
  input,
  untracked,
} from '@angular/core';

/**
 * Pinta una plantilla donde está, con su contexto: `<ng-container [mimiOutlet]="plantilla"
 * [mimiOutletContext]="{ $implicit: fila }" />`. Si cambia el contexto, lo actualiza sin volver a
 * crear la plantilla.
 *
 * Es la única de Mimi (0.13.0: había 14, una por componente). No es `NgTemplateOutlet` porque ese
 * trae 1,7 kB de `@angular/common` a una app que no lo usa (medido con `pnpm weight`).
 *
 * El contexto va escrito en la plantilla: Angular reutiliza ese objeto mientras no cambien sus datos.
 * Uno nuevo en cada detección de cambios la repetiría sin fin (NG0103).
 * @internal No forma parte de la API de Mimi.
 */
@Directive({ selector: '[mimiOutlet]' })
export class MimiOutlet<C = unknown> {
  readonly template = input.required<TemplateRef<C>>({ alias: 'mimiOutlet' });
  readonly context = input<C>(undefined, { alias: 'mimiOutletContext' });
  /** Lo que inyecte el contenido se busca también aquí, no solo donde se escribió la plantilla. */
  readonly here = input(false, { alias: 'mimiOutletHere', transform: booleanAttribute });

  private readonly viewContainer = inject(ViewContainerRef);
  private readonly injector = inject(Injector);
  private view: EmbeddedViewRef<C> | null = null;
  private rendered: TemplateRef<C> | null = null;

  private readonly render = effect(() => {
    const template = this.template();
    const context = this.context();
    const injector = this.here() ? this.injector : undefined;
    untracked(() => {
      if (this.view && this.rendered === template) {
        Object.assign(this.view.context as object, context);
        this.view.markForCheck();
        return;
      }
      this.viewContainer.clear();
      this.rendered = template;
      this.view = this.viewContainer.createEmbeddedView(template, { ...context } as C, {
        injector,
      });
    });
  });
}
