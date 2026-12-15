import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { examples, PAGE_EXAMPLES_TIMEOUT, settle } from '../../../../code/code-preview.testing';
import { HighlighterService } from '../../../../code/highlighter.service';
import { validateDocPage } from '../../../../doc-page/doc-page.rules';
import { ScrollAreaPage } from './scroll-area-page';
import { SCROLL_AREA_PAGE } from './scroll-area.page';

describe('ScrollAreaPage', () => {
  async function setup() {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        {
          provide: HighlighterService,
          useValue: { highlight: () => new Promise(() => undefined) },
        },
      ],
    });
    const fixture = TestBed.createComponent(ScrollAreaPage);
    await settle(fixture);
    return { fixture, el: fixture.nativeElement as HTMLElement };
  }

  it('cumple la plantilla', () => expect(validateDocPage(SCROLL_AREA_PAGE)).toEqual([]));

  it(
    'cada ejemplo corre en Preview, con su zona con nombre, y la pestaña Código muestra el archivo real',
    async () => {
      const { fixture, el } = await setup();
      const previews = examples(fixture);
      // La demo y tres ejemplos.
      expect(previews.length).toBe(4);
      for (const { example, code } of previews) {
        const area = example!.querySelector('[mimiscrollarea]')!;
        expect(area).not.toBeNull();
        // Con nombre, es una región: su foco (cuando desborda) se anuncia con él.
        expect(area.getAttribute('role')).toBe('region');
        expect(area.getAttribute('aria-label')?.trim()).toBeTruthy();
        expect(code).toContain("from '@/components/ui/scroll-area';");
        expect(code).toMatch(/export class ScrollArea\w+Example/);
      }
      expect(el.querySelector('h1')!.textContent!.trim()).toBe('Scroll Area');
    },
    PAGE_EXAMPLES_TIMEOUT,
  );
});
