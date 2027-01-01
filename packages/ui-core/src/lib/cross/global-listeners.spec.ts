import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MimiDataTable } from '@/components/ui/data-table';
import { MimiSelect } from '@/components/ui/select';
import { injectMimiToast } from '@/components/ui/toast';

/*
 * Lo que se escucha en el documento, en la ventana y en `matchMedia` se deja de escuchar al
 * destruir (F 8.14): se podían quitar las tres limpiezas y todo seguía en verde.
 */

@Component({
  imports: [MimiSelect, MimiDataTable],
  template: `
    @switch (kind()) {
      @case ('select') {
        <mimi-select aria-label="País" [options]="options" />
      }
      @case ('table') {
        <mimi-data-table caption="Clientes" [columns]="columns" [data]="rows" />
      }
    }
  `,
})
class Host {
  readonly toast = injectMimiToast();
  readonly kind = signal<'select' | 'table' | 'toast'>('select');
  readonly options = [{ label: 'Chile', value: 'CL' }];
  readonly columns = [{ id: 'name', header: 'Nombre' }];
  readonly rows = [{ id: 1, name: 'Ana' }];
}

describe('escuchas globales', { timeout: 20_000 }, () => {
  /** Las que siguen puestas: dónde y qué. */
  let listening: { target: string; type: string; listener: unknown }[] = [];
  const matchMedia = window.matchMedia;

  beforeEach(() => {
    listening = [];
    const watch = (target: string) => ({
      add: (type: string, listener: unknown) => listening.push({ target, type, listener }),
      remove: (type: string, listener: unknown) => {
        const index = listening.findIndex(
          (entry) => entry.target === target && entry.type === type && entry.listener === listener,
        );
        if (index >= 0) listening.splice(index, 1);
      },
    });
    for (const [name, target] of [
      ['document', document],
      ['window', window],
    ] as const) {
      const { add, remove } = watch(name);
      const events: EventTarget = target;
      const realAdd = events.addEventListener.bind(events);
      const realRemove = events.removeEventListener.bind(events);
      vi.spyOn(events, 'addEventListener').mockImplementation((type, listener, options) => {
        add(type, listener);
        realAdd(type, listener, options);
      });
      vi.spyOn(events, 'removeEventListener').mockImplementation((type, listener, options) => {
        remove(type, listener);
        realRemove(type, listener, options);
      });
    }
    window.matchMedia = ((query: string) => {
      const { add, remove } = watch(query);
      return { matches: false, addEventListener: add, removeEventListener: remove };
    }) as unknown as typeof window.matchMedia;
  });

  afterEach(() => {
    vi.restoreAllMocks();
    window.matchMedia = matchMedia;
    document.querySelectorAll('.cdk-overlay-container, mimi-toaster').forEach((el) => el.remove());
  });

  async function setup(kind: 'select' | 'table' | 'toast') {
    const fixture = TestBed.createComponent(Host);
    fixture.componentInstance.kind.set(kind);
    document.body.appendChild(fixture.nativeElement);
    await fixture.whenStable();
    const has = (target: string, type: string) =>
      listening.some((entry) => entry.target.includes(target) && entry.type === type);
    /** Se destruye el componente y, con él, la app: los servicios escuchan hasta entonces. */
    const destroy = () => {
      fixture.destroy();
      TestBed.resetTestingModule();
      return listening.map(({ target, type }) => `${target}: ${type}`);
    };
    return { fixture, has, destroy, root: fixture.nativeElement as HTMLElement };
  }

  it('un panel abierto deja de seguir el desplazamiento al destruirse', async () => {
    const { fixture, has, destroy, root } = await setup('select');
    root.querySelector<HTMLElement>('button')!.click();
    await fixture.whenStable();
    expect(document.querySelector('[role="listbox"]')).not.toBeNull();
    expect(has('document', 'scroll')).toBe(true);
    expect(has('window', 'resize')).toBe(true);
    expect(destroy()).toEqual([]);
  });

  it('Toast: las teclas, la pestaña oculta y los popovers', async () => {
    const { fixture, has, destroy } = await setup('toast');
    fixture.componentInstance.toast('Guardado');
    await fixture.whenStable();
    for (const type of ['keydown', 'visibilitychange', 'toggle'])
      expect(has('document', type), type).toBe(true);
    expect(destroy()).toEqual([]);
  });

  it('Data Table: los dos anchos', async () => {
    const { has, destroy } = await setup('table');
    expect(has('max-width: 639.98px', 'change')).toBe(true);
    expect(destroy()).toEqual([]);
  });
});
