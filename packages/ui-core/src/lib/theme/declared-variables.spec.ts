/**
 * Una variable que un componente usa sin valor de reserva (`var(--mimi-x)`) tiene que existir: está
 * en `theme-base.css`, la pone el propio componente, o es opcional a propósito (F 8.10). Sin esta
 * regla se podía borrar `--mimi-input-readonly` del tema con todas las pruebas en verde, y el campo
 * de solo lectura se quedaba sin fondo.
 *
 * Las pruebas corren en Node: se leen los archivos con fs (ver imports.spec.ts).
 */
export {}; // módulo, no script global

const declaredNode = (
  globalThis as unknown as { process: { cwd(): string; getBuiltinModule(id: string): unknown } }
).process;
const declaredFs = declaredNode.getBuiltinModule('node:fs') as {
  readdirSync(p: string, o: { withFileTypes: true }): { name: string; isDirectory(): boolean }[];
  readFileSync(p: string, e: 'utf8'): string;
};
const DECLARED_LIB = `${declaredNode.cwd()}/packages/ui-core/src/lib`;
const declaredRead = (path: string) =>
  declaredFs.readFileSync(`${DECLARED_LIB}/${path}`, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

function declaredFiles(dir: string): string[] {
  return declaredFs
    .readdirSync(`${DECLARED_LIB}/${dir}`, { withFileTypes: true })
    .flatMap((entry) => {
      const path = `${dir}/${entry.name}`;
      if (entry.isDirectory()) return declaredFiles(path);
      return entry.name.endsWith('.ts') && !entry.name.endsWith('.spec.ts') ? [path] : [];
    });
}

/**
 * Las pone un tema solo si quiere el efecto. Sin ellas, la declaración que las usa no vale, y ahí
 * manda lo de siempre: es lo que se busca.
 */
const OPTIONAL = [
  '--mimi-primary-solid-glow',
  '--mimi-button-press-shadow',
  '--mimi-button-press-shift',
  '--mimi-button-hover-lift',
  '--mimi-tone-border-width',
  '--mimi-sidebar-item-current',
  '--mimi-selected-muted',
  '--mimi-selected-ring-width',
  '--mimi-tabs-spring',
  '--mimi-toast-tone-muted',
  '--mimi-toggle-group-spring',
  '--mimi-toolbar-active-bg',
  '--mimi-toolbar-pressed-bg',
  '--mimi-input-focus-line',
  '--mimi-input-focus-lift',
];

const css = declaredRead('theme/theme-base.css');
const code = [...declaredFiles('components'), ...declaredFiles('utils'), ...declaredFiles('blocks')]
  .map(declaredRead)
  .join('\n');

/** `var(--mimi-x)` y las formas cortas de Tailwind (`scale-(--mimi-x)`, `bg-(color:--mimi-x)`). */
const usedIn = (text: string) =>
  new Set([...text.matchAll(/\((?:[a-z-]+:)?(--mimi-[\w-]+)\s*\)/g)].map((match) => match[1]));
/** `--mimi-x: …`, `[--mimi-x:…]`, `[style.--mimi-x]` y `'--mimi-x'`. */
const setIn = (text: string) =>
  new Set([...text.matchAll(/(--mimi-[\w-]+)\s*(?=[:\]'"])/g)].map((match) => match[1]));

describe('variables del tema sin valor de reserva', () => {
  it('todas existen', () => {
    const used = usedIn(`${css}\n${code}`);
    expect(used.size).toBeGreaterThan(50);
    const known = new Set([...setIn(css), ...setIn(code), ...OPTIONAL]);
    expect([...used].filter((name) => !known.has(name))).toEqual([]);
  });

  it('la lista de opcionales no tiene de más', () => {
    const used = usedIn(`${css}\n${code}`);
    const known = new Set([...setIn(css), ...setIn(code)]);
    expect(OPTIONAL.filter((name) => !used.has(name) || known.has(name))).toEqual([]);
  });
});
