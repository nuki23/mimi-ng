// Mimi con SSR (0.13.0, protección 2): todos los ejemplos de la documentación, los Blocks con sus
// estados y los casos de `src/cases.ts`, pintados por @angular/ssr y retomados en Chromium.
// Falla con un error o un aviso del servidor, con contenido que falte antes de hidratar o con un
// aviso en la consola al hidratar, a 1280 y a 390 px.
// Uso: pnpm ssr (compila y corre esto), o node apps/ssr/check.mjs [parte de la ruta]
import { createReadStream, existsSync, statSync } from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { format } from 'node:util';
import { chromium } from '@playwright/test';

const BROWSER_DIR = path.resolve('dist/ssr/browser');
const WIDTHS = [1280, 390];
const PAGES_AT_ONCE = 4;
const TYPES = {
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
};

/**
 * Lo que solo puede poner el navegador, con su motivo. Es lo único que puede faltar en el HTML del
 * servidor, y una excepción que ya no hace falta también falla.
 */
const BROWSER_ONLY = [
  {
    why: 'El servidor no sabe el ancho: manda la tabla entera y el teléfono la pasa a tarjetas.',
    route: /^\/(c\/data-table|b\/table-01)/,
    width: 390,
    item: /^(role=(table|rowgroup|row|columnheader|cell|status)|«Search and filter»|<svg>)$/,
  },
  {
    why: 'Los roles de una fila sin directiva se ponen después de pintar.',
    route: /^\/c\/table$/,
    item: /^role=row$/,
  },
  {
    why: '`@defer`: el servidor manda el selector de tamaño dibujado y sin función.',
    route: /^\/(c\/(data-table|pagination)|b\/table-01)/,
    item: /^role=combobox$/,
  },
  {
    why: 'aria crea la lista de Command después de pintar. Es para buscar, no contenido.',
    route: /^\/c\/command$/,
    // Sin `combobox`: el campo donde se busca sí tiene que llegar.
    item: /^(role=(listbox|option|presentation|status)|«.+»|<svg>)$/,
  },
  {
    why: 'El medidor lee lo escrito en el campo.',
    route: /^\/c\/password$/,
    // «Met:», la marca de un requisito cumplido para el lector (0.13.0).
    item: /^«(Weak|Medium|Strong|Met:)»$/,
  },
  {
    why: 'La cuenta atrás empieza en el navegador.',
    route: /^\/b\/otp-01$/,
    item: /^«Resend in /,
  },
  {
    why: 'La capa de carga la pone el navegador; el contenido de debajo sí llega.',
    route: /^\/x\/busy$/,
    item: /^(«Loading…»|<svg>)$/,
  },
];
const used = new Set();
const onlyInBrowser = (route, width, item) => {
  const found = BROWSER_ONLY.find(
    (e) => e.route.test(route) && (!e.width || e.width === width) && e.item.test(item),
  );
  if (found) used.add(found);
  return !!found;
};

// El servidor corre en este mismo proceso: lo que escribe en la consola es de la petición en curso.
let written = [];
for (const level of ['error', 'warn']) {
  const original = console[level];
  console[level] = (...args) => {
    written.push(format(...args));
    if (process.env['DEBUG']) original(...args);
  };
}

const { reqHandler, paths: all } = await import('../../dist/ssr/server/server.mjs');
const paths = all.filter((route) => route.includes(process.argv[2] ?? ''));
if (!paths.length) {
  console.log(`Ninguna página contiene «${process.argv[2] ?? ''}».`);
  process.exit(1);
}
const failures = [];
const fail = (route, what) =>
  failures.push(`${route}\n    ${what.trim().split('\n').slice(0, 6).join('\n    ')}`);

const server = http.createServer((request, response) => {
  const file = path.join(BROWSER_DIR, new URL(request.url, 'http://localhost').pathname);
  if (file.startsWith(BROWSER_DIR + path.sep) && existsSync(file) && statSync(file).isFile()) {
    response.writeHead(200, {
      'content-type': TYPES[path.extname(file)] ?? 'application/octet-stream',
      'cache-control': 'no-store',
    });
    createReadStream(file).pipe(response);
    return;
  }
  void reqHandler(request, response, (error) => {
    response.writeHead(error ? 500 : 404).end(String(error ?? ''));
  });
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const origin = `http://127.0.0.1:${server.address().port}`;

// ── El servidor: una página por vez, para saber de quién es cada error ──────────────────

const html = new Map();
for (const route of paths) {
  written = [];
  const response = await fetch(origin + route);
  html.set(route, await response.text());
  if (response.status !== 200) fail(route, `responde ${response.status}`);
  for (const message of new Set(written)) fail(route, `servidor: ${message}`);
}
console.log(`Servidor: ${paths.length} páginas.`);

// ── El navegador: retoma cada página y se compara con lo que mandó el servidor ──────────

/** Lo que falta en el HTML del servidor (corre en el navegador): textos, roles e íconos. */
function missing(serverHtml) {
  const read = (root) => {
    const found = [];
    for (const element of root.querySelectorAll('*')) {
      const role = element.getAttribute('role');
      if (role) found.push(`role=${role}`);
      if (element.localName === 'svg') found.push('<svg>');
      for (const node of element.childNodes) {
        const text = node.nodeType === 3 ? node.textContent.replace(/\s+/g, ' ').trim() : '';
        if (text) found.push(`«${text}»`);
      }
    }
    return found;
  };
  const server = new DOMParser().parseFromString(serverHtml, 'text/html');
  return Array.from(document.querySelectorAll('[data-example]')).flatMap((section) => {
    const { example } = section.dataset;
    const before = read(server.querySelector(`[data-example="${example}"]`) ?? server.head);
    const lost = read(section).filter((item) => {
      const i = before.indexOf(item);
      if (i >= 0) before.splice(i, 1);
      return i < 0;
    });
    return [{ example, lost }];
  });
}

/**
 * Los ids rotos (corre en el navegador). Los de Mimi salen de contadores del módulo: el servidor
 * sigue contando entre peticiones y el navegador empieza de cero, así que no son los mismos. Al
 * retomar la página Angular los reescribe todos; si quedara uno viejo, algo apuntaría al vacío.
 */
function brokenIds() {
  const ids = Array.from(document.querySelectorAll('[id]'), (element) => element.id);
  const repeated = ids.filter((id, i) => ids.indexOf(id) !== i);
  const lost = ['for', 'aria-labelledby', 'aria-describedby'].flatMap((name) =>
    Array.from(document.querySelectorAll(`[data-example] [${name}]`)).flatMap((element) =>
      (element.getAttribute(name) ?? '')
        .split(/\s+/)
        .filter((id) => id && !document.getElementById(id))
        .map((id) => `${name}="${id}" en <${element.localName}>`),
    ),
  );
  return [...repeated.map((id) => `id repetido: ${id}`), ...lost];
}

const browser = await chromium.launch();
try {
  for (const width of WIDTHS) {
    const context = await browser.newContext({
      viewport: { width, height: 800 },
      reducedMotion: 'reduce',
      locale: 'es-ES',
    });
    // Los datos que un ejemplo «pide» con un retraso no llegan nunca: así se compara siempre el
    // mismo momento, el de justo después de hidratar, también en una máquina lenta.
    await context.addInitScript(() => {
      const later = window.setTimeout;
      window.setTimeout = (run, ms, ...args) => later(run, ms >= 200 ? 2 ** 31 - 1 : ms, ...args);
    });
    const queue = [...paths];
    const work = async () => {
      for (let route = queue.shift(); route; route = queue.shift()) {
        const where = `${route} (${width} px)`;
        const page = await context.newPage();
        const messages = new Set();
        page.on('pageerror', (error) => messages.add(String(error)));
        page.on('console', (message) => {
          if (['error', 'warning'].includes(message.type())) messages.add(message.text());
        });
        const hydrated = page.waitForEvent('console', {
          predicate: (message) => message.text().startsWith('Angular hydrated'),
          timeout: 20_000,
        });
        try {
          await page.goto(origin + route);
          const summary = (await hydrated).text();
          if (!/ 0 component\(s\) were skipped/.test(summary)) fail(where, summary);
          await page.waitForTimeout(300);
          for (const { example, lost } of await page.evaluate(missing, html.get(route))) {
            const items = lost.filter((item) => !onlyInBrowser(route, width, item));
            if (!items.length) continue;
            const some = items.slice(0, 8).join(', ');
            fail(where, `falta en el HTML del servidor (ejemplo ${example}): ${some}`);
          }
          for (const what of await page.evaluate(brokenIds)) fail(where, what);
        } catch (error) {
          hydrated.catch(() => undefined);
          fail(where, String(error));
        }
        for (const message of messages) fail(where, `consola: ${message}`);
        await page.close();
      }
    };
    await Promise.all(Array.from({ length: PAGES_AT_ONCE }, work));
    await context.close();
    console.log(`Navegador a ${width} px: ${paths.length} páginas.`);
  }
} finally {
  await browser.close();
  server.close();
}

if (!process.argv[2]) {
  for (const exception of BROWSER_ONLY) {
    if (!used.has(exception)) fail('BROWSER_ONLY', `sobra: ${exception.why}`);
  }
}
if (failures.length) {
  console.log(`\n${failures.length} fallos:\n\n${failures.join('\n')}`);
  process.exit(1);
}
console.log('SSR: sin errores, sin contenido que falte y sin avisos al hidratar.');
process.exit(0);
