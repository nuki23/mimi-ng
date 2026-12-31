import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MimiComboboxImports } from '@/components/ui/combobox';
import { MimiFileUpload } from '@/components/ui/file-upload';
import { MimiInput } from '@/components/ui/input';
import { MimiInputMask } from '@/components/ui/input-mask';
import { MimiInputOtp } from '@/components/ui/input-otp';
import { MimiPassword } from '@/components/ui/password';
import { MimiSelectImports } from '@/components/ui/select';
import { MimiTagsInput } from '@/components/ui/tags-input';

/**
 * Un solo juego de estados para los campos (utils/field-styles.ts, Parte 2 de la unificación,
 * 12/11/2026): cada control del inventario (docs/historial/controles/inventario.md) usa sus piezas, no
 * clases propias; ninguno deja la opacidad de deshabilitado fija; la solo lectura se marca en la
 * caja para que se vea. Lee los archivos con fs, como imports.spec.ts.
 */
const statesNode = (
  globalThis as unknown as { process: { cwd(): string; getBuiltinModule(id: string): unknown } }
).process;
const statesFs = statesNode.getBuiltinModule('node:fs') as {
  readFileSync(path: string, encoding: 'utf8'): string;
  readdirSync(path: string): string[];
};
const STATES_LIB = `${statesNode.cwd()}/packages/ui-core/src/lib`;
const statesSource = (file: string) => statesFs.readFileSync(`${STATES_LIB}/${file}`, 'utf8');

@Component({
  imports: [
    MimiSelectImports,
    MimiComboboxImports,
    MimiTagsInput,
    MimiInputMask,
    MimiInputOtp,
    MimiInput,
    MimiPassword,
    MimiFileUpload,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <mimi-select data-test="select" aria-label="a" readonly>
      <mimi-option value="a">A</mimi-option>
    </mimi-select>
    <mimi-combobox data-test="combobox" aria-label="b" readonly />
    <mimi-tags-input data-test="tags" aria-label="c" readonly />
    <mimi-input-mask data-test="mask" aria-label="d" mask="000" readonly />
    <mimi-input-otp data-test="otp" aria-label="e" readonly />
    <mimi-password data-test="password">
      <input mimiInput type="password" aria-label="f" readonly />
    </mimi-password>
    <mimi-file-upload data-test="files" aria-label="g" readonly />
  `,
})
class ReadonlyHost {}

describe('Estados de los campos: un solo juego (field-styles)', () => {
  // Que los 18 controles del inventario lleven las piezas comunes: rendered-styles.spec.ts.

  it('ningún componente deja la opacidad de deshabilitado fija (el token --mimi-disabled-opacity)', () => {
    const wrong: string[] = [];
    const walk = (dir: string) => {
      for (const entry of statesFs.readdirSync(`${STATES_LIB}/${dir}`)) {
        const path = `${dir}/${entry}`;
        if (!entry.includes('.')) walk(path);
        else if (entry.endsWith('.ts') && !entry.endsWith('.spec.ts')) {
          if (/opacity-50\b/.test(statesSource(path))) wrong.push(path);
        }
      }
    };
    walk('components');
    walk('utils');
    expect(wrong).toEqual([]);
  });

  it('la solo lectura queda marcada en la caja que se ve', async () => {
    const fixture = TestBed.createComponent(ReadonlyHost);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const q = (s: string) => el.querySelector<HTMLElement>(s)!;
    expect(q('[data-test="select"] > div').hasAttribute('data-readonly')).toBe(true);
    expect(q('[data-test="combobox"] [data-slot="box"]').hasAttribute('data-readonly')).toBe(true);
    expect(q('[data-test="tags"] [data-slot="box"]').hasAttribute('data-readonly')).toBe(true);
    expect(q('[data-test="mask"]').hasAttribute('data-readonly')).toBe(true);
    expect(q('[data-test="otp"]').hasAttribute('data-readonly')).toBe(true);
    // Password lo lee de su campo nativo.
    expect(q('[data-test="password"] [data-readonly]')).not.toBeNull();
    expect(q('[data-test="files"]').hasAttribute('data-readonly')).toBe(true);
    expect(q('[data-test="files"] [data-slot="title"]').textContent).toBe('Files (read-only)');
    // Las casillas de OTP, con el fondo de solo lectura (desde la fila).
    expect(q('[data-test="otp"] [data-slot="box"]').className).toContain(
      'group-data-[readonly]/otp:bg-[color:var(--mimi-input-readonly)]',
    );
  });
});
