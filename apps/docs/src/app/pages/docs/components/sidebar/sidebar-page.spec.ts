import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { examples, PAGE_EXAMPLES_TIMEOUT, settle } from '../../../../code/code-preview.testing';
import { HighlighterService } from '../../../../code/highlighter.service';
import { validateDocPage } from '../../../../doc-page/doc-page.rules';
import { SidebarPage } from './sidebar-page';
import { SIDEBAR_PAGE } from './sidebar.page';

describe('SidebarPage', () => {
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
    const fixture = TestBed.createComponent(SidebarPage);
    document.body.appendChild(fixture.nativeElement);
    await settle(fixture);
    return { fixture, el: fixture.nativeElement as HTMLElement };
  }

  afterEach(() => {
    document.querySelectorAll('.cdk-overlay-container').forEach((el) => el.replaceChildren());
    document.body.querySelectorAll('app-sidebar-page').forEach((el) => el.remove());
  });

  it('cumple la plantilla', () => expect(validateDocPage(SIDEBAR_PAGE)).toEqual([]));

  it(
    'cada ejemplo corre en Preview: una navegación con nombre, sus grupos y un ítem actual',
    async () => {
      const { fixture, el } = await setup();
      const previews = examples(fixture);
      // La demo y tres ejemplos.
      expect(previews.length).toBe(4);
      for (const { example, code } of previews) {
        expect(example!.querySelector('mimi-sidebar')).not.toBeNull();
        expect(code).toContain("from '@/components/ui/sidebar';");
        expect(code).toMatch(/export class Sidebar\w+Example/);
        // Sin correos ni datos personales en los ejemplos.
        expect(code).not.toMatch(/@[a-z]+\.[a-z]+/);
      }
      // En pantalla ancha (jsdom no es un teléfono), la barra se ve en la página.
      const demo = previews[0].example!;
      expect(demo.querySelector('mimi-sidebar')!.getAttribute('role')).toBe('navigation');
      expect(demo.querySelector('mimi-sidebar')!.getAttribute('aria-label')).toBe('Menú de la app');
      expect(demo.querySelectorAll('[role="group"]').length).toBe(2);
      expect(demo.querySelector('[aria-current="page"]')!.textContent).toContain('Inicio');
      expect(el.querySelector('h1')!.textContent!.trim()).toBe('Sidebar');
    },
    PAGE_EXAMPLES_TIMEOUT,
  );

  it('la demo: un ítem pasa a ser el actual y el botón de plegar habla en español', async () => {
    const { fixture } = await setup();
    const demo = examples(fixture)[0].example!;
    const collapse = demo.querySelector<HTMLButtonElement>('button[mimiSidebarCollapse]')!;
    expect(collapse.getAttribute('aria-label')).toBe('Menú lateral');
    expect(collapse.getAttribute('aria-expanded')).toBe('true');
    const pedidos = Array.from(demo.querySelectorAll<HTMLButtonElement>('[mimiSidebarItem]')).find(
      (b) => b.textContent!.includes('Pedidos'),
    )!;
    pedidos.click();
    await settle(fixture);
    expect(pedidos.getAttribute('aria-current')).toBe('page');
    expect(demo.textContent).toContain('Página: Pedidos');
    collapse.click();
    await settle(fixture);
    expect(collapse.getAttribute('aria-label')).toBe('Menú lateral');
    expect(collapse.getAttribute('aria-expanded')).toBe('false');
    expect(demo.querySelector('mimi-sidebar')!.getAttribute('data-state')).toBe('collapsed');
  });

  it('«Como hoja»: el disparador abre la hoja con la navegación y un ítem la cierra', async () => {
    // jsdom no tiene matchMedia: la pantalla «mide» 1280 px, así que solo el breakpoint del
    // ejemplo (100000) la hace hoja.
    const original = window.matchMedia;
    window.matchMedia = ((query: string) => ({
      matches: Number(/max-width: ([\d.]+)px/.exec(query)?.[1] ?? 0) >= 1280,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    })) as unknown as typeof window.matchMedia;
    onTestFinished(() => {
      window.matchMedia = original;
    });
    const { fixture } = await setup();
    const phone = examples(fixture).find(({ code }) => code.includes('SidebarPhoneExample'))!;
    const trigger = phone.example!.querySelector<HTMLButtonElement>(
      'button[aria-haspopup="dialog"]',
    )!;
    expect(trigger.getAttribute('aria-label')).toBe('Abrir el menú');
    trigger.click();
    await settle(fixture);
    const dialog = document.querySelector<HTMLElement>('[role="dialog"]')!;
    expect(dialog.querySelector('[role="navigation"]')!.getAttribute('aria-label')).toBe(
      'Menú de la app',
    );
    dialog.querySelectorAll<HTMLButtonElement>('[mimiSidebarItem]')[1].click();
    await settle(fixture);
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(phone.example!.textContent).toContain('Acme · pedidos');
  });
});
