import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { SectionMenu } from './section-menu';

describe('SectionMenu (desplegable del teléfono, 08/12/2026)', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [provideRouter([])] }));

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
    expect(trigger(el)!.getAttribute('aria-haspopup')).toBe('menu');
    expect(el.className).toContain('lg:hidden');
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
