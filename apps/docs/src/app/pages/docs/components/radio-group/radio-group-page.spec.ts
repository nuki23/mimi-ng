import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { examples, PAGE_EXAMPLES_TIMEOUT, settle } from '../../../../code/code-preview.testing';
import { HighlighterService } from '../../../../code/highlighter.service';
import { validateDocPage } from '../../../../doc-page/doc-page.rules';
import { RadioGroupPage } from './radio-group-page';
import { RADIO_GROUP_PAGE } from './radio-group.page';

describe('RadioGroupPage', () => {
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
    const fixture = TestBed.createComponent(RadioGroupPage);
    await settle(fixture);
    return { fixture, el: fixture.nativeElement as HTMLElement };
  }

  it('cumple la plantilla', () => expect(validateDocPage(RADIO_GROUP_PAGE)).toEqual([]));

  it(
    'cada ejemplo corre en Preview y su pestaña Código muestra el archivo real',
    async () => {
      const { fixture, el } = await setup();
      const previews = examples(fixture);
      // La demo y cuatro ejemplos.
      expect(previews.length).toBe(5);
      for (const { example, code } of previews) {
        const groups = example!.querySelectorAll('mimi-radio-group');
        expect(groups.length).toBeGreaterThan(0);
        // Cada grupo con su nombre (el suyo o el de la etiqueta de Form Field).
        for (const group of Array.from(groups)) {
          expect(group.getAttribute('role')).toBe('radiogroup');
          const named =
            group.getAttribute('aria-label')?.trim() || group.getAttribute('aria-labelledby');
          expect(named).toBeTruthy();
        }
        expect(code).toContain("from '@/components/ui/radio-group';");
        expect(code).toMatch(/export class RadioGroup\w+Example/);
      }
      expect(el.querySelector('h1')!.textContent!.trim()).toBe('Radio Group');
    },
    PAGE_EXAMPLES_TIMEOUT,
  );

  it('las tarjetas: la elegida con su ícono y su descripción', async () => {
    const { fixture } = await setup();
    const cards = examples(fixture).find(({ code }) => code.includes('RadioGroupCardsExample'))!;
    const checked = cards.example!.querySelector('[role="radio"][aria-checked="true"]')!;
    expect(checked.getAttribute('data-variant')).toBe('card');
    expect(checked.querySelector('[data-slot="icon"]')).not.toBeNull();
    expect(checked.getAttribute('aria-describedby')).toBeTruthy();
  });
});
