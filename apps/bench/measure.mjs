// Cuánto tardan las listas y las tablas largas (0.13.0, tanda 2), en Chromium y con acciones reales.
// Falla si algo pasa de su tope: los topes son holgados, para una máquina lenta; están para que no
// vuelva un coste que crece con el cuadrado de las filas.
// Uso: pnpm bench (compila y corre esto), o node apps/bench/measure.mjs [caso] [filas,filas] [carpeta]
// Con `ALL=1`, mide también los tamaños que pasan del límite documentado de un caso.
import { spawn } from 'node:child_process';
import { chromium } from '@playwright/test';
import { checkScroll } from './scroll.mjs';

const PORT = 4325;
const ORIGIN = `http://127.0.0.1:${PORT}`;
const [only = '', sizes = '1000,10000', dir = 'dist/bench/browser'] = process.argv.slice(2);
const SIZES = sizes.split(',').map(Number);
/** Nada espera más que esto: lo que no llega, está colgado. */
const HUNG = 30_000;

const option = '[role="option"]';
const all = '[role="checkbox"][aria-label]';

/** Cada caso: su dirección, los tamaños y sus pasos (`[nombre, acción, tope en ms]`). */
const CASES = {
  select: {
    query: 'c=select',
    steps: [
      ['abrir', (page) => page.locator('button[role=combobox]').click(), 1000, option],
      ['buscar «99»', (page) => page.keyboard.type('99'), 1000],
      [
        'borrar la búsqueda',
        (page) => page.keyboard.press('Control+A').then(() => page.keyboard.press('Delete')),
        1000,
      ],
      ['20 flechas', (page) => press(page, 'ArrowDown', 20), 1500],
      ['Av Pág × 10', (page) => press(page, 'PageDown', 10), 1500],
    ],
  },
  'select, elegida la última': {
    query: 'c=select&v=last',
    steps: [['abrir', (page) => page.locator('button[role=combobox]').click(), 1000, option]],
  },
  combobox: {
    query: 'c=combobox',
    steps: [
      ['abrir', (page) => page.locator('input[role=combobox]').click(), 1000, option],
      ['buscar «99»', (page) => page.keyboard.type('99'), 1000],
      ['elegir', (page) => page.keyboard.press('Enter'), 1000],
    ],
  },
  command: {
    query: 'c=command',
    steps: [
      ['buscar «99»', (page) => page.locator('mimi-command input').pressSequentially('99'), 1000],
      ['borrar la búsqueda', (page) => page.keyboard.press('Escape'), 1000],
      ['20 flechas', (page) => press(page, 'ArrowDown', 20), 1500],
    ],
  },
  'data table, de 10 en 10': {
    query: 'c=table&ps=10',
    steps: [
      [
        'ordenar por nombre',
        (page) => page.locator('button[data-slot=sort]').first().click(),
        1000,
      ],
      ['ordenar por saldo', (page) => page.locator('button[data-slot=sort]').nth(2).click(), 1000],
      ['elegir la página', (page) => page.locator(all).first().click(), 1000],
    ],
  },
  'data table, sin páginas': {
    query: 'c=table',
    max: 1000,
    steps: [
      ['elegir todas', (page) => page.locator(all).first().click(), 5000],
      ['quitar todas', (page) => page.locator(all).first().click(), 5000],
    ],
  },
  'mimiTableState, sin páginas': {
    query: 'c=state',
    steps: [
      ['elegir todas', (page) => page.locator(all).first().click(), 3000],
      ['quitar todas', (page) => page.locator(all).first().click(), 3000],
      ['ordenar por nombre', (page) => page.locator('th button').last().click(), 3000],
    ],
  },
  tree: {
    query: 'c=tree',
    max: 1000,
    steps: [
      ['abrir todo', (page) => page.locator('#open').click(), 3000],
      ['marcar una carpeta', (page) => page.locator('[role=treeitem]').first().click(), 1500],
      ['20 flechas', (page) => press(page, 'ArrowDown', 20), 1500],
    ],
  },
  // Poner muchas piezas pequeñas de una vez, y la tabla de HTML para comparar.
  ...Object.fromEntries(
    [
      ['buttons', 'botones'],
      ['checkboxes', 'casillas'],
      ['inputs', 'campos'],
      ['options', 'Select con opciones declaradas'],
      ['table', 'filas de Table', Infinity],
      ['native-table', 'filas de una tabla de HTML', Infinity],
    ].map(([what, name, max = 1000]) => [
      `montar ${name}`,
      {
        query: `c=mount&what=${what}`,
        max,
        steps: [['mostrar', (page) => page.locator('#show').click(), 5000]],
      },
    ]),
  ),
};

async function press(page, key, times) {
  for (let i = 0; i < times; i++) await page.keyboard.press(key);
}

const painted = (page) =>
  page.evaluate(
    () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done(0)))),
  );

const hung = Symbol('colgado');
const within = (work) => {
  let timer;
  const late = new Promise((done) => (timer = setTimeout(() => done(hung), HUNG)));
  return Promise.race([work, late]).finally(() => clearTimeout(timer));
};

const server = spawn(process.execPath, ['apps/docs/e2e/serve.mjs', dir, String(PORT)], {
  stdio: ['ignore', 'pipe', 'inherit'],
});
await new Promise((done, fail) => {
  server.stdout.once('data', done);
  server.once('exit', () => fail(new Error('El servidor no arrancó.')));
});

const slow = [];
const table = [];
const browser = await chromium.launch();
try {
  for (const [name, { query, steps, max = Infinity }] of Object.entries(CASES)) {
    if (!name.includes(only)) continue;
    const rows = steps.map(([step]) => ({ caso: name, paso: step }));
    // Por encima de su `max` un caso se mide, pero sin tope: es un límite documentado.
    for (const n of SIZES.filter((size) => size <= max || process.env['ALL'])) {
      const late = n <= max ? slow : [];
      const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
      page.on('pageerror', (error) => late.push(`${name}, ${n}: ${error}`));
      page.setDefaultTimeout(HUNG);
      const opened = await page
        .goto(`${ORIGIN}/?${query.replace('last', n - 1)}&n=${n}`)
        .then(() => within(painted(page)))
        .catch((error) => error);
      if (opened) {
        rows[0][n] = 'colgado';
        late.push(`${name}, ${n}: la página no abre`);
      }
      for (const [i, [step, act, limit, until]] of opened ? [] : steps.entries()) {
        const start = performance.now();
        const done = await within(
          (async () => {
            await act(page);
            if (until) await page.locator(until).first().waitFor();
            await painted(page);
          })().catch((error) => error),
        );
        if (done) {
          rows[i][n] = done === hung ? 'colgado' : 'error';
          late.push(`${name}, ${n}: «${step}» ${done === hung ? 'no termina' : done.message}`);
          break;
        }
        const time = Math.round(performance.now() - start);
        rows[i][n] = time;
        if (time > limit) late.push(`${name}, ${n}: «${step}» tarda ${time} ms (tope: ${limit})`);
      }
      // Una página colgada no se cierra: se cierra el navegador entero, al final.
      await Promise.race([page.close(), new Promise((done) => setTimeout(done, 2000))]);
    }
    table.push(...rows);
  }
  if (!only) for (const failure of await checkScroll(ORIGIN)) slow.push(failure);
} finally {
  await Promise.race([browser.close(), new Promise((done) => setTimeout(done, 5000))]);
  server.kill();
}

console.log(`Milisegundos, por número de filas:\n`);
console.log(
  `| Caso | Paso | ${SIZES.join(' | ')} |\n| --- | --- |${' ---: |'.repeat(SIZES.length)}`,
);
for (const row of table)
  console.log(`| ${row.caso} | ${row.paso} | ${SIZES.map((n) => row[n] ?? '—').join(' | ')} |`);
if (slow.length) {
  console.log(`\n${slow.length} fallos:\n${slow.join('\n')}`);
  process.exit(1);
}
process.exit(0);
