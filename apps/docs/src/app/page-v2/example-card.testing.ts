import type { ComponentFixture } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { FoldedCode } from './folded-code';

/**
 * Los ejemplos de una página nueva (1.0-20), como `examples()` de `code-preview.testing.ts`: la
 * vista previa de cada tarjeta y el código que muestra su código plegado.
 */
export function exampleCards(
  fixture: ComponentFixture<unknown>,
): { example: HTMLElement | null; code: string }[] {
  return fixture.debugElement.queryAll(By.css('[data-slot="example"]')).map((card) => {
    const folded = card.query(By.directive(FoldedCode));
    return {
      example: (card.nativeElement as HTMLElement).querySelector<HTMLElement>(
        '[data-slot="example-preview"]',
      ),
      code: (folded.componentInstance as FoldedCode).code(),
    };
  });
}
