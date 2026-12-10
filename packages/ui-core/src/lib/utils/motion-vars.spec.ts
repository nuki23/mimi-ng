import { mimiThemeToCss } from '@/components/ui/theme/provider';
import { mimiButtonVariants } from '@/components/ui/button';
import {
  fieldBoxStyles,
  fieldNativeStyles,
  fieldTriggerBoxStyles,
  fieldTriggerStyles,
} from './field-styles';

/**
 * Variables de movimiento para temas (1.0-23, D13), neutras por defecto. Lo que se ve en un
 * navegador (que sin definirlas Mimi se ve igual, y que con ellas hay efecto) lo comprueba
 * `apps/docs/e2e/motion-vars.spec.ts`; aquí, las clases, el tema y el preset tipado.
 */
const motionNode = (
  globalThis as unknown as { process: { cwd(): string; getBuiltinModule(id: string): unknown } }
).process;
const motionFs = motionNode.getBuiltinModule('node:fs') as {
  readFileSync(p: string, e: 'utf8'): string;
};
const THEME_CSS = motionFs.readFileSync(
  `${motionNode.cwd()}/packages/ui-core/src/lib/theme/theme-base.css`,
  'utf8',
);

/** La línea: sin respaldo en el grosor, así que sin la variable la imagen no es válida (none). */
const LINE =
  '[background-image:linear-gradient(to_top,var(--mimi-input-focus-line-color,var(--mimi-ring))_var(--mimi-input-focus-line),transparent_var(--mimi-input-focus-line))]';

describe('Variables de movimiento para temas (1.0-23)', () => {
  it.each([
    ['caja (focus-within)', fieldBoxStyles, 'focus-within'],
    ['Input y Textarea (focus-visible)', fieldNativeStyles, 'focus-visible'],
    ['disparador (focus-visible)', fieldTriggerStyles, 'focus-visible'],
    ['disparador (abierto)', fieldTriggerStyles, 'aria-expanded'],
    ['caja de Select (foco)', fieldTriggerBoxStyles, 'data-[focus-visible]'],
    ['caja de Select (abierta)', fieldTriggerBoxStyles, 'data-[state=open]'],
  ])('campos, %s: sube, sombra y línea al enfocar', (_name, styles, on) => {
    const classes = styles.split(' ');
    // Subir: sin respaldo (sin la variable, la declaración no vale y `translate` queda en none),
    // y solo sin movimiento reducido.
    expect(classes).toContain(
      `motion-safe:${on}:[translate:0_calc(var(--mimi-input-focus-lift)*-1)]`,
    );
    // La sombra: con la del campo de respaldo (la de siempre).
    expect(classes).toContain(
      `${on}:shadow-[shadow:var(--mimi-input-focus-shadow,var(--mimi-shadow-field,0_0_transparent))]`,
    );
    expect(classes).toContain(LINE);
    expect(classes).toContain('[background-size:0%_100%]');
    expect(classes).toContain(`${on}:[background-size:100%_100%]`);
  });

  it('Button: sube con el ratón encima, sin respaldo y solo sin movimiento reducido', () => {
    expect(mimiButtonVariants().split(' ')).toContain(
      'motion-safe:not-disabled:not-aria-disabled:not-aria-busy:hover:[translate:0_calc(var(--mimi-button-hover-lift)*-1)]',
    );
  });

  it('el tema no las define (neutras) y la transición anima la línea, salvo con movimiento reducido', () => {
    for (const name of [
      'input-focus-line',
      'input-focus-line-color',
      'input-focus-lift',
      'input-focus-shadow',
      'button-hover-lift',
    ]) {
      expect(THEME_CSS).not.toMatch(new RegExp(`--mimi-${name}:`));
    }
    const [normal, reduced] = [...THEME_CSS.matchAll(/--mimi-transition:\s*([^;]+);/g)].map(
      (m) => m[1],
    );
    expect(normal).toContain('background-size');
    expect(reduced).not.toContain('background-size');
  });

  it('el preset tipado las escribe (components.input y components.button)', () => {
    const css = mimiThemeToCss({
      components: {
        input: { focusLine: '2px', focusLineColor: 'red', focusLift: '2px', focusShadow: 'none' },
        button: { hoverLift: '3px' },
      },
    });
    for (const line of [
      '--mimi-input-focus-line: 2px;',
      '--mimi-input-focus-line-color: red;',
      '--mimi-input-focus-lift: 2px;',
      '--mimi-input-focus-shadow: none;',
      '--mimi-button-hover-lift: 3px;',
    ]) {
      expect(css).toContain(line);
    }
  });
});
