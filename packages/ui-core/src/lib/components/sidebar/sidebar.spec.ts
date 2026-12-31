import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MimiSidebarImports } from './sidebar';
import { MIMI_SIDEBAR_TEXT_ES, provideMimiSidebarText } from './sidebar-texts';

@Component({
  imports: [MimiSidebarImports],
  template: `
    <mimi-sidebar
      #bar="mimiSidebar"
      aria-label="Menú de la app"
      class="mi-barra"
      [(collapsed)]="collapsed"
      [(open)]="open"
    >
      <div mimiSidebarHeader><span>Acme</span><button mimiSidebarCollapse></button></div>
      <div mimiSidebarContent>
        <div mimiSidebarGroup>
          <span mimiSidebarGroupLabel>General</span>
          <a mimiSidebarItem href="#inicio" data-test="inicio" [current]="true">
            <svg data-test="icono"></svg><span mimiSidebarLabel>Inicio</span>
          </a>
          <a mimiSidebarItem href="#pedidos" data-test="pedidos">
            <svg></svg><span mimiSidebarLabel>Pedidos</span><span mimiSidebarBadge>12</span>
          </a>
          <button mimiSidebarItem data-test="ajustes" tooltip="Ajustes de la cuenta">
            <svg></svg><span mimiSidebarLabel>Ajustes</span>
          </button>
        </div>
      </div>
      <div mimiSidebarFooter><span data-test="usuario">Ana</span></div>
    </mimi-sidebar>
    <button data-test="trigger" [mimiSidebarTrigger]="bar"></button>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class Host {
  readonly collapsed = signal(false);
  readonly open = signal(false);
}

describe('MimiSidebar', { timeout: 20_000 }, () => {
  let narrow = false;
  const original = window.matchMedia;
  beforeEach(() => {
    window.matchMedia = ((query: string) => ({
      matches: narrow && query === '(max-width: 767.98px)',
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    })) as unknown as typeof window.matchMedia;
  });
  afterEach(() => {
    window.matchMedia = original;
    narrow = false;
    document.querySelectorAll('.cdk-overlay-container').forEach((c) => (c.innerHTML = ''));
    document.body.querySelectorAll('[ng-version]').forEach((el) => el.remove());
  });

  async function setup(es = false) {
    TestBed.configureTestingModule({
      providers: es ? [provideMimiSidebarText(MIMI_SIDEBAR_TEXT_ES)] : [],
    });
    const fixture = TestBed.createComponent(Host);
    document.body.appendChild(fixture.nativeElement);
    const settle = async () => {
      for (let i = 0; i < 3; i++) {
        fixture.detectChanges();
        await fixture.whenStable();
        await new Promise((resolve) => setTimeout(resolve));
      }
    };
    await settle();
    const root = fixture.nativeElement as HTMLElement;
    const q = <T extends HTMLElement = HTMLElement>(sel: string, from: ParentNode = document) =>
      from.querySelector<T>(sel)!;
    const bar = () => q('mimi-sidebar', root);
    const collapse = () => q<HTMLButtonElement>('button[mimiSidebarCollapse]', root);
    const trigger = () => q<HTMLButtonElement>('[data-test="trigger"]', root);
    return { fixture, host: fixture.componentInstance, root, q, bar, collapse, trigger, settle };
  }

  it('en pantalla ancha: una navegación con nombre, sus grupos nombrados y el ítem actual', async () => {
    const { bar, q } = await setup();
    expect(bar().getAttribute('role')).toBe('navigation');
    expect(bar().getAttribute('aria-label')).toBe('Menú de la app');
    expect(bar().dataset['state']).toBe('expanded');
    expect(bar().classList).toContain('mi-barra');
    const group = q('[mimiSidebarGroup]');
    const label = q('[mimiSidebarGroupLabel]');
    expect(group.getAttribute('role')).toBe('group');
    expect(group.getAttribute('aria-labelledby')).toBe(label.id);
    expect(q('[data-test="inicio"]').getAttribute('aria-current')).toBe('page');
    expect(q('[data-test="pedidos"]').hasAttribute('aria-current')).toBe(false);
    // En el orden de Tab de siempre (patrón de navegación: sin flechas ni tabindex propios).
    expect(q('[data-test="pedidos"]').hasAttribute('tabindex')).toBe(false);
    // El disparador del teléfono no se ve en pantalla ancha.
    expect(q<HTMLButtonElement>('[data-test="trigger"]').hidden).toBe(true);
  });

  it('el botón de plegar: aria-expanded cambia y su nombre no (M.49); plegada, los textos quedan solo para los lectores', async () => {
    const { bar, collapse, host, q, settle } = await setup();
    expect(collapse().getAttribute('aria-expanded')).toBe('true');
    expect(collapse().getAttribute('aria-controls')).toBe(bar().id);
    expect(collapse().getAttribute('aria-label')).toBe('Side menu');
    collapse().click();
    await settle();
    expect(host.collapsed()).toBe(true);
    expect(bar().dataset['state']).toBe('collapsed');
    expect(bar().hasAttribute('data-collapsed')).toBe(true);
    expect(collapse().getAttribute('aria-expanded')).toBe('false');
    expect(collapse().getAttribute('aria-label')).toBe('Side menu');
    for (const sel of ['[mimiSidebarLabel]', '[mimiSidebarGroupLabel]', '[mimiSidebarBadge]'])
      expect(q(sel).classList).toContain('sr-only');
    // El ítem sigue teniendo nombre: su texto está en el DOM.
    expect(q('[data-test="pedidos"]').textContent).toContain('Pedidos');
  });

  it('plegada, el ancho es el de los íconos y vuelve al desplegar', async () => {
    const { bar, collapse, settle } = await setup();
    expect(bar().className).toContain(
      'w-[var(--mimi-sidebar-width,var(--mimi-sidebar-w,14.5rem))]',
    );
    collapse().click();
    await settle();
    expect(bar().className).toContain(
      'w-[var(--mimi-sidebar-width-collapsed,var(--mimi-sidebar-fold-w,3.75rem))]',
    );
    expect(bar().className).toContain('motion-reduce:transition-none');
  });

  it('plegada, cada ítem muestra su nombre en un tooltip con el foco del teclado', async () => {
    const { collapse, q, settle } = await setup();
    collapse().click();
    await settle();
    const item = q<HTMLButtonElement>('[data-test="ajustes"]');
    // Los archivos de prueba comparten la página: otro pudo quitar lo que tenía el foco, y jsdom lo
    // deja en `body`. Aquí se hace siempre; antes fallaba según qué archivo iba delante.
    const gone = document.body.appendChild(document.createElement('input'));
    gone.focus();
    gone.matches(':focus-visible');
    gone.remove();
    // jsdom decide :focus-visible por el último evento de teclado o de ratón (como Tooltip). En
    // `<html>`: si la tecla cae en lo que tenía el foco, no la cuenta.
    document.documentElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab' }));
    // Solo `setTimeout`: con el reloj entero parado, a veces se perdía un pintado de Angular.
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    item.focus();
    expect(document.activeElement, 'el ítem tiene el foco').toBe(item);
    expect(item.matches(':focus-visible'), 'y es del teclado').toBe(true);
    // El retraso de Tooltip (300 ms por defecto).
    await vi.advanceTimersByTimeAsync(400);
    TestBed.tick();
    vi.useRealTimers();
    expect(document.querySelector('[role="tooltip"]'), 'sale tras el retraso').not.toBeNull();
    await settle();
    const tip = document.querySelector('[role="tooltip"]');
    expect(tip?.textContent).toContain('Ajustes de la cuenta');
  });

  it('los ítems se hunden al presionar, como Button', async () => {
    const { q } = await setup();
    expect(q('[data-test="pedidos"]').className).toContain('active:scale-(--mimi-press-scale)');
    expect(q('[data-test="pedidos"]').className).toContain('mimi-transition');
  });

  it('en el teléfono: sin columna; el disparador abre una hoja con la navegación, y un enlace la cierra', async () => {
    narrow = true;
    const { bar, trigger, collapse, host, q, settle } = await setup(true);
    expect(bar().hasAttribute('role')).toBe(false);
    expect(bar().dataset['state']).toBe('closed');
    expect(trigger().hidden).toBe(false);
    // Cerrada, el contenido no está en la página (vive en la hoja).
    expect(collapse()).toBeNull();
    expect(trigger().getAttribute('aria-label')).toBe('Abrir el menú');
    expect(trigger().getAttribute('aria-expanded')).toBe('false');
    // Abre un diálogo: no controla la barra, que en el teléfono queda vacía (M.45).
    expect(trigger().getAttribute('aria-haspopup')).toBe('dialog');
    expect(trigger().hasAttribute('aria-controls')).toBe(false);
    trigger().click();
    await settle();
    expect(host.open()).toBe(true);
    expect(trigger().getAttribute('aria-expanded')).toBe('true');
    const dialog = q('[role="dialog"]');
    expect(dialog).not.toBeNull();
    const nav = q('[role="navigation"]', dialog);
    expect(nav.getAttribute('aria-label')).toBe('Menú de la app');
    // En la hoja, el botón de plegar no se ve: se cierra con su X o con Escape.
    expect(q<HTMLButtonElement>('button[mimiSidebarCollapse]', dialog).hidden).toBe(true);
    // En la hoja se ven los textos aunque esté plegada en escritorio.
    host.collapsed.set(true);
    await settle();
    expect(q('[mimiSidebarLabel]', dialog).classList).not.toContain('sr-only');
    q<HTMLAnchorElement>('[data-test="pedidos"]', dialog).click();
    await settle();
    expect(host.open()).toBe(false);
  });

  it('textos en español con provideMimiSidebarText', async () => {
    const { collapse, settle } = await setup(true);
    expect(collapse().getAttribute('aria-label')).toBe('Menú lateral');
    collapse().click();
    await settle();
    expect(collapse().getAttribute('aria-label')).toBe('Menú lateral');
  });

  it('tus textos de antes, sin `toggle`: el nombre fijo es tu `collapse`, no el inglés', async () => {
    TestBed.configureTestingModule({
      providers: [provideMimiSidebarText({ collapse: 'Plier le menu', expand: 'Déplier le menu' })],
    });
    const { collapse, settle } = await setup();
    expect(collapse().getAttribute('aria-label')).toBe('Plier le menu');
    collapse().click();
    await settle();
    expect(collapse().getAttribute('aria-label')).toBe('Plier le menu');
  });
});
