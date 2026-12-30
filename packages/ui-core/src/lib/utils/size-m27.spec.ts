import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MimiColorInput } from '@/components/ui/color-picker';
import { MimiFileUpload } from '@/components/ui/file-upload';
import { MimiInputOtp } from '@/components/ui/input-otp';
import { MimiSizeScope } from './size';

const m27Node = (
  globalThis as unknown as { process: { cwd(): string; getBuiltinModule(id: string): unknown } }
).process;
const m27Fs = m27Node.getBuiltinModule('node:fs') as {
  readFileSync(p: string, e: 'utf8'): string;
};
const CSS = m27Fs.readFileSync(
  `${m27Node.cwd()}/packages/ui-core/src/lib/theme/theme-base.css`,
  'utf8',
);

function block(selector: string): string {
  const start = CSS.indexOf(`\n${selector} {`);
  expect(start, selector).toBeGreaterThan(-1);
  return CSS.slice(start, CSS.indexOf('\n}', start));
}
const at = (name: string) =>
  ["[data-size='sm']", ":root,\n[data-size='md']", "[data-size='lg']"].map((selector) =>
    new RegExp(`--mimi-${name}:\\s*([^;]+);`)
      .exec(block(selector))?.[1]
      // Prettier parte los valores largos.
      .replace(/\s+/g, ' ')
      .replace(/\( /g, '(')
      .replace(/ \)/g, ')')
      .trim(),
  );

describe('M.27: Input OTP y File Upload en la escala del tema', () => {
  it('Input OTP: casilla del alto de un campo (40×46 / 46×54 / 52×62 con «Simple»), texto y hueco; md con sus tokens', () => {
    // En rem desde la 0.13.0: 16 px = 1rem.
    expect(at('otp-w')).toEqual([
      'var(--mimi-group-h, 2.5rem)',
      'var(--mimi-otp-width, var(--mimi-code-width, var(--mimi-group-h, 2.875rem)))',
      'var(--mimi-group-h, 3.25rem)',
    ]);
    expect(at('otp-h')).toEqual([
      'var(--mimi-group-h, 2.875rem)',
      'var(--mimi-otp-height, var(--mimi-code-height, var(--mimi-group-h, 3.375rem)))',
      'var(--mimi-group-h, 3.875rem)',
    ]);
    expect(at('otp-text')).toEqual([
      'var(--mimi-code-text-sm, 1.125rem)',
      'var(--mimi-otp-font-size, var(--mimi-code-text, 1.375rem))',
      'var(--mimi-code-text-lg, 1.625rem)',
    ]);
    expect(at('otp-gap-s')).toEqual(['6px', 'var(--mimi-otp-gap, 8px)', '10px']);
  });

  it('File Upload: alto mínimo, relleno, ícono y textos por tamaño; md con sus tokens', () => {
    expect(at('file-upload-min-h')).toEqual([
      '136px',
      'var(--mimi-file-upload-height, 176px)',
      '216px',
    ]);
    expect(at('file-upload-p')).toEqual(['0.75rem', '1rem', '1.5rem']);
    expect(at('file-upload-icon-s')).toEqual([
      // El estilo «Mimi» (0.11.1): 40 / 48 / 56 px; «Simple» se queda con el respaldo. Van en la raíz
      // y no aquí: un `initial` de «Simple» no llega a un elemento con su propio `data-size`.
      'var(--mimi-file-upload-emblem-sm, 36px)',
      'var(--mimi-file-upload-icon-size, var(--mimi-file-upload-emblem, 44px))',
      'var(--mimi-file-upload-emblem-lg, 52px)',
    ]);
    expect(at('file-upload-svg')).toEqual(['18px', '22px', '26px']);
    expect(at('file-upload-title')).toEqual([
      'var(--mimi-control-text-sm, 0.8125rem)',
      'var(--mimi-control-text, 0.875rem)',
      'var(--mimi-control-text-lg, 0.9375rem)',
    ]);
    expect(at('file-upload-hint')).toEqual(['0.75rem', '0.78125rem', '0.84375rem']);
  });
});

@Component({
  imports: [MimiInputOtp, MimiFileUpload, MimiColorInput, MimiSizeScope],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <mimi-input-otp data-test="otp" aria-label="Código" size="lg" />
    <mimi-file-upload data-test="upload" size="sm" />
    <mimi-color-input data-test="color" aria-label="Color" size="lg" />
    <div mimiSize="sm">
      <mimi-input-otp data-test="otp-in" aria-label="Código" />
      <mimi-color-input data-test="color-in" aria-label="Color" />
    </div>
    <mimi-input-otp data-test="otp-plain" aria-label="Código" />
  `,
})
class Host {}

describe('M.27: size en Input OTP, File Upload y mimi-color-input', () => {
  async function setup() {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    return {
      fixture,
      el: (id: string) => root.querySelector<HTMLElement>(`[data-test="${id}"]`)!,
    };
  }

  afterEach(() => {
    document.querySelectorAll('.cdk-overlay-container').forEach((el) => el.replaceChildren());
  });

  it('el size propio pone data-size; sin él, no (hereda por la cascada)', async () => {
    const { el } = await setup();
    expect(el('otp').dataset['size']).toBe('lg');
    expect(el('upload').dataset['size']).toBe('sm');
    expect(el('color').dataset['size']).toBe('lg');
    expect(el('otp-plain').hasAttribute('data-size')).toBe(false);
    expect(el('otp-in').hasAttribute('data-size')).toBe(false);
  });

  it('las piezas leen la escala con respaldo al token de siempre', async () => {
    const { el } = await setup();
    const box = el('otp').querySelector<HTMLElement>('[data-slot="box"]')!;
    for (const cls of [
      'w-[var(--mimi-otp-w,var(--mimi-otp-width,46px))]',
      'h-[var(--mimi-otp-h,var(--mimi-otp-height,54px))]',
      'text-[length:var(--mimi-otp-text,var(--mimi-otp-font-size,1.375rem))]',
    ]) {
      expect(box.classList).toContain(cls);
    }
    expect(el('otp').classList).toContain('gap-[var(--mimi-otp-gap-s,var(--mimi-otp-gap,8px))]');
    const zone = el('upload').querySelector<HTMLElement>('button')!;
    for (const cls of [
      'min-h-[var(--mimi-file-upload-min-h,var(--mimi-file-upload-height,176px))]',
      'p-[var(--mimi-file-upload-p,1rem)]',
    ]) {
      expect(zone.classList).toContain(cls);
    }
    expect(el('upload').querySelector('[data-slot="title"]')!.classList).toContain(
      'text-[length:var(--mimi-file-upload-title,0.875rem)]',
    );
  });

  it('mimi-color-input pasa su tamaño al selector del panel (overlay), también el heredado', async () => {
    const { fixture, el } = await setup();
    for (const [id, size] of [
      ['color', 'lg'],
      ['color-in', 'sm'],
    ] as const) {
      el(id).querySelector<HTMLButtonElement>('button')!.click();
      await fixture.whenStable();
      const picker = document.querySelector<HTMLElement>(
        '[data-mimi-overlay-panel] mimi-color-picker',
      );
      expect(picker?.dataset['size'], id).toBe(size);
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      document.querySelectorAll('.cdk-overlay-container').forEach((c) => c.replaceChildren());
      await fixture.whenStable();
    }
  });
});
