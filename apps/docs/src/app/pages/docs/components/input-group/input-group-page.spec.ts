import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { examples, PAGE_EXAMPLES_TIMEOUT, settle } from '../../../../code/code-preview.testing';
import { HighlighterService } from '../../../../code/highlighter.service';
import { validateDocPage } from '../../../../doc-page/doc-page.rules';
import { InputGroupPage } from './input-group-page';
import { INPUT_GROUP_PAGE } from './input-group.page';

describe('InputGroupPage', () => {
  it('cumple la plantilla', () => expect(validateDocPage(INPUT_GROUP_PAGE)).toEqual([]));

  it(
    'cada ejemplo corre en Preview y su pestaña Código muestra el archivo real',
    async () => {
      TestBed.configureTestingModule({
        providers: [
          provideRouter([]),
          {
            provide: HighlighterService,
            useValue: { highlight: () => new Promise(() => undefined) },
          },
        ],
      });
      const fixture = TestBed.createComponent(InputGroupPage);
      await settle(fixture);
      const previews = examples(fixture);
      // La demo y cinco ejemplos.
      expect(previews.length).toBe(6);
      for (const { example, code } of previews) {
        const inputs = Array.from(
          example!.querySelectorAll<HTMLInputElement>('[mimiinputgroup] input'),
        );
        expect(inputs.length).toBeGreaterThan(0);
        // Cada campo con su nombre: un aria-label o la etiqueta de Form Field.
        for (const input of inputs) {
          expect(input.getAttribute('aria-label') || input.labels?.length).toBeTruthy();
        }
        expect(code).toContain("from '@/components/ui/input-group';");
        expect(code).toMatch(/export class InputGroup\w+Example/);
      }
      const title = (fixture.nativeElement as HTMLElement).querySelector('h1')!;
      expect(title.textContent!.trim()).toBe('Input Group');
    },
    PAGE_EXAMPLES_TIMEOUT,
  );
});
