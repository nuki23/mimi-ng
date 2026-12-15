import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { examples, PAGE_EXAMPLES_TIMEOUT, settle } from '../../../../code/code-preview.testing';
import { HighlighterService } from '../../../../code/highlighter.service';
import { validateDocPage } from '../../../../doc-page/doc-page.rules';
import { ButtonGroupPage } from './button-group-page';
import { BUTTON_GROUP_PAGE } from './button-group.page';

describe('ButtonGroupPage', () => {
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
    const fixture = TestBed.createComponent(ButtonGroupPage);
    await settle(fixture);
    return { fixture, el: fixture.nativeElement as HTMLElement };
  }

  it('cumple la plantilla', () => expect(validateDocPage(BUTTON_GROUP_PAGE)).toEqual([]));

  it(
    'cada ejemplo corre en Preview y su pestaña Código muestra el archivo real',
    async () => {
      const { fixture, el } = await setup();
      const previews = examples(fixture);
      // La demo y cinco ejemplos.
      expect(previews.length).toBe(6);
      for (const { example, code } of previews) {
        const groups = example!.querySelectorAll('[mimibuttongroup]');
        expect(groups.length).toBeGreaterThan(0);
        // Cada grupo con su nombre.
        for (const group of Array.from(groups)) {
          expect(group.getAttribute('role')).toBe('group');
          expect(group.getAttribute('aria-label')?.trim()).toBeTruthy();
        }
        expect(code).toContain("from '@/components/ui/button-group';");
        expect(code).toMatch(/export class ButtonGroup\w+Example/);
      }
      expect(el.querySelector('h1')!.textContent!.trim()).toBe('Button Group');
    },
    PAGE_EXAMPLES_TIMEOUT,
  );

  it('el botón con menú: el disparador está dentro del grupo, junto a la acción', async () => {
    const { fixture } = await setup();
    const split = examples(fixture).find(({ code }) => code.includes('ButtonGroupSplitExample'))!;
    const group = split.example!.querySelector('[mimibuttongroup]')!;
    const trigger = group.querySelector('[aria-haspopup="menu"]')!;
    expect(trigger.getAttribute('aria-label')).toBeTruthy();
    expect(group.querySelectorAll('button').length).toBe(2);
  });
});
