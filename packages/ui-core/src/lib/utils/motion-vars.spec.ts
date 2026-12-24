import { mimiThemeToCss } from '@/components/ui/theme/provider';
import { MIMI_THEME_SIMPLE } from '@/components/ui/theme/simple';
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

/**
 * La línea: una sombra interior, solo en el estado. Su valor se escribe una vez en el campo
 * (`--mimi-field-line`, sin respaldo en el grosor: sin la variable no vale) y cada estado lo pone
 * en la ranura de Tailwind, con el respaldo de reposo (`0 0 #0000`): sin él, `--tw-inset-shadow`
 * (registrada con `syntax: "*"`) quedaría vacía y se llevaría el `box-shadow` entero (el anillo).
 */
const LINE_VALUE =
  '[--mimi-field-line:inset_0_calc(var(--mimi-input-focus-line)*-1)_0_0_var(--mimi-input-focus-line-color,var(--mimi-ring))]';
const LINE = '[--tw-inset-shadow:var(--mimi-field-line,0_0_#0000)]';

/** La utilidad de una clase, sin sus variantes (`data-[readonly]:bg-[color:…]` → `bg-[color:…]`). */
function utility(cls: string): string {
  let depth = 0;
  let start = 0;
  for (let i = 0; i < cls.length; i++) {
    if (cls[i] === '[') depth++;
    else if (cls[i] === ']') depth--;
    else if (cls[i] === ':' && depth === 0) start = i + 1;
  }
  return cls.slice(start);
}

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
    expect(classes).toContain(LINE_VALUE);
    expect(classes).toContain(`${on}:${LINE}`);
    expect(classes, 'la línea solo en el estado').not.toContain(LINE);
  });

  // Revisión de la tanda de calidad (10/12/2026, decisión del usuario): un campo con fondo propio
  // (una lupa: imagen y no-repeat, sin tamaño) se ve como en la 0.9.2. En reposo y en cada estado,
  // los campos no ponen nada de fondo salvo el color: ni imagen, ni tamaño, ni posición, ni
  // repetición. Lo que se ve en el navegador lo comprueba apps/docs/e2e/motion-vars.spec.ts.
  it.each([
    ['caja', fieldBoxStyles],
    ['Input y Textarea', fieldNativeStyles],
    ['disparador', fieldTriggerStyles],
    ['caja de Select', fieldTriggerBoxStyles],
  ])('%s: ninguna clase de fondo salvo el color', (_name, styles) => {
    const background = styles
      .split(' ')
      .map(utility)
      .filter((c) => c.startsWith('bg-') || c.startsWith('[background'));
    expect(background.length, 'hay alguna clase de fondo (el color)').toBeGreaterThan(0);
    expect(background.filter((c) => !c.startsWith('bg-[color:'))).toEqual([]);
    // Y el fondo del usuario se suma sin que `cn` quite nada de Mimi que no sea del fondo.
    expect(cn(styles, 'bg-[url(/icono.svg)] bg-no-repeat')).toBe(
      `${styles} bg-[url(/icono.svg)] bg-no-repeat`,
    );
  });

  it('Button: sube con el ratón encima, sin respaldo y solo sin movimiento reducido', () => {
    expect(mimiButtonVariants().split(' ')).toContain(
      'motion-safe:not-disabled:not-aria-disabled:not-aria-busy:hover:[translate:0_calc(var(--mimi-button-hover-lift)*-1)]',
    );
  });

  it('el tema no las define (neutras) y la transición es la de la 0.9.2 (la línea va con box-shadow)', () => {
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
    expect(normal.replace(/\s+/g, ' ').trim()).toBe(
      'background-color 0.2s ease, border-color 0.2s ease, color 0.2s ease, box-shadow 0.25s ease, scale var(--mimi-move), translate var(--mimi-move)',
    );
    // Desde la 0.10.0, lo que se mueve lleva resorte; el tema «Simple» conserva el de la 0.9.2.
    expect(MIMI_THEME_SIMPLE.variables?.['--mimi-move']).toBe(
      '0.15s cubic-bezier(0.2, 0.8, 0.2, 1)',
    );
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
