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
 * Un tema en una parte de la página, sin cambiar el del sitio: las tarjetas de «Tema» y el lienzo del
 * editor. Un tema son las variables de `theme-base.css` y, encima, las de su preset; las dos se
 * vuelven a declarar en el elemento, por ejemplo `[data-theme-card="<id>"]` (si solo fuera el preset,
 * lo que no cambia saldría del tema que tenga puesto el sitio, y lo que se deriva de otra variable ya
 * estaría calculado en la raíz).
 */

const ATTRIBUTE = 'data-theme-card';
const BASE_STYLE_ID = 'mimi-docs-card-base';
/** Lo llevan los `<style>` de una parte de la página: no son la base. */
export const SCOPED_STYLE = 'data-mimi-scoped';
/** Los `<style>` con el tema del sitio y el de la app: tampoco. */
const NOT_BASE = [PRESET_STYLE_ID, 'mimi-theme', BASE_STYLE_ID];
const ROOT_SELECTORS = [':root', ':root:not(.dark)', '.dark'];

/** El modo de cada selector de la raíz: el del sitio, o el del propio elemento (`data-mode`). */
const MODES = {
  site: { ':root:not(.dark)': ':where(html:not(.dark)) &', '.dark': ':where(.dark) &' },
  own: {
    ':root:not(.dark)': '&:where([data-mode="light"])',
    '.dark': '&:where([data-mode="dark"])',
  },
} as const;

/**
 * Los selectores de la raíz (`:root`, `:root:not(.dark)`, `.dark`, solos o en lista) pasan a `scope`.
 * Con `own`, claro u oscuro lo dice el `data-mode` del elemento y no el `<html>`.
 */
export function scopeThemeCss(
  css: string,
  scope: string,
  mode: keyof typeof MODES = 'site',
): string {
  const modes: Partial<Record<string, string>> = MODES[mode];
  return css.replace(
    /^(\s*)((?:(?::root:not\(\.dark\)|:root|\.dark)(?:,\s*)?)+) \{/gm,
    (_, indent: string, selectors: string) => {
      // Con `:where`, los tres pesan lo mismo y manda el orden, como en la raíz.
      const scoped = selectors
        .split(/,\s*/)
        .map((selector) => (modes[selector] ?? '&').replace('&', scope));
      return `${indent}${scoped.join(', ')} {`;
    },
  );
}

/** Las variables de `theme-base.css`, leídas de la hoja que ya cargó el sitio. */
export function baseThemeCss(document: Document): string {
  const out: string[] = [];
  const isRoot = (selector: string) =>
    selector.split(/,\s*/).every((part) => ROOT_SELECTORS.includes(part));
  const visit = (rules: CSSRuleList, wrap: (css: string) => string): void => {
    for (const rule of Array.from(rules)) {
      if (rule instanceof CSSMediaRule) {
        visit(rule.cssRules, (css) => `@media ${rule.conditionText} {\n${wrap(css)}\n}`);
      } else if (rule instanceof CSSSupportsRule) {
        // El compilador deja ahí los `color-mix`, después de un respaldo sin ellos.
        visit(rule.cssRules, (css) => `@supports ${rule.conditionText} {\n${wrap(css)}\n}`);
      } else if (rule instanceof CSSStyleRule && isRoot(rule.selectorText)) {
        const names = Array.from(rule.style).filter((name) => name.startsWith('--mimi-'));
        const lines = names.map((name) => `  ${name}: ${rule.style.getPropertyValue(name)};`);
        if (lines.length > 0) out.push(wrap(`${rule.selectorText} {\n${lines.join('\n')}\n}`));
      }
    }
  };
  for (const sheet of Array.from(document.styleSheets)) {
    const owner = sheet.ownerNode as Element | null;
    if (NOT_BASE.includes(owner?.id ?? '') || owner?.hasAttribute?.(SCOPED_STYLE)) continue;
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

/** Un `<style>` al final del `<head>`, mientras viva quien lo llama. */
export function injectScopedStyle(id?: string): HTMLStyleElement {
  const document = inject(DOCUMENT);
  const style = document.createElement('style');
  if (id) style.id = id;
  style.setAttribute(SCOPED_STYLE, '');
  document.head.appendChild(style);
  inject(DestroyRef).onDestroy(() => style.remove());
  return style;
}

/**
 * La base de una parte con su propio tema, mientras viva quien lo llama: apaga lo del tema del sitio
 * (lo que Pop define y Mimi no, como la letra de los botones) y declara las variables de
 * `theme-base.css`.
 */
export function injectThemeBase(scope: string, mode: keyof typeof MODES, id?: string): void {
  const site = inject(SitePresetService);
  const base = scopeThemeCss(baseThemeCss(inject(DOCUMENT)), scope, mode);
  const style = injectScopedStyle(id);
  style.textContent = base;
  effect(() => {
    const theme = SITE_PRESETS.find((t) => t.id === site.preset())!;
    void siteThemeCss(theme).then((css) => {
      if (site.preset() !== theme.id) return;
      style.textContent = `${resetThemeCss(css, scope)}\n${base}`;
    });
  });
}

/** La base de todas las tarjetas de «Tema». */
export function injectThemeCardsBase(): void {
  injectThemeBase(`[${ATTRIBUTE}]`, 'site', BASE_STYLE_ID);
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
    style.setAttribute(SCOPED_STYLE, '');
    style.textContent = scopeThemeCss(css, `[${ATTRIBUTE}="${theme.id}"]`);
    document.head.appendChild(style);
    destroyRef.onDestroy(() => style.remove());
  };
}
