/** Lo de Angular que usa el código de la documentación, y de qué paquete sale. */
const ANGULAR: Record<string, readonly string[]> = {
  '@angular/core': [
    'ApplicationConfig',
    'Component',
    'computed',
    'inject',
    'input',
    'signal',
    'viewChild',
  ],
  '@angular/forms': [
    'FormControl',
    'FormGroup',
    'FormsModule',
    'ReactiveFormsModule',
    'Validators',
  ],
  '@angular/router': ['Routes'],
};
const TYPES = ['ApplicationConfig', 'Routes'];

/**
 * El código de «Uso» y de los textos con sus imports de Angular delante, para que se pueda copiar tal
 * cual (0.13.0, F 7.9): `@Component`, `signal`… se repiten en todas las páginas, así que cada una
 * escribe solo lo suyo. Lo que ya se importa no se toca. Que compile lo comprueba
 * `apps/docs/scripts/docs-code.mjs`.
 */
export function copyable(code: string): string {
  const imported = new Set(
    [...code.matchAll(/import\s*\{([^}]*)\}/g)].flatMap(([, names]) => names.match(/\w+/g) ?? []),
  );
  // Sin comentarios ni textos entre comillas: ahí un nombre no es código.
  const used = code.replace(/\/\/.*|'[^'\n]*'|(["`])[\s\S]*?\1/g, '');
  const lines = Object.entries(ANGULAR).flatMap(([from, names]) => {
    const missing = names.filter(
      (name) => !imported.has(name) && new RegExp(`(^|[^.\\w])${name}\\b(?!\\??:)`).test(used),
    );
    if (missing.length === 0) return [];
    const list = missing.map((name) => (TYPES.includes(name) ? `type ${name}` : name));
    const all = missing.every((name) => TYPES.includes(name));
    return [
      `import ${all ? `type { ${missing.join(', ')}` : `{ ${list.join(', ')}`} } from '${from}';`,
    ];
  });
  if (lines.length === 0) return code;
  // Un comentario con el nombre del archivo se queda arriba.
  const [, head, rest] = /^((?:\/\/.*\n)*)([\s\S]*)$/.exec(code)!;
  return `${head}${lines.join('\n')}\n${/^import /.test(rest) ? '' : '\n'}${rest}`;
}
