// Una lista larga se pinta por partes: aquí se comprueba que no se nota (0.13.0, tanda 2). Con la
// rueda, la barra, el teclado y la hoja del teléfono, siempre hay opciones donde se mira.
import { chromium } from '@playwright/test';

/** Corre las comprobaciones contra la app ya servida y devuelve lo que falla. */
export async function checkScroll(origin) {
  const failures = [];
  const browser = await chromium.launch();
  const check = (where, ok, what) => {
    if (!ok) failures.push(`${where}: ${what}`);
  };
  const settle = (page) =>
    page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  /** Las opciones que se ven enteras, sus huecos y el lugar de la activa. */
  const seen = (page) =>
    page.locator('[role=listbox]').evaluate((list) => {
      const box = list.getBoundingClientRect();
      const inside = (element) => {
        const { top, bottom } = element.getBoundingClientRect();
        return bottom > box.top + 1 && top < box.bottom - 1;
      };
      const options = [...list.querySelectorAll('[role=option]')];
      const active = list.querySelector('[data-active=true]');
      return {
        painted: options.length,
        visible: options.filter(inside).map((o) => +o.getAttribute('aria-posinset')),
        gaps: [...list.querySelectorAll('[data-part][role=presentation]')].filter(inside).length,
        active: active && +active.getAttribute('aria-posinset'),
        activeVisible: !!active && inside(active),
        chosen: options.find((o) => o.ariaSelected === 'true')?.getBoundingClientRect().top,
        middle: box.top + box.height / 2,
      };
    });
  const full = (where, { gaps, visible, painted }) => {
    check(where, gaps === 0, `se ven ${gaps} huecos sin pintar`);
    check(where, visible.length >= 5, `solo se ven ${visible.length} opciones`);
    check(
      where,
      visible.every((at, i) => i === 0 || at === visible[i - 1] + 1),
      `las opciones no van seguidas: ${visible.join(', ')}`,
    );
    check(where, painted < 250, `pinta ${painted} opciones`);
  };

  try {
    for (const [name, viewport, more = ''] of [
      ['ventana', { width: 1280, height: 800 }],
      ['ventana sin buscador', { width: 1280, height: 800 }, '&plain'],
      ['teléfono', { width: 390, height: 844 }],
      ['teléfono sin buscador', { width: 390, height: 844 }, '&plain'],
    ]) {
      const page = await browser.newPage({ viewport });
      page.on('pageerror', (error) => failures.push(`${name}: ${error}`));
      const list = page.locator('[role=listbox]');
      const open = () => page.locator('button[role=combobox]').first().click();

      await page.goto(`${origin}/?c=select&n=10000&v=5000${more}`);
      await open();
      await list.waitFor();
      await page.waitForTimeout(500);
      const opened = await seen(page);
      full(`${name}, abrir en la elegida`, opened);
      check(name, opened.active === 5001 && opened.activeVisible, 'la elegida no se ve al abrir');
      if (viewport.width < 640) {
        const off = Math.abs(opened.chosen - opened.middle);
        check(name, off < 60, `en la hoja, la elegida queda a ${off} px del centro`);
      }

      // De un salto, como arrastrando la barra; y luego poco a poco hacia arriba.
      for (const top of [0, 0.25, 0.8, 1]) {
        await list.evaluate((l, at) => (l.scrollTop = l.scrollHeight * at), top);
        await settle(page);
        full(`${name}, salto al ${top * 100} %`, await seen(page));
      }
      await list.hover();
      for (let i = 0; i < 12; i++) {
        await page.mouse.wheel(0, -400);
        await settle(page);
        full(`${name}, rueda ${i}`, await seen(page));
      }
      const { visible } = await seen(page);

      // Lo que está bajo el puntero es lo que se elige.
      const target = list.locator(`[aria-posinset="${visible[2]}"]`);
      const label = (await target.innerText()).trim();
      await target.click();
      await list.waitFor({ state: 'detached' });
      const shown = (await page.locator('button[role=combobox]').first().innerText()).trim();
      check(name, shown === label, `se eligió «${shown}» y no «${label}»`);

      // Con el teclado, la activa siempre está a la vista.
      await open();
      await list.waitFor();
      await page.waitForTimeout(500);
      for (const key of ['End', 'ArrowUp', 'PageUp', 'Home', 'PageDown', 'End', 'ArrowDown']) {
        // En el buscador, Inicio y Fin también son de la lista.
        await page.keyboard.press(key);
        await settle(page);
        const now = await seen(page);
        full(`${name}, ${key}`, now);
        check(`${name}, ${key}`, now.activeVisible, `la activa (${now.active}) no se ve`);
      }
      await page.close();
    }

    // Lo que se anuncia, se resalta y se elige es la misma opción, y la que toca, tecla a tecla.
    const COUNT = 1000;
    const walk = ['ArrowUp', 'PageUp', 'PageUp', 'ArrowDown', 'PageDown', 'PageDown', 'ArrowDown'];
    const ends = ['End', 'ArrowUp', 'PageUp', 'Home', 'PageDown', 'End', 'Home', 'ArrowUp'];
    const next = (at, key) =>
      ({
        ArrowDown: (at % COUNT) + 1,
        ArrowUp: at === 1 ? COUNT : at - 1,
        PageDown: Math.min(COUNT, at + 10),
        PageUp: Math.max(1, at - 10),
        Home: 1,
        End: COUNT,
      })[key];
    for (const [query, width, keys] of [
      ['select', 1280, [...ends, ...walk]],
      ['select&plain', 1280, [...ends, ...walk]],
      ['select', 390, [...ends, ...walk]],
      ['select&plain', 390, [...ends, ...walk]],
      ['command', 1280, [...ends, ...walk]],
      // Aquí Inicio y Fin son del texto.
      ['combobox', 1280, walk],
    ]) {
      const name = `${query} a ${width} px`;
      const page = await browser.newPage({ viewport: { width, height: 800 } });
      page.on('pageerror', (error) => failures.push(`${name}: ${error}`));
      await page.goto(`${origin}/?c=${query}&n=${COUNT}`);
      await page.keyboard.press('Tab');
      if (!query.startsWith('command')) await page.keyboard.press('ArrowDown');
      await page.locator('[role=option]').first().waitFor();
      await page.waitForTimeout(500);
      const announced = () =>
        page.evaluate(() => {
          const id = document.activeElement?.getAttribute('aria-activedescendant');
          const option = id && document.getElementById(id);
          return option
            ? {
                at: +option.getAttribute('aria-posinset'),
                lit: option.dataset['active'] === 'true',
                label: option.innerText.trim(),
              }
            : {};
        });
      let at = 1;
      for (const [i, key] of keys.entries()) {
        await page.keyboard.press(key);
        await settle(page);
        at = next(at, key);
        const now = await announced();
        const ok = now.at === at && now.lit && (await seen(page)).activeVisible;
        check(`${name}, ${key} (${i})`, ok, `la activa es ${now.at} y debe ser ${at}`);
      }
      if (query.startsWith('select')) {
        const { label } = await announced();
        await page.keyboard.press('Enter');
        await page.locator('[role=listbox]').waitFor({ state: 'detached' });
        const shown = (await page.locator('button[role=combobox]').first().innerText()).trim();
        check(name, shown === label, `Enter eligió «${shown}» y se anunciaba «${label}»`);
      }
      await page.close();
    }

    // Tree (tanda 4): con su propia barra y con la de la página, siempre hay filas donde se mira.
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    page.on('pageerror', (error) => failures.push(`tree: ${error}`));
    await page.goto(`${origin}/?c=tree&n=10000`);
    await page.locator('#open').click();
    const tree = page.locator('mimi-tree');
    const look = async (where) => {
      await settle(page);
      const { gaps, rows, painted, focused } = await tree.evaluate((host) => {
        const box = host.getBoundingClientRect();
        const own = getComputedStyle(host).overflowY !== 'visible';
        const inside = (element) => {
          const { top, bottom } = element.getBoundingClientRect();
          return (
            bottom > Math.max(0, own ? box.top : 0) + 1 &&
            top < Math.min(innerHeight, own ? box.bottom : innerHeight) - 1
          );
        };
        const items = [...host.querySelectorAll('[role=treeitem]')];
        return {
          gaps: [...host.querySelectorAll('[data-slot=gap]')].filter(inside).length,
          rows: items.filter(inside).length,
          painted: items.length,
          focused: inside(document.activeElement) && document.activeElement.dataset['id'],
        };
      });
      check(`tree, ${where}`, gaps === 0, `se ven ${gaps} huecos sin pintar`);
      check(`tree, ${where}`, rows >= 5, `solo se ven ${rows} filas`);
      check(`tree, ${where}`, painted < 250, `pinta ${painted} filas`);
      return focused;
    };
    await look('abrir');
    for (const top of [0.25, 0.8, 1, 0]) {
      await tree.evaluate((host, at) => (host.scrollTop = host.scrollHeight * at), top);
      await look(`salto al ${top * 100} %`);
    }
    await tree.hover();
    for (let i = 0; i < 12; i++) {
      await page.mouse.wheel(0, 400);
      await look(`rueda ${i}`);
    }
    await tree.locator('[tabindex="0"]').focus();
    for (const [key, id] of [
      ['End', '9-9-98'],
      ['ArrowUp', '9-9-97'],
      ['ArrowLeft', '9-9'],
      ['Home', '0'],
      ['ArrowDown', '0-0'],
    ]) {
      await page.keyboard.press(key);
      const focused = await look(key);
      check(`tree, ${key}`, focused === id, `el foco está en ${focused} y debe estar en ${id}`);
    }
    await tree.evaluate((host) => (host.style.cssText = 'height: auto; overflow: visible'));
    for (const top of [20000, 150000, 90000]) {
      await page.evaluate((y) => scrollTo(0, y), top);
      await look(`con la página, a ${top} px`);
    }
    await page.close();
  } finally {
    await browser.close();
  }
  return failures;
}
