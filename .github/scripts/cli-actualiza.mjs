// Protección 7 (0.13.0): una actualización de verdad, en el disco, en Windows y en Linux.
//
// Crea una app con `ng new`, instala en ella la última @mimi-ng/cli publicada en npm con casi todos
// sus componentes, sus Blocks y un tema, hace lo que hace la gente (finales de línea de Windows, un
// archivo que no es UTF-8, un componente cambiado), actualiza con el paquete de la rama y compila.
//
//   node .github/scripts/cli-actualiza.mjs <paquete.tgz> [carpeta]
//
// La carpeta es temporal y va fuera del repo: por defecto, una nueva en la temporal del sistema, que
// se borra al terminar. Lo usa .github/workflows/cli-actualiza.yml.
import { execSync, spawn, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join, relative, resolve, sep } from 'node:path';

const ANGULAR = '22';
// Los que se agregan después, ya con la CLI de la rama (y dos a la vez).
const LATER = ['tree', 'timeline', 'otp-01'];

const [tgz, folder] = process.argv.slice(2);
if (!tgz || !existsSync(tgz)) throw new Error('Falta el paquete: cli-actualiza.mjs <paquete.tgz>');
const root = folder ? resolve(folder) : mkdtempSync(join(tmpdir(), 'mimi-actualiza-'));
mkdirSync(root, { recursive: true });
const app = join(root, 'app');
const env = { ...process.env, NG_CLI_ANALYTICS: 'false', CI: 'true', NO_COLOR: '1' };

const step = (text) => console.log(`\n=== ${text}`);
function check(ok, text) {
  if (!ok) throw new Error(`NO CUMPLE: ${text}`);
  console.log(`  ok: ${text}`);
}
function sh(command, cwd = app) {
  console.log(`$ ${command}`);
  execSync(command, { cwd, env, stdio: 'inherit' });
}
/** `ng …` del proyecto, sin pasar por la terminal: los argumentos llegan igual en los dos sistemas. */
const ngBin = () => join(app, 'node_modules', '@angular', 'cli', 'bin', 'ng.js');
function ng(...args) {
  console.log(`$ ng ${args.join(' ')}`);
  const run = spawnSync(process.execPath, [ngBin(), ...args], { cwd: app, env, encoding: 'utf8' });
  const out = `${run.stdout}${run.stderr}`;
  console.log(out);
  return { code: run.status, out };
}
function ngOk(...args) {
  const run = ng(...args);
  check(run.code === 0, `ng ${args.slice(0, 2).join(' ')} termina bien`);
  return run.out;
}

const file = (path) => join(app, ...path.split('/'));
const read = (path) => readFileSync(file(path), 'utf8');
const readJson = (path) => JSON.parse(read(path));
function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    if (['node_modules', '.angular', 'dist'].includes(entry.name)) return [];
    const full = join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });
}
const project = () => walk(app).map((full) => relative(app, full).split(sep).join('/'));
/** Una huella de todo el proyecto: para saber que un comando no cambió nada. */
const fingerprint = () =>
  project()
    .sort()
    .map(
      (path) =>
        `${path} ${createHash('sha1')
          .update(readFileSync(file(path)))
          .digest('hex')}`,
    )
    .join('\n');
const mixedEol = (text) => /\r\n/.test(text) && /(^|[^\r])\n/.test(text);

/** El paquete de la rama con un número mayor que el publicado: con el mismo no habría qué actualizar. */
function newer(published) {
  const dir = join(root, 'paquete');
  mkdirSync(dir, { recursive: true });
  execSync(`npm pack "${resolve(tgz)}" --silent`, { cwd: dir, env });
  const packed = readdirSync(dir).find((name) => name.endsWith('.tgz'));
  // Con ruta relativa: el tar de Git en Windows toma «C:» por un servidor.
  execSync(`tar -xzf ${packed}`, { cwd: dir, env });
  rmSync(join(dir, packed));
  const [major, minor, patch] = published.split('.').map(Number);
  const version = `${major}.${minor}.${patch + 1}-ci.0`;
  for (const path of ['package.json', 'dist/registry.json']) {
    const full = join(dir, 'package', ...path.split('/'));
    const value = JSON.parse(readFileSync(full, 'utf8'));
    value.version = version;
    // Ya está compilado: sin esto, `npm pack` buscaría los fuentes.
    delete value.scripts;
    writeFileSync(full, `${JSON.stringify(value, null, 2)}\n`);
  }
  const name = execSync('npm pack --silent', { cwd: join(dir, 'package'), env })
    .toString()
    .trim();
  return { version, path: join(dir, 'package', basename(name.split('\n').at(-1))) };
}

function main() {
  const published = execSync('npm view @mimi-ng/cli version', { env }).toString().trim();
  step(`Una app nueva, con la ${published} publicada`);
  const flags = '--style=tailwind --skip-git --defaults --ssr=false --ai-config=none';
  sh(`npx -y @angular/cli@${ANGULAR} new app ${flags} --package-manager=npm`, root);
  ngOk('add', `@mimi-ng/cli@${published}`, '--skip-confirmation');

  const installed = readJson('node_modules/@mimi-ng/cli/dist/registry.json').items;
  const names = (items, type) =>
    Object.keys(items).filter((name) => items[name].type === type && !LATER.includes(name));
  ngOk('g', 'mimi', ...names(installed, 'component'));
  // Dos páginas que se llamarían igual (login-01 y login-02): cada una con su nombre.
  const pageName = (item) => item.replace(/-(\d+)$/, (_, n) => (n === '01' ? '' : `-${+n}`));
  const addBlock = (name, items) =>
    items[name].kind === 'page'
      ? ngOk('g', 'mimi', name, `--name=${pageName(name)}`)
      : ngOk('g', 'mimi', name);
  for (const name of names(installed, 'block')) addBlock(name, installed);
  ngOk('g', 'mimi-theme', 'nube');

  step('Lo que hace la gente');
  const ours = project().filter((path) => /^(src\/|\.mimi\/|mimi\.json$)/.test(path));
  for (const path of ours) {
    writeFileSync(file(path), read(path).replace(/\r?\n/g, '\r\n'));
  }
  const badge = 'src/app/components/ui/badge/badge.ts';
  writeFileSync(file(badge), `${read(badge)}\r\nexport const MY_BADGE = 'mía';\r\n`);
  const latin = Buffer.from([0x3c, 0x70, 0x3e, 0xf1, 0x3c, 0x2f, 0x70, 0x3e]);
  mkdirSync(file('coverage'), { recursive: true });
  for (const path of ['src/legado.html', 'coverage/informe.html']) writeFileSync(file(path), latin);
  console.log('  CRLF en todo, dos archivos en Latin-1 y badge.ts con código propio');

  step('El paquete de la rama');
  const next = newer(published);
  sh(`npm install -D "${next.path}"`);
  check(
    readJson('node_modules/@mimi-ng/cli/package.json').version === next.version,
    `la CLI es la ${next.version}`,
  );

  step('Con un componente modificado, se detiene sin cambiar nada');
  const before = fingerprint();
  const stopped = ng('g', 'mimi', '--all');
  check(stopped.code !== 0, 'termina con error');
  check(
    /No se cambió nada/.test(stopped.out) && /--adapted/.test(stopped.out),
    'explica qué hacer',
  );
  check(/badge/.test(stopped.out), 'nombra badge');
  check(!/button se quedaría/.test(stopped.out), 'el CRLF no cuenta como una modificación');
  check(fingerprint() === before, 'no cambió ningún archivo');

  step('Actualizar todo');
  ngOk('g', 'mimi', '--all', '--adapted');
  const config = readJson('mimi.json');
  for (const group of ['components', 'blocks', 'themes']) {
    const old = Object.entries(config[group]).filter(([, entry]) => entry.version !== next.version);
    check(old.length === 0, `${group}: todos en la ${next.version}`);
  }
  check(read(badge).includes("export const MY_BADGE = 'mía';"), 'badge.ts conserva lo mío');
  for (const path of ['src/legado.html', 'coverage/informe.html']) {
    check(readFileSync(file(path)).equals(latin), `${path} sigue igual`);
  }
  const mixed = ours.filter((path) => existsSync(file(path)) && mixedEol(read(path)));
  check(mixed.length === 0, `ningún archivo con finales de línea mezclados ${mixed.join(', ')}`);
  const updated = fingerprint();
  ngOk('g', 'mimi', '--all');
  check(fingerprint() === updated, 'otra vez: no cambió ningún archivo');
  return next;
}

/** Dos `ng g mimi` a la vez: el que termina bien queda anotado entero. */
async function together(items) {
  step('Dos comandos a la vez');
  const start = (name) =>
    new Promise((done) => {
      const child = spawn(process.execPath, [ngBin(), 'g', 'mimi', name], { cwd: app, env });
      let out = '';
      child.stdout.on('data', (data) => (out += data));
      child.stderr.on('data', (data) => (out += data));
      child.on('close', (code) => done({ name, code, out }));
    });
  const runs = await Promise.all(['tree', 'timeline'].map(start));
  for (const { name, code, out } of runs) {
    console.log(`$ ng g mimi ${name} → ${code}\n${out}`);
    if (code !== 0) {
      check(/Otro comando de Mimi/.test(out), `${name} se detuvo y dice por qué`);
      ngOk('g', 'mimi', name);
    }
    check(readJson('mimi.json').components[name], `${name}, en mimi.json`);
    check(
      items[name].files.every((path) => {
        const key = path.replace(/^components\//, '');
        return readJson('.mimi/manifest.json').files[key];
      }),
      `${name}, en .mimi/manifest.json`,
    );
  }
}

/** Una ruta con todos los componentes, otra por Block, y `ng build`. */
function build(items) {
  step('Compilar los componentes y los Blocks');
  const registry = Object.entries(items);
  const components = registry.filter(([, item]) => item.type === 'component').map(([name]) => name);
  const blocks = registry.filter(([, item]) => item.type === 'block').map(([name]) => name);
  const { components: have, blocks: pages } = readJson('mimi.json');
  const missing = [...components.filter((n) => !have[n]), ...blocks.filter((n) => !pages[n])];
  check(missing.length === 0, `están los ${components.length} y los ${blocks.length} ${missing}`);

  const imports = components.map((name, i) => `import * as c${i} from '@/components/ui/${name}';`);
  writeFileSync(
    file('src/app/todos.ts'),
    `import { Component } from '@angular/core';
import { MY_BADGE } from '@/components/ui/badge/badge';
${imports.join('\n')}

@Component({ selector: 'app-todos', template: '{{ names.length }} {{ mine }}' })
export class Todos {
  protected readonly mine = MY_BADGE;
  protected readonly names = [${components.map((_, i) => `c${i}`).join(', ')}].flatMap(Object.keys);
}
`,
  );
  const lines = Object.entries(pages).map(([name, { path }]) => {
    if (path) {
      const routes = readdirSync(file(path)).find((entry) => entry.endsWith('.routes.ts'));
      const constant = /export const (\w+)/.exec(read(`${path}/${routes}`))[1];
      const from = `.${path.replace(/^src\/app/, '')}/${routes.replace(/\.ts$/, '')}`;
      return `  { path: '${name}', loadChildren: () => import('${from}').then((m) => m.${constant}) },`;
    }
    const klass = /export class (\w+)/.exec(read(`src/app/blocks/${name}/${name}.ts`))[1];
    return `  { path: '${name}', loadComponent: () => import('./blocks/${name}').then((m) => m.${klass}) },`;
  });
  writeFileSync(
    file('src/app/app.routes.ts'),
    `import type { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./todos').then((m) => m.Todos) },
${lines.join('\n')}
];
`,
  );
  const appConfig = read('src/app/app.config.ts');
  writeFileSync(
    file('src/app/app.config.ts'),
    `import { provideMimiTheme } from '@/components/ui/theme/provider';
import { MIMI_THEME_NUBE } from '@/components/ui/theme/nube';
${appConfig.replace(/providers:\s*\[/, 'providers: [provideMimiTheme(MIMI_THEME_NUBE),')}`,
  );
  check(read('src/app/app.config.ts').includes('provideMimiTheme('), 'el tema Nube, puesto');

  ngOk('build');
  const out = file('dist/app/browser');
  const css = readdirSync(out)
    .filter((name) => name.endsWith('.css'))
    .map((name) => readFileSync(join(out, name), 'utf8'))
    .join('\n');
  check(css.includes('--mimi-primary'), 'el CSS trae el tema');
  check(css.includes('border-dashed'), 'el CSS trae las utilidades de Tailwind');
}

try {
  main();
  const items = readJson('node_modules/@mimi-ng/cli/dist/registry.json').items;
  await together(items);
  // Lo que la rama agrega y la publicada no tenía, y el Block que se dejó para el final.
  const config = readJson('mimi.json');
  for (const [name, item] of Object.entries(items)) {
    const known = item.type === 'component' ? config.components : config.blocks;
    if (['component', 'block'].includes(item.type) && !known[name]) ngOk('g', 'mimi', name);
  }
  build(items);
  console.log('\nTodo bien.');
} finally {
  if (!folder) rmSync(root, { recursive: true, force: true, maxRetries: 5, retryDelay: 500 });
}
