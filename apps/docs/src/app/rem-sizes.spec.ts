/**
 * M4 de la puerta de la 0.9.0: los tamaños de letra del h1 de cada página, de los encabezados de
 * las tablas (`thead`) y del código de las piezas comunes (bloque de código, código en línea de
 * `DocText`, de la instalación y de las tablas) van en `rem`, no en `px`: así siguen el tamaño de
 * letra que el usuario elige en su navegador (WCAG 1.4.4). A 16 px por rem se ven igual.
 *
 * Fuera de este alcance (anotado en el informe de la rama `auto/permisos-gh-2026-12-07`): el
 * `text-[13px]` del texto de algunas páginas (Fundamentos, Instalación, Tamaños…), de las páginas
 * de los Blocks y de la portada (que se rediseña en la 1.0-16).
 *
 * Se lee con fs sin importarlo, con nombres propios (ver agents.spec.ts).
 */
const remNode = (
  globalThis as unknown as {
    process: { cwd(): string; getBuiltinModule(id: string): unknown };
  }
).process;
const remFs = remNode.getBuiltinModule('node:fs') as {
  readFileSync(p: string, e: 'utf8'): string;
  readdirSync(p: string, o: { recursive: true }): string[];
};
const remApp = `${remNode.cwd()}/apps/docs/src/app`;

const PX_TEXT = /text-\[\d+(\.\d+)?px\]/;

/** Las piezas comunes que pintan código: ningún tamaño de letra en px. */
const CODE_PARTS = [
  'code/code-block.html',
  'code/code-block.ts',
  'code/css-variables.ts',
  'doc-page/api-table.ts',
  'doc-page/doc-text.ts',
  'doc-page/install-extras.ts',
];

const siteFiles = remFs
  .readdirSync(remApp, { recursive: true })
  .map((f) => f.replaceAll('\\', '/'))
  .filter((f) => /\.(ts|html)$/.test(f) && !f.endsWith('.spec.ts') && !f.includes('/examples/'));

describe('tamaños de letra en rem (M4)', () => {
  it('el h1 de cada página', () => {
    const bad: string[] = [];
    for (const file of siteFiles) {
      const text = remFs.readFileSync(`${remApp}/${file}`, 'utf8');
      for (const h1 of text.match(/<h1\b[^>]*>/g) ?? []) if (PX_TEXT.test(h1)) bad.push(file);
    }
    expect(bad).toEqual([]);
  });

  it('los encabezados de las tablas', () => {
    const bad: string[] = [];
    for (const file of siteFiles) {
      const text = remFs.readFileSync(`${remApp}/${file}`, 'utf8');
      for (const head of text.match(/<(thead|th)\b[^>]*>/g) ?? [])
        if (PX_TEXT.test(head)) bad.push(file);
    }
    expect(bad).toEqual([]);
  });

  for (const file of CODE_PARTS) {
    it(`el código de ${file}`, () => {
      expect(remFs.readFileSync(`${remApp}/${file}`, 'utf8')).not.toMatch(PX_TEXT);
    });
  }
});
