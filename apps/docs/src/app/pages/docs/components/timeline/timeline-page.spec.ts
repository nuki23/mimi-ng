import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { examples, PAGE_EXAMPLES_TIMEOUT, settle } from '../../../../code/code-preview.testing';
import { HighlighterService } from '../../../../code/highlighter.service';
import { validateDocPage } from '../../../../doc-page/doc-page.rules';
import { TimelinePage } from './timeline-page';
import { TIMELINE_PAGE } from './timeline.page';

describe('TimelinePage', () => {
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
    const fixture = TestBed.createComponent(TimelinePage);
    await settle(fixture);
    return { fixture, el: fixture.nativeElement as HTMLElement };
  }

  it('cumple la plantilla', () => expect(validateDocPage(TIMELINE_PAGE)).toEqual([]));

  it(
    'cada ejemplo corre en Preview y su pestaña Código muestra el archivo real',
    async () => {
      const { fixture, el } = await setup();
      const previews = examples(fixture);
      // La demo y tres ejemplos.
      expect(previews.length).toBe(4);
      for (const { example, code } of previews) {
        // Cada ejemplo es una lista de verdad, con su nombre.
        const list = example!.querySelector('[data-slot="timeline"]')!;
        expect(['OL', 'UL']).toContain(list.tagName);
        expect(list.getAttribute('aria-label')).toBeTruthy();
        expect(code).toContain("from '@/components/ui/timeline';");
        expect(code).toMatch(/export class Timeline\w+Example/);
      }
      expect(el.querySelector('h1')!.textContent!.trim()).toBe('Timeline');
    },
    PAGE_EXAMPLES_TIMEOUT,
  );

  it('el paso que avanza: los botones mueven el paso actual y la región de estado lo dice', async () => {
    const { fixture } = await setup();
    const progress = examples(fixture).find(({ code }) =>
      code.includes('TimelineProgressExample'),
    )!;
    const root = progress.example!;
    const current = () =>
      root.querySelector('[aria-current="step"] [data-slot="title"]')?.textContent?.trim();
    expect(current()).toBe('Verificar el correo');
    const [back, next] = Array.from(root.querySelectorAll('button'));
    next.click();
    await settle(fixture);
    expect(current()).toBe('Elegir un plan');
    expect(root.querySelector('[role="status"]')!.textContent!.trim()).toBe('Paso 3 de 3.');
    next.click();
    await settle(fixture);
    expect(current()).toBeUndefined();
    expect(root.querySelectorAll('[data-status="done"]').length).toBe(3);
    back.click();
    await settle(fixture);
    expect(current()).toBe('Elegir un plan');
  });
});
