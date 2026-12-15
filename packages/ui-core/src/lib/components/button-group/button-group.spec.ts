import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MimiButton } from '@/components/ui/button';
import { MimiDropdownMenuImports } from '@/components/ui/dropdown-menu';
import { type MimiButtonGroupOrientation, MimiButtonGroup } from './button-group';

@Component({
  imports: [MimiButtonGroup, MimiButton, MimiDropdownMenuImports],
  template: `
    <div
      id="group"
      mimiButtonGroup
      aria-label="Acciones del documento"
      [orientation]="orientation()"
      [size]="size()"
      [class]="extra()"
    >
      <button id="save" mimiBtn variant="outline">Guardar</button>
      <button id="copy" mimiBtn variant="outline">Duplicar</button>
      <mimi-dropdown-menu aria-label="Más acciones">
        <button
          id="more"
          mimiBtn
          variant="outline"
          size="icon"
          mimiDropdownMenuTrigger
          aria-label="Más"
        >
          ▾
        </button>
        <ng-template mimiDropdownMenuContent>
          <mimi-menu-item>Archivar</mimi-menu-item>
        </ng-template>
      </mimi-dropdown-menu>
    </div>
  `,
})
class Host {
  readonly orientation = signal<MimiButtonGroupOrientation>('horizontal');
  readonly size = signal<'sm' | 'md' | 'lg' | undefined>(undefined);
  readonly extra = signal('');
}

describe('MimiButtonGroup (G5.10)', () => {
  async function setup() {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    const q = (selector: string) => root.querySelector<HTMLElement>(selector)!;
    const update = async (fn: () => void) => {
      fn();
      await fixture.whenStable();
    };
    return { host: fixture.componentInstance, q, update };
  }

  it('role="group" con tu aria-label; cada botón sigue siendo una parada de Tab', async () => {
    const { q } = await setup();
    const group = q('#group');
    expect(group.getAttribute('role')).toBe('group');
    expect(group.getAttribute('aria-label')).toBe('Acciones del documento');
    expect(group.hasAttribute('tabindex')).toBe(false);
    for (const id of ['#save', '#copy', '#more']) {
      expect(q(id).tabIndex, id).toBe(0);
    }
  });

  it('horizontal: fila pegada; las esquinas y el borde de en medio, también los del disparador del menú', async () => {
    const { q } = await setup();
    const group = q('#group');
    expect(group.dataset['orientation']).toBe('horizontal');
    for (const cls of [
      'inline-flex',
      'flex-row',
      '[&>:not(:first-child)]:rounded-s-none',
      '[&>:not(:last-child)]:rounded-e-none',
      '[&>:not(:first-child)]:-ms-[var(--mimi-border-width,1px)]',
      // El disparador va dentro de mimi-dropdown-menu (display: contents).
      '[&>:not(:first-child)>[aria-haspopup]]:rounded-s-none',
      '[&>:not(:first-child)>[aria-haspopup]]:-ms-[var(--mimi-border-width,1px)]',
      // Con foco, por encima de sus vecinos.
      '[&_:focus-visible]:z-10',
    ]) {
      expect(group.classList, cls).toContain(cls);
    }
    expect(q('#more').getAttribute('aria-haspopup')).toBe('menu');
    expect(q('#more').parentElement!.tagName).toBe('MIMI-DROPDOWN-MENU');
  });

  it('vertical: columna pegada arriba y abajo', async () => {
    const { host, q, update } = await setup();
    await update(() => host.orientation.set('vertical'));
    const group = q('#group');
    expect(group.dataset['orientation']).toBe('vertical');
    for (const cls of [
      'flex-col',
      '[&>:not(:first-child)]:rounded-t-none',
      '[&>:not(:last-child)]:rounded-b-none',
      '[&>:not(:first-child)]:-mt-[var(--mimi-border-width,1px)]',
    ]) {
      expect(group.classList, cls).toContain(cls);
    }
    expect(group.classList).not.toContain('[&>:not(:first-child)]:rounded-s-none');
    // aria-orientation no vale en role="group": no se pone.
    expect(group.hasAttribute('aria-orientation')).toBe(false);
  });

  it('movimiento (M.39): cada botón se hunde al presionar como Button; el presionado, encima', async () => {
    const { q } = await setup();
    const group = q('#group');
    // El grupo no apaga la escala ni la subida de los botones (antes las ponía en 1 y 0px).
    expect(group.className).not.toContain('--mimi-button-press-scale');
    expect(group.className).not.toContain('--mimi-button-hover-lift');
    expect(q('#save').classList).toContain(
      'active:not-aria-busy:scale-[var(--mimi-button-press-scale,var(--mimi-press-scale))]',
    );
    // El que se presiona queda por encima de sus vecinos: su halo no queda tapado.
    expect(group.classList).toContain('[&>:active]:z-10');
  });

  it('size: data-size en el grupo, que heredan los botones; el de un botón gana', async () => {
    const { host, q, update } = await setup();
    expect(q('#group').hasAttribute('data-size')).toBe(false);
    await update(() => host.size.set('sm'));
    expect(q('#group').dataset['size']).toBe('sm');
    expect(q('#save').hasAttribute('data-size')).toBe(false);
    expect(q('#save').closest('[data-size]')).toBe(q('#group'));
  });

  it('class: se mezcla con cn() y gana', async () => {
    const { host, q, update } = await setup();
    await update(() => host.extra.set('w-full flex-row-reverse'));
    const group = q('#group');
    expect(group.classList).toContain('w-full');
    expect(group.classList).not.toContain('w-fit');
    expect(group.classList).toContain('flex-row-reverse');
    expect(group.classList).not.toContain('flex-row');
  });
});
