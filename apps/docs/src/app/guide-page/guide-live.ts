import { Directive, type Type, ViewContainerRef, effect, inject, input } from '@angular/core';

/**
 * Pinta una pieza viva de una guía (`kind: 'live'`). Propia y no `NgComponentOutlet`: esa
 * directiva de `@angular/common` iba a parar al trozo compartido del JS inicial (+2 kB).
 */
@Directive({ selector: 'ng-container[appGuideLive]' })
export class GuideLive {
  readonly appGuideLive = input.required<Type<unknown>>();
  private readonly container = inject(ViewContainerRef);

  constructor() {
    effect(() => {
      const component = this.appGuideLive();
      this.container.clear();
      this.container.createComponent(component);
    });
  }
}
