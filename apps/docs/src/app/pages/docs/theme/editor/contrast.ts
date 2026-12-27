import { scopeThemeCss } from '../theme-scope';
import { THEME_MODES, type ThemeMode } from './css-text';
import { type Rgb, ratio, toHex } from './editor-color';
import { ACCENT_CONTROLS, COLOR_CONTROLS, type ColorControl } from './editor-controls';

/** Las partes donde se mide: llevan el tema de partida, y encima solo lo que se está midiendo. */
export const PROBE_ATTRIBUTE = 'data-theme-probe';

const text = (id: string, name: string, back: string): ColorControl => ({
  id,
  name: `--mimi-${name}`,
  against: [`--mimi-${back}`],
  min: 4.5,
});
/**
 * No tienen control, pero cambian al cambiar otros o al pegar un tema: lo elegido (Select, Tabs,
 * Tree), los textos que siguen al texto y los avisos.
 */
const OTHERS: readonly ColorControl[] = [
  text('selected', 'selected-fg', 'selected-bg'),
  text('cardText', 'card-foreground', 'card'),
  text('popoverText', 'popover-foreground', 'popover'),
  text('secondaryText', 'secondary-foreground', 'secondary'),
  text('warningText', 'warning-soft-foreground', 'warning-soft'),
  text('infoText', 'info-soft-foreground', 'info-soft'),
  {
    id: 'errorText',
    name: '--mimi-destructive-text',
    against: ['--mimi-background', '--mimi-card'],
    min: 4.5,
  },
];
/** La variable que vale cuando un tema no pone la otra, como en `theme-base.css`. */
const FALLBACK: Readonly<Record<string, string>> = {
  '--mimi-destructive-text': '--mimi-destructive',
};
/** Los que siguen al texto: si el texto ya no se lee, no se repite el aviso por cada uno. */
export const TEXT_FOLLOWERS: readonly string[] = ['cardText', 'popoverText', 'secondaryText'];
const CONTROLS = [...COLOR_CONTROLS, ...ACCENT_CONTROLS, ...OTHERS];
const CHECKS = CONTROLS.filter(
  (control): control is ColorControl & Required<Pick<ColorControl, 'against' | 'min'>> =>
    !!control.against && !!control.min,
);

export interface ContrastCheck {
  readonly id: string;
  readonly mode: ThemeMode;
  /** El peor de sus fondos, redondeado hacia abajo: 4,49 no se lee como 4,5. */
  readonly ratio: number;
  readonly min: number;
  readonly ok: boolean;
}
export interface Measured {
  readonly checks: readonly ContrastCheck[];
  /** Cada color de Avanzado como se ve sobre la página, en `#rrggbb` (los hay con transparencia). */
  readonly painted: Readonly<Record<ThemeMode, Readonly<Record<string, string>>>>;
}

/** Una variable que el tema no pone (Simple y lo elegido): cada componente usa su respaldo. */
const UNSET = 'rgba(1, 2, 3, 0)';
const [PAGE, CARD] = ['--mimi-background', '--mimi-card'];
/** Lo que hay debajo de un fondo: la página y, si no es ella, también la tarjeta. */
const stacks = (back: string): readonly (readonly string[])[] => {
  if (back === PAGE) return [[PAGE]];
  if (back === CARD) return [[PAGE, CARD]];
  return [
    [PAGE, back],
    [PAGE, CARD, back],
  ];
};

/**
 * Mide el contraste con los colores que pinta el navegador: los temas usan `oklch`, `color-mix` y
 * transparencias, y calcularlos aparte sería otra cuenta. Devuelve la función que mide un CSS de
 * cambios sobre el tema de partida, y la que quita sus elementos; sin canvas (en las pruebas), no
 * hay medida.
 */
export function contrastMeter(
  document: Document,
  canvasAttribute: string,
): { measure(changes: string): Measured | null; destroy(): void } {
  if (typeof CanvasRenderingContext2D === 'undefined') {
    return { measure: () => null, destroy: () => undefined };
  }
  const style = document.createElement('style');
  style.setAttribute('data-mimi-scoped', '');
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 1;
  const pen = canvas.getContext('2d', { willReadFrequently: true });
  const names = [
    ...new Set(CONTROLS.flatMap(({ name, against = [] }) => [PAGE, CARD, name, ...against])),
  ];
  const probes = THEME_MODES.map((mode) => {
    const host = document.createElement('div');
    host.hidden = true;
    host.setAttribute(canvasAttribute, '');
    host.setAttribute(PROBE_ATTRIBUTE, '');
    host.dataset['mode'] = mode;
    const spans = names.map((name): [string, HTMLElement] => {
      const span = document.createElement('span');
      const fallback = FALLBACK[name] ? `var(${FALLBACK[name]})` : UNSET;
      span.style.color = `var(${name}, ${fallback})`;
      host.appendChild(span);
      return [name, span];
    });
    return { mode, host, spans };
  });
  document.head.appendChild(style);
  document.body.append(...probes.map(({ host }) => host));

  const paint = (colors: readonly string[]): Rgb => {
    for (const color of colors) {
      pen!.fillStyle = color;
      pen!.fillRect(0, 0, 1, 1);
    }
    const [r, g, b] = pen!.getImageData(0, 0, 1, 1).data;
    return [r, g, b];
  };

  return {
    measure(changes) {
      if (!pen) return null;
      style.textContent = scopeThemeCss(changes, `[${canvasAttribute}][${PROBE_ATTRIBUTE}]`, 'own');
      const painted: Record<ThemeMode, Record<string, string>> = { light: {}, dark: {} };
      const checks = probes.flatMap(({ mode, spans }) => {
        const colors = new Map(spans.map(([name, el]) => [name, getComputedStyle(el).color]));
        const css = (stack: readonly string[]) => stack.map((name) => colors.get(name)!);
        const isSet = (name: string) => colors.get(name) !== UNSET;
        for (const { name } of CONTROLS) {
          if (isSet(name)) painted[mode][name] = toHex(paint(css([PAGE, name])));
        }
        const measured = CHECKS.filter(({ name, against }) => [name, ...against].every(isSet));
        return measured.map(({ id, name, against, min }): ContrastCheck => {
          const worst = Math.min(
            ...against
              .flatMap(stacks)
              .map((stack) => ratio(paint(css([...stack, name])), paint(css(stack)))),
          );
          return { id, mode, ratio: Math.floor(worst * 10) / 10, min, ok: worst >= min };
        });
      });
      return { checks, painted };
    },
    destroy() {
      style.remove();
      probes.forEach(({ host }) => host.remove());
    },
  };
}
