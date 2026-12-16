import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { examples, PAGE_EXAMPLES_TIMEOUT, settle } from '../../../../code/code-preview.testing';
import { HighlighterService } from '../../../../code/highlighter.service';
import { validateDocPage } from '../../../../doc-page/doc-page.rules';
import { EmptyPage } from './empty-page';
import { EMPTY_PAGE } from './empty.page';

describe('EmptyPage', () => {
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
    const fixture = TestBed.createComponent(EmptyPage);
    await settle(fixture);
    return { fixture, el: fixture.nativeElement as HTMLElement };
  }

  it('cumple la plantilla', () => expect(validateDocPage(EMPTY_PAGE)).toEqual([]));

  it(
    'cada ejemplo corre en Preview y su pestaña Código muestra el archivo real',
    async () => {
      const { fixture, el } = await setup();
      const previews = examples(fixture);
      // La demo y seis ejemplos.
      expect(previews.length).toBe(7);
      for (const { example, code } of previews) {
        expect(example?.querySelector('mimi-empty')).not.toBeNull();
        expect(code).toContain("from '@/components/ui/empty';");
        expect(code).toMatch(/export class Empty\w+Example/);
      }
      expect(el.querySelector('h1')!.textContent!.trim()).toBe('Empty');
    },
    PAGE_EXAMPLES_TIMEOUT,
  );

  it('si la acción quita el vacío, el foco pasa al contenido nuevo (M.45)', async () => {
    const { fixture, el } = await setup();
    document.body.appendChild(el);
    const act = async (name: string) => {
      const { example } = examples(fixture).find(({ code }) => code.includes(name))!;
      const button = example!.querySelector<HTMLButtonElement>('[mimiEmptyActions] button')!;
      button.focus();
      button.click();
      await settle(fixture);
      expect(button.isConnected).toBe(false);
      return example!;
    };
    const search = await act('EmptySearchExample');
    expect(document.activeElement).toBe(search.querySelector('input'));
    const table = await act('EmptyTableExample');
    expect(document.activeElement).toBe(table.querySelector('table'));
    el.remove();
  });

  it('la búsqueda sin resultados vive en una región role="status" que siempre existe', async () => {
    const { fixture } = await setup();
    const search = examples(fixture).find(({ code }) => code.includes('EmptySearchExample'))!;
    const status = search.example!.querySelector('[role="status"]')!;
    expect(status.querySelector('mimi-empty')).not.toBeNull();
    // La tabla vacía: el estado va en la fila del @empty, con colspan.
    const table = examples(fixture).find(({ code }) => code.includes('EmptyTableExample'))!;
    expect(table.example!.querySelector('td[colspan="2"] mimi-empty')).not.toBeNull();
  });
});
