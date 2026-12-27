import { DOCUMENT, DestroyRef, effect, inject } from '@angular/core';
import {
  PRESET_STYLE_ID,
  SITE_PRESETS,
  SitePresetService,
  type SiteTheme,
  siteThemeCss,
} from '../../../core/site-preset.service';
import { requestThemeFonts } from '../../../core/theme-fonts';

/**
 * Un tema en una parte de la página, sin cambiar el del sitio: las tarjetas de «Tema». Un tema son
 * las variables de `theme-base.css` y, encima, las de su preset; las dos se vuelven a declarar en el
 * elemento `[data-theme-card="<id>"]` (si solo fuera el preset, lo que no cambia saldría del tema
 * que tenga puesto el sitio, y lo que se deriva de otra variable ya estaría calculado en la raíz).
 */

const ATTRIBUTE = 'data-theme-card';
const BASE_STYLE_ID = 'mimi-docs-card-base';
/** Los `<style>` con el tema del sitio y el del editor: no son la base. */
const NOT_BASE = [PRESET_STYLE_ID, 'mimi-theme', BASE_STYLE_ID];
const ROOT_SELECTORS = [':root', ':root:not(.dark)', '.dark'];

/** Los selectores de la raíz (`:root`, `:root:not(.dark)`, `.dark`) pasan a `scope`. */
export function scopeThemeCss(css: string, scope: string): string {
  return css.replace(
    /^(\s*)(:root:not\(\.dark\)|:root|\.dark) \{/gm,
    (_, indent: string, selector: string) => {
      // Con `:where`, los tres pesan lo mismo y manda el orden, como en la raíz.
      const mode = { ':root:not(.dark)': ':where(html:not(.dark)) ', '.dark': ':where(.dark) ' };
      return `${indent}${mode[selector as keyof typeof mode] ?? ''}${scope} {`;
    },
  );
}

/** Las variables de `theme-base.css`, leídas de la hoja que ya cargó el sitio. */
function baseThemeCss(document: Document): string {
  const out: string[] = [];
  const visit = (rules: CSSRuleList, wrap: (css: string) => string): void => {
    for (const rule of Array.from(rules)) {
      if (rule instanceof CSSMediaRule) {
        visit(rule.cssRules, (css) => `@media ${rule.conditionText} {\n${wrap(css)}\n}`);
      } else if (rule instanceof CSSSupportsRule) {
        // El compilador deja ahí los `color-mix`, después de un respaldo sin ellos.
        visit(rule.cssRules, (css) => `@supports ${rule.conditionText} {\n${wrap(css)}\n}`);
      } else if (rule instanceof CSSStyleRule && ROOT_SELECTORS.includes(rule.selectorText)) {
        const names = Array.from(rule.style).filter((name) => name.startsWith('--mimi-'));
        const lines = names.map((name) => `  ${name}: ${rule.style.getPropertyValue(name)};`);
        if (lines.length > 0) out.push(wrap(`${rule.selectorText} {\n${lines.join('\n')}\n}`));
      }
    }
  };
  for (const sheet of Array.from(document.styleSheets)) {
    if (NOT_BASE.includes((sheet.ownerNode as Element | null)?.id ?? '')) continue;
    try {
      visit(sheet.cssRules, (css) => css);
    } catch {
      // Una hoja de otro origen (las letras del sitio) no se puede leer, ni hace falta.
    }
  }
  return out.join('\n');
}

/** Apaga lo que declara un tema: así no pasa de la raíz (el tema del sitio) a las tarjetas. */
export function resetThemeCss(css: string, scope: string): string {
  const names = new Set([...css.matchAll(/^\s*(--mimi-[\w-]+):/gm)].map((match) => match[1]));
  return `${scope} {\n${[...names].map((name) => `  ${name}: initial;`).join('\n')}\n}`;
}

/**
 * La base de todas las tarjetas, mientras viva quien lo llama: apaga lo del tema del sitio (lo que
 * Pop define y Mimi no, como la letra de los botones) y declara las variables de `theme-base.css`.
 */
export function injectThemeCardsBase(): void {
  const document = inject(DOCUMENT);
  const site = inject(SitePresetService);
  const scope = `[${ATTRIBUTE}]`;
  const base = scopeThemeCss(baseThemeCss(document), scope);
  const style = document.createElement('style');
  style.id = BASE_STYLE_ID;
  style.textContent = base;
  document.head.appendChild(style);
  inject(DestroyRef).onDestroy(() => style.remove());
  effect(() => {
    const theme = SITE_PRESETS.find((t) => t.id === site.preset())!;
    void siteThemeCss(theme).then((css) => {
      if (site.preset() !== theme.id) return;
      style.textContent = `${resetThemeCss(css, scope)}\n${base}`;
    });
  });
}

/**
 * Pinta un tema en los `[data-theme-card="<id>"]`: devuelve la función que lo pide (con sus letras)
 * y se quita al destruirse quien lo llama. Va encima de `injectThemeCardsBase`.
 */
export function injectThemeScope(): (theme: SiteTheme) => Promise<void> {
  const document = inject(DOCUMENT);
  const destroyRef = inject(DestroyRef);
  return async (theme) => {
    if (theme.fonts) requestThemeFonts(document, theme.id);
    const css = await siteThemeCss(theme);
    if (!css || destroyRef.destroyed) return;
    const style = document.createElement('style');
    style.textContent = scopeThemeCss(css, `[${ATTRIBUTE}="${theme.id}"]`);
    document.head.appendChild(style);
    destroyRef.onDestroy(() => style.remove());
  };
}
