import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Page } from '@playwright/test';
import { SITE_PRESETS } from '../src/app/core/site-preset.service';
import { expect, navPaths, openDoc, test } from './fixtures';
import {
  type Finding,
  checkContrast,
  checkFocus,
  checkLayout,
  checkMotion,
  installChecker,
} from './theme-check';
import { EXCEPTIONS } from './theme-exceptions';

/**
 * Protección 5 de la 0.13.0: todos los componentes, en los seis temas, en claro y oscuro, y en sm,
 * md y lg. La lista sale del menú de la documentación y los temas, del sitio: uno nuevo entra solo.
 *
 * - Colores (1280 px, md): texto 4,5:1; íconos, bordes de campos, pistas, lo elegido y el foco, 3:1.
 * - Medidas (1280 y 390 px, en los tres tamaños): ningún texto cortado o fuera de su caja, y nada
 *   que se salga a lo ancho.
 * - Movimiento: en Tinta no se mueve nada, salvo lo que carga; con movimiento reducido, nada.
 *
 * Cada página se mide cerrada y con un panel abierto. Lo que hoy no cumple está en
 * `theme-exceptions.ts` con su motivo; una excepción que ya cumple hace fallar la prueba. Todo lo
 * medido queda en `tmp/e2e/themes/`.
 */
const THEMES = SITE_PRESETS.map(({ id }) => id);
const MODES = ['light', 'dark'] as const;
const PREVIEW = '[data-slot="example-preview"]';
const PANEL = ':is(.cdk-overlay-pane, mimi-toaster)';
const SOURCE = 'packages/ui-core/src/lib/components';

/** Lo que abre un panel. Los que no se abren con un clic en un disparador, uno por uno. */
const TRIGGER = `:is([aria-haspopup]:not([aria-haspopup=false]), [role=combobox]):not(:disabled, [aria-disabled=true], [readonly])`;
const OPENERS: Record<string, (page: Page) => Promise<void>> = {
  'context-menu': (page) =>
    page.locator(`${PREVIEW} [mimicontextmenutrigger]`).first().click({ button: 'right' }),
  command: (page) => page.locator(`${PREVIEW} button:has(kbd)`).first().click(),
  tooltip: (page) => page.locator(`${PREVIEW} button:enabled`).first().focus(),
  toast: (page) => page.locator(`${PREVIEW} button:enabled`).first().click(),
  confirm: (page) => page.locator(`${PREVIEW} button:enabled`).first().click(),
  loading: (page) => page.locator(`${PREVIEW} button:enabled`).first().click(),
  'image-preview': (page) => page.locator(`${PREVIEW} button:enabled`).first().click(),
};

/** ¿El componente pinta algo en un panel del cdk? */
const hasPanel = (name: string) =>
  readdirSync(join(SOURCE, name))
    .filter((file) => file.endsWith('.ts') && !file.endsWith('.spec.ts'))
    .some((file) =>
      /from '(@angular\/cdk\/(overlay|dialog)|@\/components\/ui\/utils\/(overlay|sheet))'/.test(
        readFileSync(join(SOURCE, name, file), 'utf8'),
      ),
    );

/** Abre un panel de la página. `false`: esta página no tiene. */
async function openPanel(page: Page, name: string): Promise<boolean> {
  const opener = OPENERS[name];
  const trigger = page.locator(`${PREVIEW} ${TRIGGER}`).locator('visible=true').first();
  if (opener) {
    // Tab antes: el Tooltip solo se abre con el foco del teclado.
    await page.keyboard.press('Tab');
    await opener(page);
  } else if ((await trigger.count()) > 0) {
    await trigger.click();
  } else {
    return false;
  }
  await expect(page.locator(`${PANEL} *`).locator('visible=true').first()).toBeAttached();
  // Abierto del todo: sin nada a medio entrar ni colocar.
  await page.evaluate(async () => {
    const late = new Promise((done) => setTimeout(done, 1000));
    const ends = document
      .getAnimations()
      .map((a) =>
        a.effect?.getTiming().iterations === Infinity ? null : a.finished.catch(() => null),
      );
    await Promise.race([Promise.all(ends), late]);
  });
  // Se abrió con un clic: lo que enfocó no lo enseña. Tras una tecla, ir y volver sí.
  await page.keyboard.press('Shift');
  await page.evaluate(async (panel) => {
    const active = document.activeElement as HTMLElement | null;
    const stops = [...document.querySelectorAll<HTMLElement>(`${panel} :is(button, input, a)`)];
    const other = stops.find((el) => el !== active && el.tabIndex >= 0 && el.checkVisibility());
    if (active?.closest(panel) && other) {
      other.focus({ preventScroll: true });
      active.focus({ preventScroll: true });
    }
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
  }, PANEL);
  return true;
}

/** Un aviso se cierra solo, y un buscador, al perder el foco: se vuelve a abrir. */
async function keepOpen(page: Page, name: string, scope: string): Promise<void> {
  if (scope !== PANEL) return;
  if ((await page.locator(`${PANEL} *`).locator('visible=true').count()) === 0)
    await openPanel(page, name);
}

async function useTheme(page: Page, theme: string): Promise<void> {
  await page.evaluate((id) => {
    localStorage.setItem('mimi-docs-preset', id);
    dispatchEvent(new StorageEvent('storage', { key: 'mimi-docs-preset' }));
  }, theme);
  const style = page.locator('style#mimi-docs-preset');
  if (theme === 'mimi') await expect(style).toHaveCount(0);
  else await expect(style).toHaveAttribute('data-theme', theme);
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
}

/** Compara lo encontrado con las excepciones y deja las dos cosas por escrito. */
function settle(name: string, kind: string, all: Map<string, Finding[]>): void {
  const mine = EXCEPTIONS.filter((e) => e.kind === kind && e.components.includes(name));
  const used = new Set<string>();
  const left: string[] = [];
  const rows: string[] = [];
  for (const [where, findings] of all) {
    const byTarget = new Map<string, Finding[]>();
    for (const finding of findings) {
      const key = `${finding.rule}: ${finding.target}`;
      byTarget.set(key, [...(byTarget.get(key) ?? []), finding]);
    }
    for (const [key, group] of byTarget) {
      const [{ rule, target }] = group;
      const details = [...new Set(group.map(({ detail }) => detail))].slice(0, 4).join(' · ');
      const exception = mine.find(
        (e) => e.rule === rule && e.target.test(target) && e.at.includes(where),
      );
      rows.push(`${where} | ${key} | ${details} | ${exception?.until ?? 'SIN EXCEPCIÓN'}`);
      if (exception) used.add(`${EXCEPTIONS.indexOf(exception)} ${where}`);
      else left.push(`${where} · ${key} (${details})`);
    }
  }
  const dir = join('tmp', 'e2e', 'themes');
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, `${name}-${kind}.txt`), rows.join('\n'));

  const fixed = mine.filter((e) => !e.varies);
  const stale = fixed.flatMap((e) =>
    e.at
      .filter((where) => all.has(where) && !used.has(`${EXCEPTIONS.indexOf(e)} ${where}`))
      .map((where) => `${where} · ${e.rule}: ${e.target} (${e.reason})`),
  );
  expect.soft(left, 'nada por debajo de lo que se pide').toEqual([]);
  expect.soft(stale, 'excepciones que ya cumplen: quítalas de theme-exceptions.ts').toEqual([]);
}

test.describe.configure({ timeout: 180_000 });
// Una traza guarda la página en cada paso, y aquí hay cientos: lo medido ya queda por escrito.
test.use({ trace: 'off' });

for (const path of navPaths('components')) {
  const name = path.split('/').pop()!;

  test(`${name}: colores y movimiento en los seis temas`, async ({ page }) => {
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('DOM.enable');
    await cdp.send('CSS.enable');
    await openDoc(page, path);
    await installChecker(page);
    const colors = new Map<string, Finding[]>();
    const motion = new Map<string, Finding[]>();
    const add = (all: Map<string, Finding[]>, where: string, found: Finding[]) =>
      all.set(where, [...(all.get(where) ?? []), ...found]);

    const measure = async (scope: string) => {
      const still = (on: boolean) =>
        page.evaluate(
          (value) => document.documentElement.classList.toggle('mimi-still', value),
          on,
        );
      for (const theme of THEMES) {
        await useTheme(page, theme);
        await still(false);
        await keepOpen(page, name, scope);
        add(motion, `${theme}/reducido`, await checkMotion(page, scope, false));
        if (theme === 'tinta') {
          await page.emulateMedia({ reducedMotion: 'no-preference' });
          add(motion, theme, await checkMotion(page, scope, true));
          await page.emulateMedia({ reducedMotion: 'reduce' });
        }
        await still(true);
        for (const mode of MODES) {
          await page.evaluate(
            (dark) => document.documentElement.classList.toggle('dark', dark),
            mode === 'dark',
          );
          const where = `${theme}/${mode}`;
          await keepOpen(page, name, scope);
          add(colors, where, await checkContrast(page, cdp, scope));
          add(colors, where, await checkFocus(page, cdp, scope));
        }
      }
      await still(false);
    };

    // Toda la página dentro de la ventana: la foto tarda un tercio. Con margen: las letras de otros
    // temas la alargan.
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    await page.setViewportSize({ width: 1280, height: Math.ceil(height * 1.5) + 400 });
    // El foco que sigue es del teclado: `:focus-visible` mira la última tecla.
    await page.keyboard.press('Tab');
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
    await measure(PREVIEW);
    await page.setViewportSize({ width: 1280, height: 900 });
    const opened = await openPanel(page, name);
    expect(opened || !hasPanel(name), 'un panel que esta prueba no sabe abrir: OPENERS').toBe(true);
    if (opened) await measure(PANEL);

    settle(name, 'colores', colors);
    settle(name, 'movimiento', motion);
  });

  test(`${name}: nada cortado ni salido en los seis temas`, async ({ page }) => {
    const all = new Map<string, Finding[]>();
    for (const size of ['sm', 'md', 'lg']) {
      await page.setViewportSize({ width: 1280, height: 900 });
      await page.addInitScript((value) => localStorage.setItem('mimi-docs-size', value), size);
      await openDoc(page, path);
      await installChecker(page);
      await page.evaluate(() => document.documentElement.classList.add('mimi-still'));
      for (const width of [1280, 390]) {
        await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
        // La página se entera un poco después.
        await page.waitForFunction((value) => {
          const box = document.querySelector('[data-slot="example-preview"]')!;
          return innerWidth === value && box.getBoundingClientRect().width <= value;
        }, width);
        const measure = async (scope: string) => {
          for (const theme of THEMES) {
            await useTheme(page, theme);
            await keepOpen(page, name, scope);
            const where = `${theme}/${width}`;
            const found = (await checkLayout(page, scope)).map((f) => ({
              ...f,
              detail: `${size}: ${f.detail}`,
            }));
            all.set(where, [...(all.get(where) ?? []), ...found]);
          }
        };
        await measure(PREVIEW);
        if (!(await openPanel(page, name))) continue;
        await measure(PANEL);
        await page.keyboard.press('Escape');
        // Un aviso (Toast) no se cierra con Escape: se mide el mismo en los dos anchos.
        if (name !== 'toast') await expect(page.locator(PANEL)).toHaveCount(0);
      }
    }
    settle(name, 'medidas', all);
  });
}
