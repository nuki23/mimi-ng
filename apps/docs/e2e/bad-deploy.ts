import fs from 'node:fs';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import path from 'node:path';

/**
 * El sitio durante un despliegue, para `asset-recovery.spec.ts`: un servidor del sitio compilado
 * que a algunos archivos les contesta `index.html` con estado 200, como Cloudflare con
 * `not_found_handling`, y con la caché de un año que tenían hasta el 25/12/2026. Así se prueba
 * también a quien ya guardó una respuesta mala.
 *
 * Es un servidor y no `page.route` porque las rutas de Playwright apagan la caché del navegador, y
 * el fallo está justo ahí. Por lo mismo quita del HTML las fuentes de Google (sin recursos
 * externos).
 */
const DIST = 'dist/docs/browser';
const YEAR = 'public, max-age=31536000, immutable';
const TYPES: Record<string, string> = {
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.json': 'application/json',
};
const EXTERNAL_LINKS = /<link[^>]+https:\/\/fonts\.[^>]+>/g;

export interface BadDeploy {
  origin: string;
  /** Las próximas `times` respuestas de `file` son `index.html`. */
  break(file: string, times: number): void;
  /** La página llega en dos partes: lo que va desde el script `main`, `ms` después. */
  slowTail(ms: number): void;
  /** Cuántas veces se pidió una página (una carga o una recarga). */
  loads(): number;
  /** Cuántas veces se pidió un archivo al servidor (lo que sale de la caché no cuenta). */
  requests(file: string): number;
  close(): Promise<void>;
}

export async function startBadDeploy(): Promise<BadDeploy> {
  const index = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8').replace(EXTERNAL_LINKS, '');
  const broken = new Map<string, number>();
  const asked = new Map<string, number>();
  const tail = index.indexOf('<script src="main-');
  let loads = 0;
  let wait = 0;

  const server = http.createServer((req, res) => {
    const file = new URL(req.url ?? '/', 'http://localhost').pathname.slice(1);
    asked.set(file, (asked.get(file) ?? 0) + 1);
    if (req.headers.accept?.startsWith('text/html')) loads++;
    const left = broken.get(file) ?? 0;
    if (left > 0) broken.set(file, left - 1);
    const type = left > 0 ? undefined : TYPES[path.extname(file)];
    const found = type && fs.existsSync(path.join(DIST, file));
    res.writeHead(200, {
      'content-type': found ? type : 'text/html; charset=utf-8',
      'cache-control': /^(main|chunk|polyfills|styles)-/.test(file)
        ? YEAR
        : 'public, max-age=0, must-revalidate',
    });
    if (wait && !found && req.headers.accept?.startsWith('text/html')) {
      res.write(index.slice(0, tail));
      setTimeout(() => res.end(index.slice(tail)), wait);
    } else res.end(found ? fs.readFileSync(path.join(DIST, file)) : index);
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));

  return {
    origin: `http://127.0.0.1:${(server.address() as AddressInfo).port}`,
    break: (file, times) => void broken.set(file, times),
    slowTail: (ms) => void (wait = ms),
    loads: () => loads,
    requests: (file) => asked.get(file) ?? 0,
    close: () =>
      new Promise((resolve) => {
        server.close(() => resolve());
        server.closeAllConnections();
      }),
  };
}

/** Un archivo que carga `index.html`, por su prefijo (`main`, `styles`). */
export function initialFile(prefix: 'main' | 'styles', extension: 'js' | 'css'): string {
  const html = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');
  const file = new RegExp(`"(${prefix}-[\\w-]+\\.${extension})"`).exec(html)?.[1];
  if (!file) throw new Error(`index.html no carga ningún ${prefix}-*.${extension}`);
  return file;
}

/** El archivo diferido que define un componente, por su selector. */
export function chunkOf(selector: string): string {
  const files = fs
    .readdirSync(DIST)
    .filter((name) => /^chunk-.+\.js$/.test(name))
    .filter((name) =>
      new RegExp(`selectors:\\[\\[["'\`]${selector}["'\`]`).test(
        fs.readFileSync(path.join(DIST, name), 'utf8'),
      ),
    );
  if (files.length !== 1) {
    throw new Error(`${selector}: se esperaba un chunk y hay ${files.length}`);
  }
  return files[0];
}
