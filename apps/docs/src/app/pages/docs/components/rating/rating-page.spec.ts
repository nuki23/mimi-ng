import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { examples, PAGE_EXAMPLES_TIMEOUT, settle } from '../../../../code/code-preview.testing';
import { HighlighterService } from '../../../../code/highlighter.service';
import { validateDocPage } from '../../../../doc-page/doc-page.rules';
import { RatingPage } from './rating-page';
import { RATING_PAGE } from './rating.page';

describe('RatingPage', () => {
  it('cumple la plantilla', () => expect(validateDocPage(RATING_PAGE)).toEqual([]));

  it(
    'cada ejemplo corre en Preview, cada Rating tiene nombre y la pestaña Código muestra el archivo real',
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
      const fixture = TestBed.createComponent(RatingPage);
      await settle(fixture);
      const el = fixture.nativeElement as HTMLElement;
      const previews = examples(fixture);
      // La demo y tres ejemplos.
      expect(previews.length).toBe(4);
      // Los textos de las estrellas en español, como las demás páginas con textos propios.
      expect(
        el.querySelector('app-rating-demo-example [role="radio"]')!.getAttribute('aria-label'),
      ).toBe('1 estrella');
      for (const { example, code } of previews) {
        expect(example?.querySelector('mimi-rating')).not.toBeNull();
        expect(code).toContain("from '@/components/ui/rating';");
        expect(code).toMatch(/export class Rating\w+Example/);
      }
      for (const rating of Array.from(el.querySelectorAll('mimi-rating'))) {
        const named =
          rating.getAttribute('aria-label')?.trim() || rating.getAttribute('aria-labelledby');
        expect(named, rating.outerHTML).toBeTruthy();
      }
      // El promedio de solo lectura: una imagen con el valor en su nombre.
      const average = el.querySelector('app-rating-average-example mimi-rating')!;
      expect(average.getAttribute('role')).toBe('img');
      expect(average.getAttribute('aria-label')).toMatch(/^Promedio: 4[.,]5/);
      expect(el.querySelector('h1')!.textContent!.trim()).toBe('Rating');
    },
    PAGE_EXAMPLES_TIMEOUT,
  );
});
