import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MimiDropdownMenuImports } from '@/components/ui/dropdown-menu';

/*
 * Las piezas del menú que comparten Dropdown Menu y Context Menu (N 80), a través del primero: los
 * submenús en la hoja se prueban en `dropdown-menu-sheet.spec.ts`.
 */

@Component({
  imports: [MimiDropdownMenuImports],
  template: `
    <mimi-dropdown-menu [(open)]="open">
      <button data-test="trigger" mimiDropdownMenuTrigger>Archivo</button>
      <ng-template mimiDropdownMenuContent>
        <mimi-menu-item>Abrir</mimi-menu-item>
        <mimi-menu-item textValue="Duplicar"><b>2×</b> Copia</mimi-menu-item>
        <mimi-menu-radio-group [(value)]="order" aria-label="Orden">
          <mimi-menu-radio-item value="name">Nombre</mimi-menu-radio-item>
          <mimi-menu-radio-item value="size" [disabled]="true">Peso</mimi-menu-radio-item>
          <mimi-menu-radio-item value="date">Fecha</mimi-menu-radio-item>
        </mimi-menu-radio-group>
        <mimi-menu-sub>
          <mimi-menu-sub-trigger textValue="Zurich" [disabled]="off()"
            >Enviar</mimi-menu-sub-trigger
          >
          <ng-template mimiMenuSubContent>
            <mimi-menu-item>Por correo</mimi-menu-item>
            <mimi-menu-sub>
              <mimi-menu-sub-trigger>Más</mimi-menu-sub-trigger>
              <ng-template mimiMenuSubContent>
                <mimi-menu-item (selected)="picked.set('fax')">Por fax</mimi-menu-item>
              </ng-template>
            </mimi-menu-sub>
          </ng-template>
        </mimi-menu-sub>
      </ng-template>
    </mimi-dropdown-menu>
  `,
})
class Host {
  readonly open = signal(false);
  readonly off = signal(false);
  readonly order = signal('name');
  readonly picked = signal('');
}

describe('piezas del menú', { timeout: 20_000 }, () => {
  async function setup(off = false) {
    const fixture = TestBed.createComponent(Host);
    const host = fixture.componentInstance;
    host.off.set(off);
    document.body.appendChild(fixture.nativeElement);
    const settle = async () => {
      for (let i = 0; i < 2; i++) {
        await new Promise((done) => setTimeout(done));
        await fixture.whenStable();
      }
    };
    await settle();
    document.querySelector<HTMLElement>('[data-test="trigger"]')!.click();
    await settle();
    const item = (text: string) =>
      Array.from(document.querySelectorAll<HTMLElement>('[role^="menuitem"]')).find((el) =>
        el.textContent?.includes(text),
      )!;
    const press = async (key: string, init: KeyboardEventInit = {}) => {
      const event = new KeyboardEvent('keydown', {
        key,
        bubbles: true,
        cancelable: true,
        ...init,
      });
      document.activeElement!.dispatchEvent(event);
      await settle();
    };
    const focused = () => document.activeElement?.textContent?.trim() ?? '';
    return { host, item, press, focused, settle };
  }

  afterEach(() => {
    document.querySelectorAll('.cdk-overlay-container').forEach((el) => el.remove());
    document.querySelectorAll('[ng-version]').forEach((el) => el.remove());
  });

  it('un submenú deshabilitado no se abre, ni con → ni con un clic', async () => {
    const { host, item, press, settle } = await setup(true);
    const trigger = item('Enviar');
    expect(trigger.getAttribute('aria-disabled')).toBe('true');
    expect(trigger.hasAttribute('data-disabled')).toBe(true);
    trigger.focus();
    await press('ArrowRight');
    trigger.click();
    await settle();
    expect(trigger.getAttribute('aria-expanded')).not.toBe('true');
    expect(host.open()).toBe(true);
  });

  it('un submenú dentro de otro: → entra, ← vuelve a su ítem y elegir cierra todo', async () => {
    const { host, item, press, focused } = await setup();
    item('Enviar').focus();
    await press('ArrowRight');
    expect(focused()).toBe('Por correo');
    await press('ArrowDown');
    await press('ArrowRight');
    expect(focused()).toBe('Por fax');
    await press('ArrowLeft');
    expect(focused()).toContain('Más');
    await press('ArrowRight');
    await press('Enter');
    expect(host.picked()).toBe('fax');
    expect(host.open()).toBe(false);
  });

  it('Escape con Ctrl, Alt o Cmd no cierra: es un atajo de otro; solo, sí', async () => {
    const { host, press } = await setup();
    for (const init of [{ ctrlKey: true }, { altKey: true }, { metaKey: true }]) {
      await press('Escape', init);
      expect(host.open(), JSON.stringify(init)).toBe(true);
    }
    await press('Escape');
    expect(host.open()).toBe(false);
  });

  it('textValue es lo que encuentra la búsqueda por letra, en un ítem y en un submenú', async () => {
    const { focused } = await setup();
    vi.useFakeTimers();
    const type = async (key: string) => {
      const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
      document.activeElement!.dispatchEvent(event);
      // Pasada la búsqueda (medio segundo), la letra siguiente empieza otra.
      await vi.advanceTimersByTimeAsync(600);
    };
    await type('d');
    expect(focused()).toContain('Copia');
    await type('z');
    expect(focused()).toContain('Enviar');
  });

  it('radio: uno solo marcado, el deshabilitado no se elige y las flechas no cambian el valor', async () => {
    const { host, item, press, settle } = await setup();
    const checked = () =>
      ['Nombre', 'Peso', 'Fecha'].filter((t) => item(t).getAttribute('aria-checked') === 'true');
    expect(checked()).toEqual(['Nombre']);
    item('Peso').click();
    await settle();
    expect(host.order()).toBe('name');
    expect(host.open()).toBe(true);
    item('Nombre').focus();
    await press('ArrowDown');
    expect(host.order()).toBe('name');
    item('Fecha').click();
    await settle();
    expect(host.order()).toBe('date');
    expect(host.open()).toBe(false);
  });
});
