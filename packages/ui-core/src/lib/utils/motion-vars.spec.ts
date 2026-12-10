import { mimiThemeToCss } from '@/components/ui/theme/provider';
import { mimiButtonVariants } from '@/components/ui/button';
import { cn } from '@/components/ui/utils/cn';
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
  'bg-[image:linear-gradient(to_top,var(--mimi-input-focus-line-color,var(--mimi-ring))_var(--mimi-input-focus-line),transparent_var(--mimi-input-focus-line))]';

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
    expect(classes).toContain('bg-[length:0%_100%]');
    expect(classes).toContain(`${on}:bg-[length:100%_100%]`);
  });

  // Revisor de la tanda de calidad (10/12/2026, H4): un campo con fondo propio
  // (class="bg-[url(…)] bg-[length:…]") no puede perderlo por la línea. `cn` (tailwind-merge)
  // tiene que ver las clases de la línea como rivales de las del usuario y quitarlas.
  it.each([
    ['caja', fieldBoxStyles],
    ['Input y Textarea', fieldNativeStyles],
    ['disparador', fieldTriggerStyles],
    ['caja de Select', fieldTriggerBoxStyles],
  ])('%s: la imagen y el tamaño de fondo del usuario ganan a los de la línea', (_name, styles) => {
    const withImage = cn(styles, 'bg-[url(/icono.svg)]').split(' ');
    expect(withImage.filter((c) => c.includes('focus-line'))).toEqual([]);
    expect(withImage).toContain('bg-[url(/icono.svg)]');
    const withSize = cn(styles, 'bg-[length:1rem_1rem]').split(' ');
    expect(withSize.filter((c) => !c.includes(':') || c.startsWith('bg-['))).not.toContainEqual(
      expect.stringMatching(/0%_100%/),
    );
    expect(withSize).toContain('bg-[length:1rem_1rem]');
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
