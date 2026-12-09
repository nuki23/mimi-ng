import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { EmptyEscape, SectionMenu } from './section-menu';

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
          groups: { items: { label: string; keywords?: string[]; shortcut?: string[] }[] }[];
        };
      }
    ).current().groups;
    const items = groups.flatMap((g) => g.items);
    const login = items.find((i) => i.label === 'Inicio de sesión')!;
    expect(login.shortcut).toEqual(['Actual']);
    expect(login.keywords).toEqual(['login-01']);
    expect(items.filter((i) => i.shortcut).length).toBe(1);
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

@Component({
  imports: [EmptyEscape],
  template: `<div (appEmptyEscape)="closed = closed + 1">
    <input [value]="value" /><button (keydown)="bubbled = bubbled + 1">x</button>
  </div>`,
})
class EscapeHost {
  value = '';
  closed = 0;
  bubbled = 0;
}

describe('EmptyEscape (Escape cierra la hoja del desplegable)', () => {
  function press(el: Element) {
    el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  }

  it('cierra con el filtro vacío y fuera del campo; con texto, deja que Command lo borre', async () => {
    const fixture = TestBed.createComponent(EscapeHost);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const host = fixture.componentInstance;
    press(el.querySelector('input')!);
    expect(host.closed).toBe(1);
    // Capturado antes de llegar al elemento: el resto no lo ve.
    press(el.querySelector('button')!);
    expect(host.closed).toBe(2);
    expect(host.bubbled).toBe(0);
    el.querySelector('input')!.value = 'tool';
    press(el.querySelector('input')!);
    expect(host.closed).toBe(2);
  });
});
