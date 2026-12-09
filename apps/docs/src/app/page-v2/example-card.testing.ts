import type { DebugElement } from '@angular/core';
import { By } from '@angular/platform-browser';
import { ExampleCard, exampleFileCode } from './example-card';

/** Lo mínimo de un ComponentFixture que usa esta ayuda (sin importar @angular/core/testing). */
interface Fixture {
  debugElement: DebugElement;
}

/**
 * Los ejemplos de una página nueva (1.0-20), como `examples()` de `code-preview.testing.ts`: la
 * vista previa de cada tarjeta y el archivo del ejemplo (el que muestra «Ver código»). En «Uso»
 * con controles (D-3), el código visible es el de los controles; aquí sigue siendo el archivo de
 * la demo, que es lo que estas pruebas comprueban. El código de los controles lo prueba
 * `playground.spec.ts`.
 */
export function exampleCards(fixture: Fixture): { example: HTMLElement | null; code: string }[] {
  return fixture.debugElement.queryAll(By.directive(ExampleCard)).map((card) => ({
    example: (card.nativeElement as HTMLElement).querySelector<HTMLElement>(
      '[data-slot="example-preview"]',
    ),
    code: exampleFileCode((card.componentInstance as ExampleCard).example()),
  }));
}
