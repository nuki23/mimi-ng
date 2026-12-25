import type { Locator } from '@playwright/test';
import { expect, openDoc, test } from './fixtures';

/**
 * File Upload en el estilo «Mimi» (0.11.1): la zona es un campo con luz y radio 26; con un archivo
 * encima, violeta suave y el ícono sube; y cada archivo es una tarjeta con la miniatura en paralelo
 * a su esquina.
 */

const drag = (zone: Locator, type: string) =>
  zone.evaluate((el, name) => {
    const data = new DataTransfer();
    data.items.add(new File(['x'], 'foto.png', { type: 'image/png' }));
    el.dispatchEvent(new DragEvent(name, { bubbles: true, cancelable: true, dataTransfer: data }));
  }, type);

const styles = (el: Locator, ...names: string[]) =>
  el.evaluate((node, props) => props.map((p) => getComputedStyle(node).getPropertyValue(p)), names);

/** El valor pintado de una variable del tema. */
const token = (el: Locator, name: string) =>
  el.evaluate((node, variable) => {
    const probe = document.createElement('i');
    probe.style.background = `var(${variable})`;
    node.append(probe);
    const color = getComputedStyle(probe).backgroundColor;
    probe.remove();
    return color;
  }, name);

test('con un archivo encima: violeta suave, borde de la marca y el ícono sube', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await openDoc(page, '/docs/components/file-upload');
  const zone = page.locator('main mimi-file-upload > button').first();
  const icon = zone.locator('> [aria-hidden]').first();
  await zone.scrollIntoViewIfNeeded();
  expect(await styles(zone, 'border-top-left-radius', 'border-top-style')).toEqual([
    '26px',
    'dashed',
  ]);
  const height = await zone.evaluate((el) => (el as HTMLElement).offsetHeight);
  await drag(zone, 'dragenter');
  await expect(zone).toHaveAttribute('data-state', 'over');
  await expect
    .poll(async () => (await styles(zone, 'background-color'))[0])
    .toBe(await token(zone, '--mimi-primary-subtle'));
  await expect
    .poll(async () => (await styles(zone, 'border-top-color'))[0])
    .toBe(await token(zone, '--mimi-ring'));
  await expect.poll(() => styles(icon, 'translate', 'scale')).toEqual(['0px -6px', '1.12']);
  // La zona no cambia de medida.
  expect(await zone.evaluate((el) => (el as HTMLElement).offsetHeight)).toBe(height);
  await drag(zone, 'dragleave');
  await expect(zone).toHaveAttribute('data-state', 'idle');
  await expect.poll(() => styles(icon, 'translate')).toEqual(['none']);
});

test('la luz sigue al puntero en la zona, y en rojo si hay un error', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'el puntero');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await openDoc(page, '/docs/components/file-upload');
  const zone = page.locator('main mimi-file-upload > button').first();
  await zone.hover();
  await expect(zone).toHaveAttribute('data-light', '');
  const bad = page.locator('main button[aria-invalid="true"]').first();
  await bad.scrollIntoViewIfNeeded();
  await bad.hover();
  await expect(bad).toHaveAttribute('data-light', '');
  const red = await token(bad, '--mimi-destructive');
  await expect.poll(async () => (await styles(bad, 'border-top-color'))[0]).toBe(red);
  // Deshabilitada, no se enciende.
  const off = page.locator('main mimi-file-upload > button:disabled').first();
  await off.hover({ force: true });
  await expect(off).not.toHaveAttribute('data-light');
});

test('cada archivo es una tarjeta: el radio de la miniatura más el relleno', async ({ page }) => {
  await openDoc(page, '/docs/components/file-upload');
  const item = page.locator('main mimi-file-item').first();
  const thumb = item.locator('[data-slot="icon"], [data-slot="thumbnail"]').first();
  expect(await styles(item, 'border-top-left-radius', 'padding-left')).toEqual(['26px', '10px']);
  expect(await styles(thumb, 'border-top-left-radius', 'width', 'height')).toEqual([
    '16px',
    '40px',
    '40px',
  ]);
  const remove = item.locator('[data-slot="remove"]');
  const [width, height, radius] = (
    await styles(remove, 'width', 'height', 'border-top-left-radius')
  ).map(parseFloat);
  expect([width, height]).toEqual([34, 34]);
  expect(radius).toBeGreaterThanOrEqual(17);
});

test('con menos movimiento, el ícono no sube', async ({ page }) => {
  await openDoc(page, '/docs/components/file-upload');
  const zone = page.locator('main mimi-file-upload > button').first();
  await drag(zone, 'dragenter');
  await expect(zone).toHaveAttribute('data-state', 'over');
  const icon = zone.locator('> [aria-hidden]').first();
  expect(await styles(icon, 'translate', 'scale', 'animation-name')).toEqual([
    'none',
    'none',
    'none',
  ]);
});
