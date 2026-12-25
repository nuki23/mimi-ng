import { type Locator, expect } from '@playwright/test';

/** La píldora deslizante de una lista (utils/list-pill). */
export const pillOf = (list: Locator): Locator =>
  list.locator('xpath=./descendant-or-self::*[@data-slot="pill"]');

/** La píldora está justo encima de `target` (un selector dentro de la lista), y es una sola. */
export async function expectPillOn(list: Locator, target: string, message: string): Promise<void> {
  await expect(pillOf(list), message).toHaveCount(1);
  await expect
    .poll(
      () =>
        list.evaluate((el, selector) => {
          const pill = el.querySelector('[data-slot="pill"]')!;
          const item = el.querySelector(selector);
          if (!item || getComputedStyle(pill).opacity !== '1') return 'sin píldora';
          const [a, b] = [pill.getBoundingClientRect(), item.getBoundingClientRect()];
          const off = Math.max(
            Math.abs(a.x - b.x),
            Math.abs(a.y - b.y),
            Math.abs(a.width - b.width),
            Math.abs(a.height - b.height),
          );
          return off < 1 ? 'encima' : `a ${off} px`;
        }, target),
      { message },
    )
    .toBe('encima');
}

/** Cuántas veces se desliza la píldora (una transición de su posición) mientras se hace `action`. */
export async function countSlides(list: Locator, action: () => Promise<unknown>): Promise<number> {
  await pillOf(list).evaluate((el) => {
    el.dataset['slides'] = '0';
    el.addEventListener('transitionrun', (event) => {
      if (event.propertyName === 'translate')
        el.dataset['slides'] = String(Number(el.dataset['slides']) + 1);
    });
  });
  await action();
  return pillOf(list).evaluate((el) => Number(el.dataset['slides']));
}

/** El fondo de la píldora y los dos del tema con los que se compara. */
export const pillColors = (list: Locator) =>
  pillOf(list).evaluate((el) => {
    const probe = document.createElement('i');
    el.parentElement!.append(probe);
    const read = (name: string) => {
      probe.style.background = `var(${name})`;
      return getComputedStyle(probe).backgroundColor;
    };
    const result = {
      pill: getComputedStyle(el).backgroundColor,
      gray: read('--mimi-highlight-bg'),
      violet: read('--mimi-selected-bg'),
    };
    probe.remove();
    return result;
  });
