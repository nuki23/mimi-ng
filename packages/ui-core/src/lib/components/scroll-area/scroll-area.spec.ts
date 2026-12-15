import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { type MimiScrollAreaOrientation, MimiScrollArea } from './scroll-area';

@Component({
  imports: [MimiScrollArea],
  template: `
    <div
      id="area"
      mimiScrollArea
      style="height: 80px; width: 200px"
      [orientation]="orientation()"
      [edges]="edges()"
      [aria-label]="label()"
      [class]="extra()"
    >
      @for (row of rows(); track row) {
        <p style="height: 30px; margin: 0">Fila {{ row }}</p>
      }
    </div>
  `,
})
class Host {
  readonly orientation = signal<MimiScrollAreaOrientation>('vertical');
  readonly edges = signal(false);
  readonly label = signal<string | undefined>('Historial');
  readonly extra = signal('');
  readonly rows = signal([1]);
}

const settle = async (fixture: { whenStable(): Promise<unknown> }) => {
  for (let i = 0; i < 4; i++) {
    await new Promise((r) => setTimeout(r, 20));
    await fixture.whenStable();
  }
};

describe('MimiScrollArea', () => {
  // jsdom no mide: la zona mide 80 × 200 px y cada fila 30 px de alto (el contenido, 30 × filas).
  const geometry: Record<string, (el: HTMLElement) => number> = {
    clientHeight: () => 80,
    clientWidth: () => 200,
    scrollHeight: (el) => el.querySelectorAll('p').length * 30,
    scrollWidth: () => 200,
  };
  beforeAll(() => {
    for (const [name, get] of Object.entries(geometry)) {
      Object.defineProperty(HTMLElement.prototype, name, {
        configurable: true,
        get(this: HTMLElement) {
          return this.id === 'area' ? get(this) : 0;
        },
      });
    }
  });
  afterAll(() => {
    for (const name of Object.keys(geometry)) {
      delete (HTMLElement.prototype as unknown as Record<string, unknown>)[name];
    }
  });

  async function setup() {
    const fixture = TestBed.createComponent(Host);
    document.body.appendChild(fixture.nativeElement);
    await settle(fixture);
    const area = (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>('#area')!;
    const update = async (fn: () => void) => {
      fn();
      await settle(fixture);
    };
    return { host: fixture.componentInstance, area, update };
  }

  it('si el contenido cabe, no es una parada de Tab; si no cabe, sí (y se vuelve a medir)', async () => {
    const { host, area, update } = await setup();
    expect(area.hasAttribute('tabindex')).toBe(false);
    expect(area.hasAttribute('data-overflowing')).toBe(false);
    await update(() => host.rows.set([1, 2, 3, 4, 5, 6]));
    expect(area.getAttribute('tabindex')).toBe('0');
    expect(area.hasAttribute('data-overflowing')).toBe(true);
    await update(() => host.rows.set([1]));
    expect(area.hasAttribute('tabindex')).toBe(false);
  });

  it('con nombre es una región; sin nombre, sin rol', async () => {
    const { host, area, update } = await setup();
    expect(area.getAttribute('role')).toBe('region');
    expect(area.getAttribute('aria-label')).toBe('Historial');
    await update(() => host.label.set(undefined));
    expect(area.hasAttribute('role')).toBe(false);
    expect(area.hasAttribute('aria-label')).toBe(false);
  });

  it('la barra nativa: scrollbar-color y scrollbar-width con los tokens, y ::-webkit-scrollbar solo sin ellos', async () => {
    const { area } = await setup();
    expect(area.classList).toContain('[scrollbar-width:var(--mimi-scrollbar-width,thin)]');
    expect(
      [...area.classList].some((c) => c.startsWith('[scrollbar-color:var(--mimi-scrollbar-thumb,')),
    ).toBe(true);
    expect(
      [...area.classList].every(
        (c) =>
          !c.includes('::-webkit-scrollbar') ||
          c.startsWith('not-supports-[scrollbar-color:auto]:'),
      ),
    ).toBe(true);
    // Sin barra falsa: nada dibujado dentro.
    expect(area.querySelector('[data-slot="scrollbar"]')).toBeNull();
  });

  it('orientación: el overflow de cada eje y data-orientation', async () => {
    const { host, area, update } = await setup();
    expect(area.dataset['orientation']).toBe('vertical');
    expect(area.classList).toContain('overflow-y-auto');
    expect(area.classList).toContain('overflow-x-hidden');
    await update(() => host.orientation.set('horizontal'));
    expect(area.classList).toContain('overflow-x-auto');
    expect(area.classList).toContain('overflow-y-hidden');
    await update(() => host.orientation.set('both'));
    expect(area.classList).toContain('overflow-auto');
  });

  it('edges: las sombras solo con CSS (fondos local y scroll), en vertical y horizontal', async () => {
    const { host, area, update } = await setup();
    const background = () => [...area.classList].find((c) => c.startsWith('[background:'));
    expect(background()).toBeUndefined();
    await update(() => host.edges.set(true));
    expect(background()).toContain('_local');
    expect(background()).toContain('_scroll');
    await update(() => host.orientation.set('horizontal'));
    expect(background()).toContain('to_right');
    await update(() => host.orientation.set('both'));
    expect(background()).toBeUndefined();
  });

  it('class del usuario: se mezcla con cn() y gana', async () => {
    const { host, area, update } = await setup();
    await update(() => host.extra.set('overflow-y-scroll'));
    expect(area.classList).toContain('overflow-y-scroll');
    expect(area.classList).not.toContain('overflow-y-auto');
  });

  it('avisa en desarrollo si recibe el foco sin nombre', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const { host, update } = await setup();
    await update(() => {
      host.label.set(undefined);
      host.rows.set([1, 2, 3, 4, 5, 6]);
    });
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('no tiene aria-label'));
    warn.mockRestore();
  });
});
