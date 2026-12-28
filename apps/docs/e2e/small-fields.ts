import type { Page } from '@playwright/test';

/** Los campos de texto a la vista con menos de 16 px: con ellos, Safari acerca la página al tocar. */
export function smallFields(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const NOT_TEXT = /^(hidden|file|checkbox|radio|range|color|button|submit|reset|image)$/;
    const fields = document.querySelectorAll<HTMLElement>(
      'input, textarea, select, [contenteditable]:not([contenteditable="false"])',
    );
    return Array.from(fields).flatMap((el) => {
      if (el instanceof HTMLInputElement && NOT_TEXT.test(el.type)) return [];
      if (!el.checkVisibility({ visibilityProperty: true })) return [];
      const size = parseFloat(getComputedStyle(el).fontSize);
      // WebKit devuelve 15,9999 en algunos cálculos.
      if (size > 15.99) return [];
      const owner = el.closest('[data-size]')?.tagName.toLowerCase() ?? '';
      const name = el.getAttribute('aria-label') ?? el.getAttribute('placeholder') ?? el.id;
      return [`${owner} ${el.tagName.toLowerCase()} «${name}»: ${size}px`];
    });
  });
}
