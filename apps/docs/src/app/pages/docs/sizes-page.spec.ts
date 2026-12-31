import { TestBed } from '@angular/core/testing';
import { HighlighterService } from '../../code/highlighter.service';
import { provideRouter } from '@angular/router';
import { SIZE_COMPONENTS, SIZE_SCALE } from './guides/sizes.data';
import { SizesPage } from './sizes-page';

const sizesNode = (
  globalThis as unknown as { process: { cwd(): string; getBuiltinModule(id: string): unknown } }
).process;
const sizesFs = sizesNode.getBuiltinModule('node:fs') as {
  readFileSync(p: string, e: 'utf8'): string;
};
const CSS = sizesFs.readFileSync(
  `${sizesNode.cwd()}/packages/ui-core/src/lib/theme/theme-base.css`,
  'utf8',
);

/** El cuerpo de un bloque de la escala del tema. */
function block(selector: string): string {
  const start = CSS.indexOf(`\n${selector} {`);
  expect(start, selector).toBeGreaterThan(-1);
  return CSS.slice(start, CSS.indexOf('\n}', start));
}

/**
 * El valor de una variable. De `var(--x, respaldo)`, lo que el tema le da a `--x` en `:root`; el
 * respaldo (el de la 0.9.8, para el tema Simple) solo si no la define.
 */
function value(body: string, name: string): string {
  const raw = new RegExp(`--mimi-${name}:\\s*([^;]+);`).exec(body)?.[1].trim() ?? '';
  const parts = /^var\(--mimi-([^,]+),\s*(.+)\)$/.exec(raw);
  if (!parts) return raw;
  return new RegExp(`--mimi-${parts[1]}:\\s*([^;]+);`).exec(CSS)?.[1].trim() ?? parts[2].trim();
}

/** Una medida del tema Mimi en píxeles, con `var()`, `calc()` y `max()` resueltos (0.13.0, N 76). */
function px(name: string, size: 'sm' | 'md' | 'lg'): number {
  const body = block(size === 'md' ? ":root,\n[data-size='md']" : `[data-size='${size}']`);
  // Con dos espacios: lo de un `@media` (el dedo, el movimiento reducido) lleva cuatro y no cuenta.
  const own = (text: string, variable: string) =>
    new RegExp(`\\n  --mimi-${variable}:\\s*([^;]+);`).exec(text)?.[1].trim();
  const resolve = (text: string): string => {
    const expression = text.replace(/\s+/g, ' ').replace(/\( /g, '(');
    const at = expression.indexOf('var(--mimi-');
    if (at === -1) return expression;
    let end = at + 4;
    for (let depth = 1; depth > 0; end++)
      depth += expression[end] === '(' ? 1 : expression[end] === ')' ? -1 : 0;
    const inner = expression.slice(at + 4, end - 1);
    const comma = inner.indexOf(',');
    const variable = (comma === -1 ? inner : inner.slice(0, comma)).trim().slice('--mimi-'.length);
    const found = own(body, variable) ?? own(CSS, variable);
    const used =
      found && found !== 'initial' ? found : comma === -1 ? '' : inner.slice(comma + 1).trim();
    expect(used, `--mimi-${variable} (${name}, ${size})`).not.toBe('');
    return resolve(`${expression.slice(0, at)}(${resolve(used)})${expression.slice(end)}`);
  };
  const flat = resolve(`var(--mimi-${name})`)
    .replace(/([\d.]+)rem/g, (_, n: string) => String(Number(n) * 16))
    .replace(/([\d.]+)px/g, '$1')
    .replace(/calc\(/g, '(')
    .replace(/max\(/g, 'Math.max(');
  expect(flat).toMatch(/^[\d\s.,+\-*/()Mathmax]+$/);
  return Number(new Function(`return ${flat}`)());
}

/** Las medidas que dice la guía y la variable de la que sale cada terna, en su orden. */
const MEASURES: Readonly<Record<string, readonly string[]>> = {
  Checkbox: ['checkbox-s'],
  Chip: ['chip-h', 'chip-text'],
  'Input OTP': ['otp-w', 'otp-text', 'otp-gap-s'],
  'File Upload': [
    'file-upload-min-h',
    'file-upload-p',
    'file-upload-icon-s',
    'file-upload-title',
    'file-upload-hint',
  ],
  Slider: ['slider-h', 'slider-thumb-s'],
  Rating: ['rating-s'],
  Toolbar: ['size-height', 'toolbar-item-s', 'toolbar-icon'],
  'Calendar, Date Picker, Date Range': ['calendar-cell', 'calendar-nav'],
  'Dropdown Menu, Context Menu': ['menu-item-h', 'menu-text'],
  Command: ['command-input-h', 'command-item-h', 'command-text'],
  Tree: ['tree-row-h', 'tree-text'],
  Sidebar: ['list-row', 'row-text', 'sidebar-fold-w'],
  'Sortable List': ['sortable-item-h', 'sortable-gap-s'],
  Table: ['table-row-h', 'table-head-h'],
  Popover: ['popover-w'],
  Accordion: ['accordion-h', 'accordion-px', 'accordion-text', 'accordion-content-text'],
  Stepper: ['stepper-s', 'stepper-number', 'stepper-text', 'stepper-hint'],
  Empty: ['empty-p', 'empty-icon-s', 'empty-title', 'empty-text'],
};

/** Las páginas de componentes que dicen sus medidas en la frase de «Tamaños» o en la API. */
const PAGE_MEASURES: Readonly<Record<string, string>> = {
  'context-menu': 'menu-item-h',
  'dropdown-menu': 'menu-item-h',
  'toggle-group': 'toggle-group-h',
  toolbar: 'toolbar-item-s',
  tree: 'tree-row-h',
  badge: 'badge-h',
};

describe('página de Tamaños', () => {
  it('las medidas de cada componente son las del tema (0.13.0, N 76)', () => {
    for (const [component, variables] of Object.entries(MEASURES)) {
      const row = SIZE_COMPONENTS.find((r) => r.component === component);
      const said = [...(row?.changes ?? '').matchAll(/[\d,]+ \/ [\d,]+ \/ [\d,]+/g)].map((m) =>
        m[0].replace(/,/g, '.'),
      );
      const real = variables.map((v) => `${px(v, 'sm')} / ${px(v, 'md')} / ${px(v, 'lg')}`);
      expect(said, component).toEqual(real);
    }
  });

  it('las páginas de los componentes dicen las mismas medidas, en español y en inglés', () => {
    for (const [page, variable] of Object.entries(PAGE_MEASURES)) {
      const [sm, md, lg] = [px(variable, 'sm'), px(variable, 'md'), px(variable, 'lg')];
      for (const file of [`${page}.page.ts`, `${page}.page.en.ts`]) {
        const text = sizesFs.readFileSync(
          `${sizesNode.cwd()}/apps/docs/src/app/pages/docs/components/${page}/${file}`,
          'utf8',
        );
        expect(text, file).toMatch(new RegExp(`${sm}, ${md} (o|y|or|and) ${lg} px`));
      }
    }
  });

  it('la receta de «una zona» se apoya en el tema: cada [data-size] recalcula desde el token', () => {
    // Lo que documenta la página: con data-size en el contenedor, el token de la zona llega.
    expect(block(":root,\n[data-size='md']")).toMatch(
      /--mimi-button-h:\s*var\(--mimi-button-height,/,
    );
    expect(block("[data-size='sm']")).toMatch(/--mimi-button-h:\s*var\(--mimi-button-height-sm,/);
    expect(block("[data-size='lg']")).toMatch(/--mimi-button-h:\s*var\(--mimi-button-height-lg,/);
  });

  it('la escala que muestra es la del tema', () => {
    const blocks = {
      sm: block("[data-size='sm']"),
      md: block(":root,\n[data-size='md']"),
      lg: block("[data-size='lg']"),
    };
    for (const row of SIZE_SCALE) {
      for (const size of ['sm', 'md', 'lg'] as const) {
        expect(value(blocks[size], row.variable), `${row.variable} ${size}`).toBe(row[size]);
      }
    }
  });

  it('pinta las dos tablas y la demostración en los tres tamaños', async () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        {
          provide: HighlighterService,
          useValue: { highlight: () => new Promise(() => undefined), peek: () => null },
        },
      ],
    });
    const fixture = TestBed.createComponent(SizesPage);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelectorAll('[aria-label="La escala"] tbody tr').length).toBe(SIZE_SCALE.length);
    expect(el.querySelectorAll('[aria-label="Componentes"] tbody tr').length).toBe(
      SIZE_COMPONENTS.length,
    );
    for (const size of ['sm', 'md', 'lg']) {
      const row = el.querySelector(`[data-test="demo-${size}"]`)!;
      expect(row.getAttribute('data-size')).toBe(size);
      // Los controles de dentro no escriben data-size: lo heredan del contenedor.
      expect(row.querySelector('button')!.hasAttribute('data-size')).toBe(false);
    }
  });

  it('la tabla de la spec 4 (R.26) tiene cada fila de la página, palabra por palabra', () => {
    const spec = sizesFs.readFileSync(`${sizesNode.cwd()}/docs/spec.md`, 'utf8');
    const start = spec.indexOf('### Tamaños: qué cambia en cada componente');
    expect(start).toBeGreaterThan(-1);
    const section = spec.slice(start, spec.indexOf('\n### ', start + 10));
    const rows = section
      .split('\n')
      .filter((line) => line.startsWith('| ') && !line.startsWith('| ---'))
      .slice(1)
      .map((line) => line.split('|').map((cell) => cell.trim()));
    expect(rows.map((cells) => [cells[1], cells[2]])).toEqual(
      SIZE_COMPONENTS.map((row) => [row.component, row.changes]),
    );
  });
});
