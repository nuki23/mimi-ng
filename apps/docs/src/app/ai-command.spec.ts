/**
 * El comando que instalará lo de IA se llama `ng g mimi-ai` (decidido por el usuario el
 * 19/12/2026). Con dos puntos no puede funcionar: Angular lee lo que va antes como el nombre de un
 * paquete. Esta prueba falla si el nombre viejo vuelve al sitio, al plan o a la spec.
 *
 * Se lee con fs sin importarlo, con nombres propios (todas las pruebas se compilan juntas).
 */
const aiNode = (
  globalThis as unknown as {
    process: { cwd(): string; getBuiltinModule(id: string): unknown };
  }
).process;
const aiFs = aiNode.getBuiltinModule('node:fs') as {
  readFileSync(path: string, encoding: 'utf8'): string;
  readdirSync(
    path: string,
    options: { recursive: true; withFileTypes: true },
  ): { name: string; parentPath: string; isFile(): boolean }[];
};
const aiRoot = aiNode.cwd();

/** Partido en dos para que esta misma prueba no lo contenga. */
const OLD_NAME = 'mimi:' + 'ai';
const NEW_NAME = 'ng g mimi-ai';

const TEXT_FILE = /\.(ts|html|css|md|mjs|json|txt)$/;
const DIRS = ['apps/docs/src', 'apps/docs/e2e', 'apps/docs/scripts', 'docs/plan', 'docs/spec'];
const FILES = ['docs/plan.md', 'docs/spec.md', 'docs/diseno/sitio-nuevo.md'];

function textFiles(): string[] {
  const inDirs = DIRS.flatMap((dir) =>
    aiFs
      .readdirSync(`${aiRoot}/${dir}`, { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile() && TEXT_FILE.test(entry.name))
      .map((entry) => `${entry.parentPath}/${entry.name}`),
  );
  return [...inDirs, ...FILES.map((file) => `${aiRoot}/${file}`)];
}

describe('el comando de IA', () => {
  const texts = textFiles().map((path) => ({ path, text: aiFs.readFileSync(path, 'utf8') }));

  it('no vuelve a llevar dos puntos en el sitio, el plan ni la spec', () => {
    const old = texts.filter(({ text }) => text.includes(OLD_NAME)).map(({ path }) => path);
    expect(old).toEqual([]);
  });

  it('se llama ng g mimi-ai en la portada, en Para IA (español e inglés) y en el plan', () => {
    for (const end of [
      'pages/home/sections-text.ts',
      'guides/ai.es.ts',
      'guides/ai.en.ts',
      'docs/plan/mimi-ia.md',
    ]) {
      const file = texts.find(({ path }) => path.replaceAll('\\', '/').endsWith(end));
      expect(file?.text.includes(NEW_NAME), end).toBe(true);
    }
  });
});
