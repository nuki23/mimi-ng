import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MimiSizeScope } from '@/components/ui/utils/size';
import { type MimiEmptyVariant, MimiEmptyImports } from './empty';

@Component({
  imports: [MimiEmptyImports, MimiSizeScope],
  template: `
    <mimi-empty id="full" [variant]="variant()" [size]="size()" [class]="extra()">
      <span mimiEmptyIcon [class]="iconExtra()"><svg viewBox="0 0 24 24"></svg></span>
      <h3 mimiEmptyTitle>Sin proyectos</h3>
      <p mimiEmptyDescription>Crea el primero para empezar.</p>
      <div mimiEmptyActions><button type="button">Nuevo proyecto</button></div>
    </mimi-empty>
    <div mimiSize="sm">
      <mimi-empty id="inner" role="status"><p>Nada</p></mimi-empty>
    </div>
  `,
})
class Host {
  readonly variant = signal<MimiEmptyVariant>('plain');
  readonly size = signal<'sm' | 'md' | 'lg' | undefined>(undefined);
  readonly extra = signal('');
  readonly iconExtra = signal('');
}

describe('MimiEmpty (G5.9: estado vacío)', () => {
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

  it('pinta tus piezas en su orden, centradas en columna, sin rol ni texto propio', async () => {
    const { q } = await setup();
    const empty = q('#full');
    expect([...empty.children].map((el) => el.getAttribute('data-slot'))).toEqual([
      'icon',
      'title',
      'description',
      'actions',
    ]);
    for (const cls of ['flex', 'flex-col', 'items-center', 'justify-center', 'text-center']) {
      expect(empty.classList).toContain(cls);
    }
    expect(empty.hasAttribute('role')).toBe(false);
    expect(q('[mimiEmptyTitle]').tagName).toBe('H3');
    // Tu rol, si lo pones (por ejemplo, status tras una búsqueda), se queda.
    expect(q('#inner').getAttribute('role')).toBe('status');
  });

  it('variant: plain sin borde visible; dashed con el borde punteado del tema', async () => {
    const { host, q, update } = await setup();
    const empty = q('#full');
    expect(empty.dataset['variant']).toBe('plain');
    expect(empty.classList).toContain('border-transparent');
    await update(() => host.variant.set('dashed'));
    expect(empty.dataset['variant']).toBe('dashed');
    expect(empty.classList).toContain('border-dashed');
    expect(empty.classList).toContain(
      'border-[color:var(--mimi-empty-border,var(--mimi-rim,var(--mimi-border)))]',
    );
    expect(empty.classList).not.toContain('border-transparent');
    expect(empty.classList).toContain('border-[length:var(--mimi-border-width,1px)]');
    expect(empty.classList).toContain(
      'rounded-[var(--mimi-empty-radius,var(--mimi-radius-panel,var(--mimi-radius-card)))]',
    );
  });

  it('size: data-size propio, o el del contenedor por la cascada; relleno, ícono y texto de la escala', async () => {
    const { host, q, update } = await setup();
    const empty = q('#full');
    expect(empty.hasAttribute('data-size')).toBe(false);
    await update(() => host.size.set('lg'));
    expect(empty.dataset['size']).toBe('lg');
    expect(empty.classList).toContain('p-[var(--mimi-empty-p,var(--mimi-empty-padding,2rem))]');
    expect(q('[mimiEmptyIcon]').classList).toContain(
      'size-[var(--mimi-empty-icon-s,var(--mimi-empty-icon-size,44px))]',
    );
    expect(q('[mimiEmptyTitle]').classList).toContain('text-[length:var(--mimi-empty-title,1rem)]');
    expect(q('[mimiEmptyDescription]').classList).toContain(
      'text-[length:var(--mimi-empty-text,0.875rem)]',
    );
    // Sin size propio, hereda el [data-size] del contenedor (lo resuelve el tema).
    expect(q('#inner').hasAttribute('data-size')).toBe(false);
    expect(q('#inner').closest('[data-size]')!.getAttribute('data-size')).toBe('sm');
  });

  it('el ícono es decorativo y de tokens; el título y la descripción, del tema', async () => {
    const { q } = await setup();
    const icon = q('[mimiEmptyIcon]');
    expect(icon.getAttribute('aria-hidden')).toBe('true');
    expect(icon.classList).toContain('rounded-[var(--mimi-radius-full,9999px)]');
    expect(icon.classList).toContain('bg-[color:var(--mimi-empty-icon-bg,var(--mimi-muted))]');
    expect(icon.classList).toContain(
      'text-[color:var(--mimi-empty-icon-fg,var(--mimi-muted-foreground))]',
    );
    expect(icon.classList).toContain('[&_svg]:size-[var(--mimi-empty-svg,22px)]');
    expect(q('[mimiEmptyTitle]').classList).toContain(
      'font-[weight:var(--mimi-heading-weight,600)]',
    );
    expect(q('[mimiEmptyDescription]').classList).toContain('text-muted-foreground');
    expect(q('[mimiEmptyActions]').classList).toContain('flex-wrap');
  });

  it('class: tus clases se mezclan con cn() y ganan (contenedor e ícono)', async () => {
    const { host, q, update } = await setup();
    await update(() => {
      host.extra.set('p-2 rounded-none border-dotted');
      host.iconExtra.set('bg-destructive-soft text-destructive size-12');
    });
    const empty = q('#full');
    expect(empty.classList).toContain('p-2');
    expect(empty.classList).not.toContain('p-[var(--mimi-empty-p,var(--mimi-empty-padding,2rem))]');
    expect(empty.classList).toContain('rounded-none');
    expect(empty.classList).toContain('flex');
    const icon = q('[mimiEmptyIcon]');
    expect(icon.classList).toContain('bg-destructive-soft');
    expect(icon.classList).not.toContain('bg-[color:var(--mimi-empty-icon-bg,var(--mimi-muted))]');
    expect(icon.classList).toContain('text-destructive');
    expect(icon.classList).toContain('size-12');
    expect(icon.classList).not.toContain(
      'size-[var(--mimi-empty-icon-s,var(--mimi-empty-icon-size,44px))]',
    );
  });
});
