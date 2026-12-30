import type { CDPSession, Page } from '@playwright/test';

/**
 * Lo que mide la prueba de los seis temas (0.13.0; `six-themes.spec.ts`). Mira píxeles, no estilos:
 * el fondo de un texto puede ser un degradado, un vidrio o una píldora que se desliza por detrás, y
 * nada de eso se sabe leyendo el CSS. Se hacen dos fotos de lo mismo, una normal y otra sin letras
 * ni íconos (`bare`); la segunda da el fondo real de cada letra.
 *
 * Solo Chromium: la foto va por CDP, que admite una zona mayor que la ventana.
 */

/** Las reglas. Cada hallazgo dice cuál, dónde y cuánto. */
export type Rule =
  'texto' | 'icono' | 'borde' | 'pista' | 'elegido' | 'foco' | 'cortado' | 'salido' | 'movimiento';

export interface Finding {
  rule: Rule;
  /** Rol o etiqueta, con su `data-slot`: igual en todos los temas y tamaños. */
  target: string;
  detail: string;
}

interface Item {
  el: Element;
  rule: Rule;
  target: string;
  detail: string;
  min: number;
  box: [left: number, top: number, width: number, height: number];
  /** Color con su opacidad; sin él, se mide el borde de la caja en la foto normal. */
  color?: [number, number, number, number];
}

declare global {
  interface Window {
    mimiCheck: ReturnType<typeof createChecker>;
  }
}

/** Se ejecuta en la página (Playwright la envía como texto): no usa nada de fuera. */
function createChecker() {
  type Box = [number, number, number, number];
  interface Shot {
    data: Uint8ClampedArray;
    width: number;
    height: number;
    left: number;
    top: number;
  }
  const shots: Record<string, Shot> = {};
  let items: Item[] = [];

  const probe = document.createElement('i');
  probe.hidden = true;
  document.body.append(probe);
  const colors = new Map<string, [number, number, number, number]>();
  /** Cualquier color de CSS en sRGB (0 a 1) y opacidad. */
  const rgba = (css: string): [number, number, number, number] => {
    let value = colors.get(css);
    if (!value) {
      probe.style.color = '';
      probe.style.color = `color-mix(in srgb, ${css}, ${css})`;
      const [r = 0, g = 0, b = 0, a = 1] = (
        getComputedStyle(probe).color.match(/-?[\d.]+(?:e-?\d+)?/g) ?? []
      ).map(Number);
      const clamp = (n: number) => Math.min(1, Math.max(0, n));
      value = [clamp(r), clamp(g), clamp(b), a];
      colors.set(css, value);
    }
    return value;
  };
  const lum = (r: number, g: number, b: number) => {
    const line = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
    return 0.2126 * line(r) + 0.7152 * line(g) + 0.0722 * line(b);
  };
  const ratio = (a: number, b: number) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);

  const pixel = (shot: Shot, x: number, y: number): [number, number, number] | null => {
    const px = Math.floor(x - shot.left);
    const py = Math.floor(y - shot.top);
    if (px < 0 || py < 0 || px >= shot.width || py >= shot.height) return null;
    const i = (py * shot.width + px) * 4;
    return [shot.data[i] / 255, shot.data[i + 1] / 255, shot.data[i + 2] / 255];
  };

  const boxOf = (r: DOMRect): Box => [r.left + scrollX, r.top + scrollY, r.width, r.height];
  const DISABLED = ':disabled, [aria-disabled="true"], [data-disabled], [inert]';

  /** Lo que se ve: con tamaño, sin ocultar y dentro de lo que muestran sus contenedores. */
  const shown = (el: Element, r: DOMRect): boolean => {
    if (r.width < 2 || r.height < 2 || getComputedStyle(el).visibility !== 'visible') return false;
    const { left, top, right, bottom } = around(el);
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    return (
      right - left >= 2 && bottom - top >= 2 && x >= left && x <= right && y >= top && y <= bottom
    );
  };
  /** Lo que sus contenedores dejan ver y la opacidad que suman. Se guarda: se pide miles de veces. */
  interface Around {
    left: number;
    top: number;
    right: number;
    bottom: number;
    opacity: number;
  }
  let cache = new Map<Element, Around>();
  const around = (el: Element): Around => {
    const known = cache.get(el);
    if (known) return known;
    const outer = el.parentElement
      ? around(el.parentElement)
      : { left: -Infinity, top: -Infinity, right: Infinity, bottom: Infinity, opacity: 1 };
    const style = getComputedStyle(el);
    const value = { ...outer, opacity: outer.opacity * Number(style.opacity) };
    const clips = style.overflowX !== 'visible' || style.overflowY !== 'visible';
    // El desplazamiento de la página no recorta: la foto llega hasta el final.
    if (clips && style.display !== 'contents' && !el.matches('html, body')) {
      const r = el.getBoundingClientRect();
      value.left = Math.max(value.left, r.left);
      value.top = Math.max(value.top, r.top);
      value.right = Math.min(value.right, r.right);
      value.bottom = Math.min(value.bottom, r.bottom);
    }
    cache.set(el, value);
    return value;
  };
  const opacity = (el: Element): number => around(el).opacity;

  const ROOTS = '[data-slot="example-preview"], .cdk-overlay-pane, mimi-toaster';
  const name = (el: Element): string => {
    const role = el.getAttribute('role') ?? el.tagName.toLowerCase();
    const slotted = el.closest('[data-slot]');
    const root = el.closest(ROOTS);
    const slot =
      slotted !== root && root?.contains(slotted) ? slotted?.getAttribute('data-slot') : '';
    const host = hostOf(el);
    return `${host ? `${host} ` : ''}${role}${slot ? `[${slot}]` : ''}`;
  };
  /** El componente de Mimi más cercano: `mimi-select`, `mimiBtn`… */
  const hostOf = (el: Element): string => {
    for (let node: Element | null = el; node; node = node.parentElement) {
      const tag = node.tagName.toLowerCase();
      if (tag.startsWith('mimi-')) return tag;
      const directive = node
        .getAttributeNames()
        .find((a) => a.startsWith('mimi') && !/^mimi(light|size)$/.test(a));
      if (directive) return directive;
      if (node.matches(ROOTS)) break;
    }
    return '';
  };

  const bordered = (el: Element): boolean => {
    const style = getComputedStyle(el);
    // Los dos: con uno solo es una línea de separación, no una caja.
    return ['top', 'bottom'].every(
      (side) =>
        parseFloat(style.getPropertyValue(`border-${side}-width`)) > 0 &&
        rgba(style.getPropertyValue(`border-${side}-color`))[3] > 0,
    );
  };
  const filled = (el: Element): boolean => rgba(getComputedStyle(el).backgroundColor)[3] > 0;

  /** La caja que se ve de un campo: él mismo o el antepasado cercano con borde o fondo. */
  const fieldBox = (el: Element): Element => {
    let node: Element | null = el;
    for (let i = 0; node && i < 5; i++, node = node.parentElement)
      if (bordered(node) || filled(node)) return node;
    return el;
  };
  /**
   * Lo que se dibuja de una casilla o un radio: su marca (un radio puede ser una tarjeta entera), él
   * mismo o lo primero de dentro con borde o fondo.
   */
  const markBox = (el: Element): Element | undefined =>
    [...el.querySelectorAll('[data-slot=indicator]'), el, ...el.querySelectorAll('*')].find(
      (node) => bordered(node) || filled(node),
    );

  /** Un ejemplo ocupa su caja; un panel, la ventana (el de Command no tiene tamaño propio). */
  const rootBox = (root: Element): DOMRect =>
    root.matches('[data-slot]')
      ? root.getBoundingClientRect()
      : new DOMRect(0, 0, innerWidth, innerHeight);

  /** Apunta qué hay que medir. Se llama antes de quitar las letras. */
  function collect(scope: string): Box {
    items = [];
    cache = new Map();
    let area: [number, number, number, number] = [Infinity, Infinity, 0, 0];
    for (const root of document.querySelectorAll(scope)) {
      const outer = rootBox(root);
      if (!outer.width || !outer.height) continue;
      area = [
        Math.min(area[0], outer.left + scrollX),
        Math.min(area[1], outer.top + scrollY),
        Math.max(area[2], outer.right + scrollX),
        Math.max(area[3], outer.bottom + scrollY),
      ];
      const add = (rule: Rule, el: Element, r: DOMRect, min: number, css?: string, text = '') => {
        if (el.closest(DISABLED) || !shown(el, r)) return;
        const alpha = css ? opacity(el) : 1;
        if (alpha < 0.1) return;
        const color = css ? ([...rgba(css)] as [number, number, number, number]) : undefined;
        if (color) color[3] *= alpha;
        items.push({ rule, target: name(el), detail: text, min, box: boxOf(r), color, el });
      };

      const texts = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      for (let node = texts.nextNode(); node; node = texts.nextNode()) {
        const el = node.parentElement!;
        const text = node.textContent!.trim();
        if (!text || el.closest('svg, script, style, .sr-only')) continue;
        const range = document.createRange();
        range.selectNodeContents(node);
        const r = range.getClientRects()[0];
        const css = getComputedStyle(el).color;
        // Letras pintadas con un degradado: su color es transparente a propósito.
        if (r && rgba(css)[3] > 0) add('texto', el, r, 4.5, css, text.slice(0, 24));
      }
      for (const field of root.querySelectorAll<HTMLInputElement>('input, textarea')) {
        if (field.type === 'file' || field.type === 'hidden') continue;
        const empty = !field.value && field.placeholder;
        if (!field.value && !empty) continue;
        const css = getComputedStyle(field, empty ? '::placeholder' : null).color;
        // Sin su borde ni la sombra que lo toca.
        const r = field.getBoundingClientRect();
        const inner = new DOMRect(r.x + 6, r.y + 6, r.width - 12, r.height - 12);
        add('texto', field, inner, 4.5, css, field.value || empty || '');
      }
      for (const svg of root.querySelectorAll('svg')) {
        const paints = [...svg.querySelectorAll('path, circle, line, rect, polyline, polygon')]
          .flatMap((shape) => {
            const { stroke, fill } = getComputedStyle(shape);
            return [stroke, fill].filter((css) => css !== 'none' && !css.startsWith('url'));
          })
          .filter((css) => rgba(css)[3] > 0.3);
        for (const css of new Set(paints)) add('icono', svg, svg.getBoundingClientRect(), 3, css);
      }
      const fields = new Set<Element>();
      for (const el of root.querySelectorAll(
        'input:not([type=hidden], [type=file], [type=range]), textarea, [role=combobox], [role=spinbutton]',
      )) {
        // El de Input OTP es transparente: lo que se ve son sus casillas.
        const cells = el.closest('mimi-input-otp')?.querySelectorAll('[data-slot=box]');
        if (cells) {
          for (const cell of cells) fields.add(cell);
          continue;
        }
        // Un buscador dentro de un panel no tiene caja propia: la que se encuentra es la del panel.
        const box = fieldBox(el);
        if (box.clientHeight <= el.clientHeight * 2 + 60) fields.add(box);
      }
      for (const el of root.querySelectorAll('[role=checkbox], [role=radio], [role=switch]')) {
        const box = markBox(el);
        // Los de un grupo sin caja propia (Toggle Group, Rating) solo se miden elegidos.
        if (el.matches('[aria-checked=false]') && box && bordered(box)) fields.add(box);
      }
      for (const el of fields) add('borde', el, el.getBoundingClientRect(), 3);
      for (const el of root.querySelectorAll(
        ':is([role=checkbox], [role=radio], [role=switch]):is([aria-checked=true], [aria-checked=mixed]), [aria-pressed=true], [role=tab][aria-selected=true]',
      )) {
        // Las estrellas de Rating son íconos: ya se miden.
        if (el.closest('mimi-rating')) continue;
        const box = markBox(el) ?? el;
        add('elegido', box, box.getBoundingClientRect(), 3);
      }
      for (const el of root.querySelectorAll('[role=progressbar], [data-slot=track]'))
        add('pista', el, el.getBoundingClientRect(), 3);
    }
    const pad = 12;
    return [
      Math.max(0, Math.floor(area[0] - pad)),
      Math.max(0, Math.floor(area[1] - pad)),
      Math.ceil(area[2] - area[0] + pad * 2),
      Math.ceil(area[3] - area[1] + pad * 2),
    ];
  }

  async function load(id: string, base64: string, left: number, top: number): Promise<void> {
    const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
    const image = await createImageBitmap(new Blob([bytes], { type: 'image/png' }));
    const canvas = new OffscreenCanvas(image.width, image.height);
    const context = canvas.getContext('2d', { willReadFrequently: true })!;
    context.drawImage(image, 0, 0);
    const { data, width, height } = context.getImageData(0, 0, image.width, image.height);
    shots[id] = { data, width, height, left, top };
  }

  /**
   * Cuánto se separa de lo de alrededor cada lado de una caja, del que peor se ve al que mejor. En la
   * foto sin textos: una letra pegada al borde pasaba por borde.
   */
  function edges(el: Element, [left, top, width, height]: Box, shot = 'bare'): number[] {
    const all: number[] = [];
    const style = getComputedStyle(el);
    const alpha = opacity(el);
    const sides: ((t: number, along: number) => [number, number])[] = [
      (t, k) => [left + t, top + height * k],
      (t, k) => [left + width - 1 - t, top + height * k],
      (t, k) => [left + width * k, top + t],
      (t, k) => [left + width * k, top + height - 1 - t],
    ];
    for (const [i, side] of sides.entries()) {
      // Una línea de 1 px en una posición con decimales sale repartida en dos: además de la foto, se
      // calcula con su color.
      const at = ['left', 'right', 'top', 'bottom'][i];
      const line = parseFloat(style.getPropertyValue(`border-${at}-width`));
      const ink = rgba(style.getPropertyValue(`border-${at}-color`));
      // Cerca del centro: un círculo solo toca su caja ahí.
      const found = [0.45, 0.5, 0.55].map((k) => {
        const around = pixel(shots[shot], ...side(-5, k));
        if (!around) return 1;
        let max = 1;
        const inside = pixel(shots[shot], ...side(line + 3, k));
        if (line >= 1 && inside) {
          const over = inside.map((c, j) => c + ink[3] * alpha * (ink[j] - c));
          max = ratio(lum(over[0], over[1], over[2]), lum(...around));
        }
        for (let t = -1; t <= 3; t++) {
          const p = pixel(shots[shot], ...side(t, k));
          if (p) max = Math.max(max, ratio(lum(...p), lum(...around)));
        }
        return max;
      });
      all.push(found.sort((a, b) => a - b)[1]);
    }
    return all.sort((a, b) => a - b);
  }

  /** Lo que se puede enfocar con Tab, uno de cada aspecto (el mismo rol con las mismas clases). */
  let stops: { el: HTMLElement; box: Box; wide: Box }[] = [];
  const STOP = 'data-check-stop';
  function collectStops(scope: string): { box: Box; wide: Box }[] {
    const seen = new Set<string>();
    stops = [];
    active = document.activeElement as HTMLElement | null;
    cache = new Map();
    for (const el of document.querySelectorAll(`[${STOP}]`)) el.removeAttribute(STOP);
    for (const root of document.querySelectorAll(scope)) {
      for (const el of root.querySelectorAll<HTMLElement>(
        'a[href], button, input, textarea, [tabindex]',
      )) {
        const key = `${name(el)} ${el.className}`;
        if (el.tabIndex < 0 || el.closest(DISABLED) || seen.has(key)) continue;
        // El foco de un campo lo pinta su caja.
        const box = (el.matches('input, textarea') ? fieldBox(el) : el).getBoundingClientRect();
        if (!shown(el, el.getBoundingClientRect())) continue;
        seen.add(key);
        el.setAttribute(STOP, '');
        // Con el foco de verdad solo cambia lo suyo, y algunos lo pintan en su contenedor (el área
        // de Color Picker, las casillas de Input OTP): se mira hasta tres niveles más arriba.
        let wide = box;
        for (let n = el.parentElement, i = 0; n && n !== root && i < 3; n = n.parentElement, i++) {
          const r = n.getBoundingClientRect();
          if (r.height > 320) break;
          if (r.width >= wide.width && r.height >= wide.height) wide = r;
        }
        stops.push({ el, box: padded(box), wide: padded(wide) });
      }
    }
    return stops.map(({ box, wide }) => ({ box, wide }));
  }
  const padded = (r: DOMRect): Box => {
    const pad = 6;
    const [left, top, width, height] = boxOf(r);
    return [
      Math.max(0, Math.floor(left - pad)),
      Math.max(0, Math.floor(top - pad)),
      Math.ceil(width + pad * 2),
      Math.ceil(height + pad * 2),
    ];
  };

  /**
   * Los puntos que cambian 3:1 o más al recibir el foco tienen que dar para medio lado. `alone`: es lo
   * único enfocado.
   */
  function judgeFocus(index: number, real = false): Finding | null {
    const { el, box, wide } = stops[index];
    const [left, top, width, height] = real && alone ? wide : box;
    const needed = Math.max(4, (Math.min(box[2], box[3]) - 12) / 2);
    let changed = 0;
    let best = 1;
    const [now, before] = [shots['focus'], shots['full']];
    const right = Math.min(left + width, now.left + now.width, before.left + before.width);
    const bottom = Math.min(top + height, now.top + now.height, before.top + before.height);
    // Con los bytes directos: son cientos de miles de puntos, y casi todos siguen igual.
    for (let y = Math.max(top, now.top, before.top); y < bottom; y++) {
      for (let x = Math.max(left, now.left, before.left); x < right; x++) {
        const i = ((y - now.top) * now.width + x - now.left) * 4;
        const j = ((y - before.top) * before.width + x - before.left) * 4;
        const [a, b] = [now.data, before.data];
        if (a[i] === b[j] && a[i + 1] === b[j + 1] && a[i + 2] === b[j + 2]) continue;
        const value = ratio(
          lum(a[i] / 255, a[i + 1] / 255, a[i + 2] / 255),
          lum(b[j] / 255, b[j + 1] / 255, b[j + 2] / 255),
        );
        best = Math.max(best, value);
        if (value >= 3 && ++changed >= needed) return null;
      }
    }
    return { rule: 'foco', target: name(el), detail: `${best.toFixed(2)}, ${changed} puntos` };
  }

  /** Texto que se sale de su caja o se corta sin puntos suspensivos, y lo que se sale a lo ancho. */
  function layout(scope: string): Finding[] {
    const found: Finding[] = [];
    const vw = document.documentElement.clientWidth;
    const hides = (value: string) => value === 'hidden' || value === 'clip';
    const words = (el: HTMLElement) =>
      `«${(el.innerText ?? '').trim().replace(/\s+/g, ' ').slice(0, 24)}»`;
    cache = new Map();
    for (const root of document.querySelectorAll(scope)) {
      const outer = rootBox(root);
      if (!outer.width || !outer.height) continue;
      const limit = root.matches('[data-slot]') ? Math.min(vw, outer.right) : vw;
      for (const el of root.querySelectorAll<HTMLElement>('*')) {
        const r = el.getBoundingClientRect();
        if (el.closest('svg, .sr-only, [aria-hidden=true], [inert]') || !shown(el, r)) continue;
        const style = getComputedStyle(el);
        // A lo ancho, sin un contenedor que lo desplace o lo recorte a propósito.
        if (r.right > limit + 1 || r.left < -1) {
          let held = false;
          for (let n = el.parentElement; n && n !== root && !held; n = n.parentElement)
            held = getComputedStyle(n).overflowX !== 'visible';
          if (!held) {
            const over = Math.round(Math.max(r.right - limit, -r.left));
            found.push({ rule: 'salido', target: name(el), detail: `${over} px ${words(el)}` });
          }
        }
        const texts = [...el.childNodes].filter((n) => n.nodeType === 3 && n.textContent!.trim());
        if (texts.length === 0) continue;
        const x = el.scrollWidth - el.clientWidth;
        const y = el.scrollHeight - el.clientHeight;
        const inline = style.display === 'inline';
        if (!inline && hides(style.overflowX) && x > 1 && style.textOverflow !== 'ellipsis')
          found.push({
            rule: 'cortado',
            target: name(el),
            detail: `${x} px a lo ancho ${words(el)}`,
          });
        if (!inline && hides(style.overflowY) && y > 3 && style.webkitLineClamp === 'none')
          found.push({
            rule: 'cortado',
            target: name(el),
            detail: `${y} px a lo alto ${words(el)}`,
          });
        // La caja pintada más cercana contiene el texto.
        let box: Element | null = el;
        while (box && box !== root && !bordered(box) && !filled(box)) {
          if (getComputedStyle(box).overflowY !== 'visible') box = null;
          else box = box.parentElement;
        }
        // Lo que se desplaza dentro de su caja se sale a propósito.
        if (!box || box === root || /auto|scroll/.test(getComputedStyle(box).overflowY)) continue;
        const inside = box.getBoundingClientRect();
        for (const node of texts) {
          const range = document.createRange();
          range.selectNodeContents(node);
          for (const t of range.getClientRects()) {
            const by = Math.max(
              t.bottom - inside.bottom,
              inside.top - t.top,
              t.right - inside.right,
              inside.left - t.left,
            );
            if (t.width > 1 && by > 3)
              found.push({
                rule: 'salido',
                target: name(el),
                detail: `${Math.round(by)} px de su caja ${words(el)}`,
              });
          }
        }
      }
    }
    return found;
  }

  /**
   * Lo que se mueve. `still`: ni siquiera cambia de color poco a poco (Tinta). Con movimiento
   * reducido no hay animaciones ni transiciones de lo que mueve, gira o cambia de tamaño.
   */
  function motion(scope: string, still: boolean): Finding[] {
    // El cdk necesita una transición, aunque sea de 1 ms, para quitar el fondo de un diálogo.
    const INSTANT = 0.005;
    const LOADERS = /^mimi-(spin|pulse|indet)$|^spin$/;
    const MOVES =
      /^(all|transform|translate|scale|rotate|width|height|(min|max)-(width|height)|inset|top|right|bottom|left|margin|padding|flex|grid|stroke-dash|offset|d$)/;
    const found: Finding[] = [];
    for (const root of document.querySelectorAll(scope)) {
      for (const el of root.querySelectorAll('*')) {
        for (const part of [null, '::before', '::after']) {
          const style = getComputedStyle(el, part);
          if (part && style.content === 'none') continue;
          const seconds = (value: string) => value.split(', ').map(parseFloat);
          const lasts = seconds(style.animationDuration);
          style.animationName.split(', ').forEach((animation, i) => {
            if (animation === 'none' || !(lasts[i % lasts.length] > INSTANT)) return;
            if (still && LOADERS.test(animation)) return;
            found.push({ rule: 'movimiento', target: name(el), detail: `anima ${animation}` });
          });
          const times = seconds(style.transitionDuration);
          const moving = style.transitionProperty
            .split(', ')
            .filter((p, i) => times[i % times.length] > INSTANT && (still || MOVES.test(p)))
            .filter((p) => p !== 'none');
          if (moving.length)
            found.push({
              rule: 'movimiento',
              target: name(el),
              detail: `transición de ${moving.join(', ').slice(0, 60)}`,
            });
        }
      }
    }
    return found;
  }

  /** El contraste de cada cosa apuntada, y las que no llegan. */
  function judge(): Finding[] {
    const failed: Finding[] = [];
    // Lo que otra cosa tapa en ese punto (una barra que flota sobre una tabla, lo desplazado) no cuenta.
    const seen = (el: Element, pageX: number, pageY: number) => {
      const [x, y] = [pageX - scrollX, pageY - scrollY];
      const { left, top, right, bottom } = around(el);
      // En el filo de lo que lo recorta ya se ve la línea de esa caja, no el fondo.
      if (x < left + 3 || x > right - 3 || y < top + 3 || y > bottom - 3) return false;
      const other = (dx: number, dy: number): Element | null => {
        const over = document.elementFromPoint(x + dx, y + dy);
        return !over || over.contains(el) || el.contains(over) ? null : over;
      };
      if (other(0, 0)) return false;
      // La sombra de lo que flota (dura en Pop) también tapa, y ahí no hay elemento que encontrar.
      const floats = (over: Element | null) => {
        for (let node = over; node && !node.contains(el); node = node.parentElement)
          if (/absolute|fixed|sticky/.test(getComputedStyle(node).position)) return true;
        return false;
      };
      return ![other(-6, 0), other(6, 0), other(0, -6), other(0, 6), other(-6, -6)].some(floats);
    };
    for (const { rule, target, detail, min, box, color, el } of items) {
      let value: number;
      if (color) {
        // De un ícono, el centro: su dibujo no llega a las esquinas, y su caja puede estar girada.
        let hidden = false;
        const part = rule === 'icono' ? 0.5 : 1;
        const [width, height] = [box[2] * part, box[3] * part];
        const left = box[0] + (box[2] - width) / 2;
        const top = box[1] + (box[3] - height) / 2;
        const found: number[] = [];
        for (let i = 0; i < 9; i++) {
          for (let j = 0; j < 3; j++) {
            const x = left + (width * (i + 0.5)) / 9;
            const y = top + (height * (j + 0.5)) / 3;
            const under = pixel(shots['bare'], x, y);
            if (!under) continue;
            const over = under.map((c, k) => c + color[3] * (color[k] - c));
            const value = ratio(lum(over[0], over[1], over[2]), lum(...under));
            if (value >= min || seen(el, x, y)) found.push(value);
            else hidden = true;
          }
        }
        if (!found.length) continue;
        found.sort((a, b) => a - b);
        // Un texto vale lo que su peor zona (sin contar un punto suelto); un ícono, o un texto a medio
        // tapar (lo toca la sombra de lo que tiene encima), lo del medio.
        value = found[Math.floor(found.length * (rule === 'texto' && !hidden ? 0.1 : 0.5))];
      } else {
        // El borde de un campo se ve por los cuatro lados y una pista, también donde está vacía; a lo
        // elegido le basta uno.
        // La pista del círculo de Progress es un dibujo: esa sí, con todo.
        const sides = edges(el, box, rule === 'pista' ? 'full' : 'bare');
        value = rule === 'elegido' ? sides[3] : sides[0];
      }
      if (value < min - 0.01) {
        failed.push({
          rule,
          target,
          detail: `${value.toFixed(2)}${detail ? ` «${detail}»` : ''}`,
        });
      }
    }
    return failed;
  }

  /** Lo enfocado cuando se hizo la primera foto. */
  let active: HTMLElement | null = null;
  /** En la foto solo cambia el foco de ese: se puede mirar alrededor. */
  let alone = false;
  /** `false`: es lo único enfocable de un panel, y quitarle el foco lo cerraría. */
  function swapFocus(index: number): boolean {
    const { el, wide } = stops[index];
    // Los dos deslizadores del área de Color Picker pintan el mismo foco: con uno basta.
    const range = '[role=slider]';
    if (
      el !== active &&
      el.matches(range) &&
      active?.matches(range) &&
      el.parentElement === active.parentElement
    )
      return false;
    const others = stops.filter((stop) => stop.el !== active);
    // Mejor uno que no esté al lado: su foco no se confunde con el que se quita.
    const far = others.find(
      ({ wide: w }) =>
        w[0] > wide[0] + wide[2] ||
        w[0] + w[2] < wide[0] ||
        w[1] > wide[1] + wide[3] ||
        w[1] + w[3] < wide[1],
    );
    alone = el !== active || !!far;
    const target = el === active ? (far ?? others[0])?.el : el;
    target?.focus({ preventScroll: true });
    return !!target;
  }
  function restoreFocus(): void {
    if (active && active !== document.body) active.focus({ preventScroll: true });
    else (document.activeElement as HTMLElement | null)?.blur();
  }

  return {
    collect,
    load,
    judge,
    collectStops,
    judgeFocus,
    swapFocus,
    restoreFocus,
    layout,
    motion,
  };
}

/** Prepara la página: el medidor y sin nada que se mueva mientras se hacen las fotos. */
export async function installChecker(page: Page): Promise<void> {
  await page.evaluate(`window.mimiCheck = (${createChecker.toString()})()`);
  await page.addStyleTag({
    content: `
      html.mimi-still *, html.mimi-still *::before, html.mimi-still *::after {
        transition: none !important; animation: none !important; caret-color: transparent !important;
      }
      html.mimi-still ::selection { background: transparent !important; color: inherit !important; }
      html.mimi-bare * { -webkit-text-fill-color: transparent !important; text-shadow: none !important; }
      html.mimi-bare svg * { visibility: hidden !important; }
      .mimi-check-off { display: none !important; }
      .mimi-check-way {
        display: block !important; width: auto !important; max-width: none !important;
        overflow: visible !important;
      }`,
  });
  // Solo los ejemplos, uno debajo de otro y con el ancho que tenían: cambiar de tema y hacer una
  // foto de la página entera, con su código y sus tablas, tardaba el triple.
  await page.evaluate(() => {
    const previews = [...document.querySelectorAll<HTMLElement>('[data-slot="example-preview"]')];
    const resize = () => {
      const width = Math.min(738, innerWidth - 34);
      for (const el of previews) el.style.width = `${width}px`;
    };
    // La tabla de variantes viene plegada: también se mide.
    for (const el of document.querySelectorAll('details')) el.open = true;
    const keep = new Set<Element>();
    for (const el of previews)
      for (let n = el.parentElement; n && n !== document.body; n = n.parentElement) keep.add(n);
    // Sin el menú al lado, la rejilla del sitio los dejaría en su columna estrecha.
    for (const el of keep) el.classList.add('mimi-check-way');
    const hide = (el: Element) => {
      for (const child of el.children) {
        if (previews.includes(child as HTMLElement)) continue;
        if (keep.has(child)) hide(child);
        else if (!/^(SCRIPT|STYLE)$/.test(child.tagName)) child.classList.add('mimi-check-off');
      }
    };
    hide(document.body.querySelector('app-root')!);
    resize();
    addEventListener('resize', resize);
  });
}

async function capture(page: Page, cdp: CDPSession, id: string, box: number[]): Promise<void> {
  const [x, y, width, height] = box;
  const { data } = await cdp.send('Page.captureScreenshot', {
    format: 'png',
    clip: { x, y, width, height, scale: 1 },
    // La ventana se agranda antes (`six-themes.spec.ts`): fuera de ella, la foto tarda el triple.
    captureBeyondViewport: false,
    optimizeForSpeed: true,
  });
  await page.evaluate(
    ([shot, png, left, top]) =>
      window.mimiCheck.load(shot as string, png as string, left as number, top as number),
    [id, data, x, y] as const,
  );
}

/** Contraste de textos, íconos, bordes, pistas y lo elegido dentro de `scope`. */
export async function checkContrast(
  page: Page,
  cdp: CDPSession,
  scope: string,
): Promise<Finding[]> {
  const box = await page.evaluate((selector) => window.mimiCheck.collect(selector), scope);
  if (!Number.isFinite(box[0])) return [];
  await capture(page, cdp, 'full', box);
  await page.evaluate(() => document.documentElement.classList.add('mimi-bare'));
  await capture(page, cdp, 'bare', box);
  return page.evaluate(() => {
    document.documentElement.classList.remove('mimi-bare');
    return window.mimiCheck.judge();
  });
}

/** Textos cortados o fuera de su caja, y lo que se sale a lo ancho. */
export const checkLayout = (page: Page, scope: string): Promise<Finding[]> =>
  page.evaluate((selector) => window.mimiCheck.layout(selector), scope);

/** Lo que se mueve (`still`: tampoco los cambios de color). */
export const checkMotion = (page: Page, scope: string, still: boolean): Promise<Finding[]> =>
  page.evaluate(([selector, all]) => window.mimiCheck.motion(selector as string, all as boolean), [
    scope,
    still,
  ] as const);

/**
 * El foco del teclado en cada cosa enfocable, después de `checkContrast`: compara con su foto.
 * Primero, todas a la vez y en una sola foto, con el foco simulado por el navegador
 * (`CSS.forcePseudoState`); las que así no cambian (un campo lo pinta en su caja; Select, con un
 * atributo suyo), una por una y con el foco de verdad.
 */
export async function checkFocus(page: Page, cdp: CDPSession, scope: string): Promise<Finding[]> {
  const stops = await page.evaluate((selector) => window.mimiCheck.collectStops(selector), scope);
  if (!stops.length) return [];
  const boxes = stops.map(({ box }) => box);
  // Una sola vez: cada `getDocument` cambia los números, y el estado se quita por su número.
  const { root } = await cdp.send('DOM.getDocument', { depth: 0 });
  const { nodeIds } = await cdp.send('DOM.querySelectorAll', {
    nodeId: root.nodeId,
    selector: '[data-check-stop]',
  });
  const force = (forcedPseudoClasses: string[]) =>
    // Un aviso puede irse mientras tanto.
    Promise.allSettled(
      nodeIds.map((nodeId) => cdp.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses })),
    );
  await force(['focus', 'focus-visible', 'focus-within']);
  const right = Math.max(...boxes.map(([left, , width]) => left + width));
  const bottom = Math.max(...boxes.map(([, top, , height]) => top + height));
  const left = Math.min(...boxes.map((box) => box[0]));
  const top = Math.min(...boxes.map((box) => box[1]));
  await capture(page, cdp, 'focus', [left, top, right - left, bottom - top]);
  await force([]);

  const doubtful = await page.evaluate(
    (count) =>
      Array.from({ length: count }, (_, i) => i).filter((i) => window.mimiCheck.judgeFocus(i)),
    boxes.length,
  );
  const found: Finding[] = [];
  for (const i of doubtful) {
    // Lo que un panel enfoca al abrirse ya salía con foco en la primera foto: se mira sin él.
    if (!(await page.evaluate((index) => window.mimiCheck.swapFocus(index), i))) continue;
    await capture(page, cdp, 'focus', stops[i].wide);
    const finding = await page.evaluate((index) => window.mimiCheck.judgeFocus(index, true), i);
    if (finding) found.push(finding);
  }
  if (doubtful.length) await page.evaluate(() => window.mimiCheck.restoreFocus());
  return found;
}
