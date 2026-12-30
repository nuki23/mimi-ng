// El aspecto de todos los componentes en los seis temas, en claro y oscuro (0.13.0, protección 5).
// Informa, no falla: lo que mide y puede fallar es `six-themes.spec.ts`.
//
//   node apps/docs/e2e/looks.mjs sheets <sitio> <carpeta>
//       Doce láminas: una por tema y modo, con el primer ejemplo de cada componente.
//   node apps/docs/e2e/looks.mjs compare <sitio de main> <sitio de la rama> <carpeta>
//       La misma imagen de cada ejemplo en los dos sitios; guarda solo las distintas.
//
// <sitio> es una dirección o una carpeta compilada (`dist/docs/browser`). `ONLY=button,select` mira
// solo esas páginas. Las imágenes nunca entran al repo.
import { spawn } from 'node:child_process';
import { appendFileSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from '@playwright/test';

const [mode, ...args] = process.argv.slice(2);
const THEMES = ['mimi', 'mono', 'simple', 'nube', 'tinta', 'pop'];
const MODES = ['claro', 'oscuro'];
const only = process.env.ONLY?.split(',');
const names = readdirSync('apps/docs/src/app/pages/docs/components', { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && (!only || only.includes(entry.name)))
  .map((entry) => entry.name);

const servers = [];
/** La dirección de un sitio; si es una carpeta, la sirve en un puerto propio. */
async function serve(site, port) {
  if (site.startsWith('http')) return site;
  const child = spawn(process.execPath, ['apps/docs/e2e/serve.mjs', site, `${port}`], {
    stdio: 'ignore',
  });
  servers.push(child);
  const url = `http://127.0.0.1:${port}`;
  for (let i = 0; i < 60; i++) {
    if ((await fetch(url).catch(() => null))?.ok) return url;
    await new Promise((done) => setTimeout(done, 500));
  }
  throw new Error(`${site} no arranca`);
}

/** Abre la página de un componente y deja solo sus ejemplos. `null`: no existe en este sitio. */
async function open(context, site, name) {
  const page = await context.newPage();
  await page.route(
    (url) => url.origin !== new URL(site).origin && url.protocol.startsWith('http'),
    (route) => route.abort(),
  );
  await page.goto(`${site}/docs/components/${name}`);
  const first = page.locator('[data-slot="example-preview"]').first();
  if (
    !(await first.waitFor({ timeout: 15_000 }).then(
      () => true,
      () => false,
    ))
  ) {
    await page.close();
    return null;
  }
  await page.addStyleTag({
    content: `*, *::before, *::after { animation: none !important; transition: none !important;
        caret-color: transparent !important; }
      .looks-off { display: none !important; }
      .looks-way { display: block !important; width: auto !important; max-width: none !important;
        overflow: visible !important; }`,
  });
  await page.evaluate(() => {
    const previews = [...document.querySelectorAll('[data-slot="example-preview"]')];
    for (const el of document.querySelectorAll('details')) el.open = true;
    const keep = new Set();
    for (const el of previews) {
      el.style.width = '738px';
      for (let n = el.parentElement; n && n !== document.body; n = n.parentElement) keep.add(n);
    }
    for (const el of keep) el.classList.add('looks-way');
    const hide = (el) => {
      for (const child of el.children) {
        if (previews.includes(child)) continue;
        if (keep.has(child)) hide(child);
        else if (!/^(SCRIPT|STYLE)$/.test(child.tagName)) child.classList.add('looks-off');
      }
    };
    hide(document.querySelector('app-root'));
  });
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  await page.setViewportSize({ width: 1280, height: Math.max(900, height) });
  return page;
}

async function dress(page, theme, scheme) {
  await page.evaluate(
    ([id, dark]) => {
      document.documentElement.classList.toggle('dark', dark);
      localStorage.setItem('mimi-docs-preset', id);
      dispatchEvent(new StorageEvent('storage', { key: 'mimi-docs-preset' }));
    },
    [theme, scheme === 'oscuro'],
  );
  await page.waitForFunction((id) => {
    const style = document.getElementById('mimi-docs-preset');
    return id === 'mimi' ? !style : style?.dataset.theme === id;
  }, theme);
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
}

/** Las imágenes de los ejemplos de una página, por CDP: `screenshot()` se espera en algunas. */
async function shoot(page, cdp, limit) {
  const boxes = await page.evaluate(() =>
    [...document.querySelectorAll('[data-slot="example-preview"]')].map((el) => {
      const { left, top, width, height } = el.getBoundingClientRect();
      return { x: left + scrollX, y: top + scrollY, width, height, scale: 1 };
    }),
  );
  const shots = [];
  for (const clip of boxes.slice(0, limit)) {
    const { data } = await cdp.send('Page.captureScreenshot', { format: 'png', clip });
    shots.push(data);
  }
  return shots;
}

const browser = await chromium.launch();
async function newContext() {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 900 },
    reducedMotion: 'reduce',
    locale: 'es-ES',
    timezoneId: 'America/Bogota',
  });
  await context.clock.setFixedTime(new Date('2026-11-16T15:00:00Z'));
  await context.addInitScript(() => {
    localStorage.setItem('mimi-docs-size', 'md');
    localStorage.setItem('mimi-docs-theme', 'light');
  });
  return context;
}

async function sheets(site, dir) {
  mkdirSync(dir, { recursive: true });
  const url = await serve(site, 4396);
  const cells = new Map();
  for (const name of names) {
    const context = await newContext();
    const page = await open(context, url, name);
    if (page) {
      const cdp = await context.newCDPSession(page);
      for (const theme of THEMES) {
        for (const scheme of MODES) {
          await dress(page, theme, scheme);
          const [shot] = await shoot(page, cdp, 1);
          const key = `${theme}-${scheme}`;
          cells.set(key, [...(cells.get(key) ?? []), { name, shot }]);
        }
      }
    }
    await context.close();
  }
  const page = await browser.newPage({ viewport: { width: 2360, height: 900 } });
  for (const [key, shots] of cells) {
    const dark = key.endsWith('oscuro');
    // Con doctype: sin él, el cuerpo mide lo que la ventana y las columnas se van de lado.
    await page.setContent(`<!doctype html><body style="margin:24px;font:600 15px system-ui;columns:4;column-gap:24px;
        background:${dark ? '#111' : '#eee'};color:${dark ? '#eee' : '#111'}">
      ${shots
        .map(
          ({ name, shot }) => `<figure style="margin:0 0 24px;break-inside:avoid">
            <figcaption style="margin-bottom:6px">${name}</figcaption>
            <img style="width:100%" src="data:image/png;base64,${shot}"></figure>`,
        )
        .join('')}</body>`);
    await page.screenshot({ path: join(dir, `${key}.png`), fullPage: true });
    console.log(`${key}: ${shots.length} componentes`);
  }
}

async function compare(before, after, dir) {
  mkdirSync(dir, { recursive: true });
  const [a, b] = [await serve(before, 4397), await serve(after, 4398)];
  const lines = [];
  let total = 0;
  let different = 0;
  for (const name of names) {
    const contexts = [await newContext(), await newContext()];
    const pages = [await open(contexts[0], a, name), await open(contexts[1], b, name)];
    if (!pages[0] || !pages[1]) {
      lines.push(`- **${name}**: ${pages[0] ? 'ya no está' : 'nuevo'}`);
    } else {
      const cdps = await Promise.all(pages.map((page, i) => contexts[i].newCDPSession(page)));
      const changed = [];
      for (const theme of THEMES) {
        for (const scheme of MODES) {
          const [x, y] = await Promise.all(
            pages.map(async (page, i) => {
              await dress(page, theme, scheme);
              return shoot(page, cdps[i]);
            }),
          );
          for (let i = 0; i < Math.max(x.length, y.length); i++) {
            total++;
            if (x[i] === y[i]) continue;
            different++;
            const file = `${name}-${i + 1}-${theme}-${scheme}`;
            if (x[i]) writeFileSync(join(dir, `${file}-main.png`), x[i], 'base64');
            if (y[i]) writeFileSync(join(dir, `${file}-rama.png`), y[i], 'base64');
            changed.push(`${theme} ${scheme} (${i + 1})`);
          }
        }
      }
      if (changed.length) lines.push(`- **${name}**: ${changed.join(', ')}`);
    }
    await Promise.all(contexts.map((context) => context.close()));
  }
  const report = [
    `### Aspecto frente a main: ${different} imágenes distintas de ${total}`,
    '',
    ...(lines.length ? lines : ['Nada cambia.']),
    '',
  ].join('\n');
  console.log(report);
  writeFileSync(join(dir, 'resumen.md'), report);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, report);
}

try {
  if (mode === 'sheets' && args.length === 2) await sheets(...args);
  else if (mode === 'compare' && args.length === 3) await compare(...args);
  else {
    console.error('Uso: looks.mjs sheets <sitio> <carpeta> | compare <main> <rama> <carpeta>');
    process.exitCode = 1;
  }
} finally {
  await browser.close();
  for (const child of servers) child.kill();
}
