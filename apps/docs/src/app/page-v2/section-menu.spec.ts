import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { COMPONENTS_STYLES_WAIT_MS } from '../core/components-styles';
import { SectionMenu } from './section-menu';

describe('SectionMenu (desplegable del teléfono, 08/12/2026)', () => {
  // jsdom no carga hojas: sin esperar a la de los componentes (M.55).
  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: COMPONENTS_STYLES_WAIT_MS, useValue: 0 }],
    }),
  );

  async function render(path: string) {
    const fixture = TestBed.createComponent(SectionMenu);
    fixture.componentRef.setInput('path', path);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  const trigger = (el: HTMLElement) => el.querySelector<HTMLElement>('[data-slot="section-menu"]');

  it('dice la sección y la página, y su nombre empieza por lo visible', async () => {
    const el = await render('/docs/components/button');
    expect(trigger(el)!.textContent?.trim()).toBe('Componentes · Button');
    expect(trigger(el)!.getAttribute('aria-label')).toBe('Componentes · Button. Ir a otra página');
    expect(trigger(el)!.getAttribute('aria-haspopup')).toBe('dialog');
    expect(trigger(el)!.getAttribute('aria-expanded')).toBe('false');
  });

  it('la lista es la de la sección, con la página actual marcada y los Blocks por su id', async () => {
    const fixture = TestBed.createComponent(SectionMenu);
    fixture.componentRef.setInput('path', '/docs/blocks/login-01');
    await fixture.whenStable();
    const groups = (
      fixture.componentInstance as unknown as {
        current(): {
          groups: {
            items: { label: string; keywords?: string[]; shortcut?: string[]; current?: string }[];
          }[];
        };
      }
    ).current().groups;
    const items = groups.flatMap((g) => g.items);
    const login = items.find((i) => i.label === 'Inicio de sesión')!;
    // M.36: la marca es `current` de Command (aria-current="page"), no un atajo con texto.
    expect(login.current).toBe('page');
    expect(login.keywords).toEqual(['login-01']);
    expect(items.filter((i) => i.current).length).toBe(1);
    expect(items.filter((i) => i.shortcut).length).toBe(0);
  });

  it('Escape con el filtro vacío cierra la hoja (salida `escape` de Command, M.36)', async () => {
    const fixture = TestBed.createComponent(SectionMenu);
    fixture.componentRef.setInput('path', '/docs/components/button');
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    trigger(el)!.click();
    await fixture.whenStable();
    const field = document.querySelector<HTMLInputElement>('[data-slot="section-filter"] input')!;
    expect(field).not.toBeNull();
    expect(trigger(el)!.getAttribute('aria-expanded')).toBe('true');
    field.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }),
    );
    await fixture.whenStable();
    expect(trigger(el)!.getAttribute('aria-expanded')).toBe('false');
  });

  it('Blocks con su nombre y guías como «Docs»', async () => {
    expect(trigger(await render('/docs/blocks/login-01'))!.textContent?.trim()).toBe(
      'Blocks · Inicio de sesión',
    );
    expect(trigger(await render('/docs/installation#cli'))!.textContent?.trim()).toBe(
      'Docs · Instalación',
    );
  });

  it('una ruta fuera del menú no pinta nada', async () => {
    expect(trigger(await render('/dev/tokens'))).toBeNull();
  });
});
