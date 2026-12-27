import {
  DOCUMENT,
  DestroyRef,
  Injectable,
  afterRenderEffect,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { mimiThemeToCss } from '@/components/ui/theme/provider';
import type { MimiSize, MimiSizeContext } from '@/components/ui/utils/size';
import { SITE_PRESETS, type SitePreset } from '../../../../core/site-preset.service';
import { requestThemeFonts } from '../../../../core/theme-fonts';
import { ThemeService } from '../../../../core/theme.service';
import { baseThemeCss, injectScopedStyle, injectThemeBase, scopeThemeCss } from '../theme-scope';
import { type Measured, PROBE_ATTRIBUTE, contrastMeter } from './contrast';
import { type ThemeMode, themeVars } from './css-text';
import { toHex, toRgb } from './editor-color';
import { EDITOR_FONTS, changeCount, fontName } from './editor-controls';
import {
  type EditorTheme,
  type LoadedTheme,
  changesCss,
  composePreset,
  effectiveValue,
  newTheme,
  presetChanges,
} from './editor-model';
import { surprise } from './surprise';
import { packTheme, saveTheme, storedTheme, themeInHash, unpackTheme } from './theme-link';

/** Las partes pintadas con el tema del editor: el lienzo y los paneles que se abren desde él. */
export const CANVAS_ATTRIBUTE = 'data-theme-canvas';
const CANVAS = `[${CANVAS_ATTRIBUTE}]`;
export type EditorLevel = 'easy' | 'advanced';

/**
 * El estado del editor. Lo provee la página: el tema, el modo y el tamaño son del lienzo; el sitio
 * sigue con los suyos. Es también el contenedor `mimiSize` de los ejemplos (`MIMI_SIZE`).
 */
@Injectable()
export class EditorState implements MimiSizeContext {
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);

  readonly theme = signal<EditorTheme>(newTheme('mimi'));
  readonly mode = signal<ThemeMode>(inject(ThemeService).isDark() ? 'dark' : 'light');
  readonly size = signal<MimiSize>('md');
  readonly page = signal(0);
  /** Cuánto detalle muestra el panel. No cambia el tema. */
  readonly level = signal<EditorLevel>('easy');

  /** Los seis temas; `null` mientras llegan (son archivos aparte). */
  readonly themes = signal<ReadonlyMap<SitePreset, LoadedTheme> | null>(null);
  readonly base = computed(() => this.themes()?.get(this.theme().base) ?? null);

  /** El tema entero, listo para `provideMimiTheme`. */
  readonly preset = computed(() => {
    const base = this.base();
    return base && composePreset(base.preset, presetChanges(this.theme().edits, base));
  });
  /** Lo que cambia frente al tema de partida, como CSS. */
  readonly css = computed(() => {
    const [base, preset] = [this.base(), this.preset()];
    return base && preset ? changesCss(base.preset, preset) : '';
  });

  private readonly meter = contrastMeter(this.document, CANVAS_ATTRIBUTE);
  private readonly measured = signal<Measured | null>(null);
  /** El contraste de los dos modos, como lo pinta el navegador; `null` si no se puede medir. */
  readonly contrast = computed(() => this.measured()?.checks ?? null);

  constructor() {
    injectThemeBase(CANVAS, 'own');
    const baseStyle = injectScopedStyle();
    const changesStyle = injectScopedStyle();
    effect(() => {
      const base = this.base();
      if (base) baseStyle.textContent = scopeThemeCss(mimiThemeToCss(base.preset), CANVAS, 'own');
    });
    effect(() => {
      // Las partes donde se mide el contraste llevan sus propios cambios.
      const scope = `${CANVAS}:not([${PROBE_ATTRIBUTE}])`;
      changesStyle.textContent = scopeThemeCss(this.css(), scope, 'own');
    });
    // Después de pintar: el tema de partida ya está en su hoja.
    afterRenderEffect({
      read: () => {
        if (this.base()) this.measured.set(this.meter.measure(this.css()));
      },
    });
    // La píldora de una lista copia los colores de su ítem, y los vuelve a leer cuando cambia el
    // tema del sitio o se mueve el foco. El tema del lienzo es otro: se le avisa.
    afterRenderEffect({
      read: () => {
        this.css();
        this.base();
        this.mode();
        for (const list of this.document.querySelectorAll(`${CANVAS} [data-list-pill]`)) {
          list.dispatchEvent(new FocusEvent('focusout'));
        }
      },
    });
    this.destroyRef.onDestroy(() => this.meter.destroy());
    effect(() => this.requestFonts());
    effect(() => {
      this.mode();
      const toaster = this.closeToasts && this.toaster();
      if (toaster) this.paint(toaster);
    });
    this.destroyRef.onDestroy(() => this.releaseToasts());
    this.keepSaved();
    void this.load();
  }

  /**
   * Cada cambio se guarda en el navegador y en la dirección, un momento después del último: un
   * deslizador cambia el tema muchas veces por segundo. Al salir, lo que falte se guarda en el acto.
   */
  private keepSaved(): void {
    const window = this.document.defaultView;
    if (!window) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let pending: EditorTheme | null = null;
    const save = () => {
      clearTimeout(timer);
      if (pending) saveTheme(window, pending);
      pending = null;
    };
    effect(() => {
      const theme = this.theme();
      // Uno que solo se está mirando no pisa el guardado: se guarda con el primer cambio.
      if (theme === this.received) {
        clearTimeout(timer);
        if (pending) saveTheme(window, pending, false);
        pending = null;
        return;
      }
      if (!this.themes()) return;
      pending = theme;
      clearTimeout(timer);
      timer = setTimeout(save, 300);
    });
    const opened = () => this.openShared(window);
    window.addEventListener('hashchange', opened);
    window.addEventListener('pagehide', save);
    this.destroyRef.onDestroy(() => {
      window.removeEventListener('hashchange', opened);
      window.removeEventListener('pagehide', save);
      clearTimeout(timer);
      // La dirección ya es la de otra página: solo en el navegador.
      if (pending) saveTheme(window, pending, false);
    });
  }

  /** El tema que trae la dirección, si trae uno. El que había se puede recuperar con «Deshacer». */
  private openShared(window: Window): boolean {
    const themes = this.themes();
    const theme = themes && unpackTheme(themeInHash(window.location.hash) ?? '', themes);
    if (!theme) return false;
    if (packTheme(theme) !== packTheme(this.theme())) {
      this.replace(theme);
      if (this.previous()) this.received = theme;
    }
    return true;
  }
  /** El tema de la dirección, mientras haya otro guardado y no se cambie nada. */
  private received: EditorTheme | null = null;

  /** Lo que había antes del último cambio que se lleva todo por delante, para «Deshacer». */
  readonly previous = signal<EditorTheme | null>(null);

  /** Un cambio de un control. */
  update(change: (theme: EditorTheme, base: LoadedTheme) => EditorTheme): void {
    const base = this.base();
    if (!base) return;
    this.previous.set(null);
    this.theme.set(change(this.theme(), base));
  }

  /** Empieza de nuevo con otro tema: si había cambios, se pueden recuperar. */
  replace(theme: EditorTheme): void {
    const current = this.theme();
    this.previous.set(changeCount(current) > 0 ? current : null);
    this.theme.set(theme);
  }

  undo(): void {
    const previous = this.previous();
    if (!previous) return;
    this.previous.set(null);
    this.theme.set(previous);
  }

  /** «Sorpréndeme»: otro tema al azar sobre el mismo punto de partida. */
  surprise(): void {
    const [base, themes] = [this.base(), this.themes()];
    if (!base || !themes) return;
    this.replace(
      surprise(base, themes, (theme) => {
        const whole = composePreset(base.preset, presetChanges(theme.edits, base));
        return this.meter.measure(changesCss(base.preset, whole))?.checks ?? null;
      }),
    );
  }

  value(name: string, mode: ThemeMode = this.mode()): string | undefined {
    const base = this.base();
    return base ? effectiveValue(this.theme(), base.vars, mode, name) : undefined;
  }

  /** El color de una variable en `#rrggbb`, si es opaco (sigue los `var()`). */
  hex(name: string, mode: ThemeMode = this.mode()): string | null {
    let value = this.value(name, mode);
    for (let hops = 0; hops < 8 && value; hops++) {
      const ref = /^var\((--mimi-[\w-]+)\)$/.exec(value);
      if (!ref) break;
      value = this.value(ref[1], mode);
    }
    const color = value ? toRgb(value) : null;
    return color && toHex(color);
  }

  /** Un color de Avanzado: el cambiado o, si no, como se ve en el tema. */
  color(name: string): string | null {
    const mode = this.mode();
    const own = toRgb(this.theme().edits[mode][name] ?? '');
    return own ? toHex(own) : (this.measured()?.painted[mode][name] ?? this.hex(name));
  }

  /** Pone los atributos del lienzo en un elemento que se pinta fuera de él. */
  paint(element: HTMLElement): void {
    element.setAttribute(CANVAS_ATTRIBUTE, '');
    element.dataset['mode'] = this.mode();
    element.dataset['size'] = this.size();
    element.style.colorScheme = this.mode();
    element.style.color = 'var(--mimi-foreground)';
    element.style.fontFamily = 'var(--mimi-font-sans)';
  }

  /** Cierra los toasts que se abrieron desde el lienzo. */
  private closeToasts: (() => void) | null = null;
  private readonly toaster = () => this.document.querySelector<HTMLElement>('mimi-toaster');

  /**
   * Un ejemplo mostró un toast. La pila es una para todo el sitio y se pinta en el `body`: mientras
   * se está en el editor lleva el tema del lienzo; al salir, se cierran y vuelve al del sitio.
   */
  toastsShown(close: () => void): void {
    const toaster = this.toaster();
    if (!this.closeToasts) this.toasterSize = toaster?.dataset['size'];
    if (toaster) this.paint(toaster);
    this.closeToasts = close;
  }
  /** El tamaño que tenía la pila antes de usarla desde el lienzo. */
  private toasterSize: string | undefined;

  private releaseToasts(): void {
    if (!this.closeToasts) return;
    this.closeToasts();
    const toaster = this.toaster();
    if (!toaster) return;
    toaster.removeAttribute(CANVAS_ATTRIBUTE);
    delete toaster.dataset['mode'];
    if (this.toasterSize) toaster.dataset['size'] = this.toasterSize;
    else delete toaster.dataset['size'];
    for (const property of ['color', 'color-scheme', 'font-family']) {
      toaster.style.removeProperty(property);
    }
  }

  private async load(): Promise<void> {
    const base = baseThemeCss(this.document);
    const themes = await Promise.all(
      SITE_PRESETS.map(async ({ id, load }): Promise<[SitePreset, LoadedTheme]> => {
        const preset = load ? await load() : {};
        return [id, { id, preset, vars: themeVars(base, mimiThemeToCss(preset)) }];
      }),
    );
    if (this.destroyRef.destroyed) return;
    this.themes.set(new Map(themes));
    const window = this.document.defaultView;
    if (!window) return;
    // Primero lo guardado; si la dirección trae otro, manda y lo guardado queda en «Deshacer».
    const stored = unpackTheme(storedTheme(window), this.themes()!);
    if (stored) this.theme.set(stored);
    this.openShared(window);
  }

  /** Las letras del tema de partida y las elegidas: cada una está en la hoja de un tema. */
  private requestFonts(): void {
    const { base } = this.theme();
    if (SITE_PRESETS.find((t) => t.id === base)?.fonts) requestThemeFonts(this.document, base);
    for (const name of ['--mimi-font-sans', '--mimi-font-heading']) {
      const family = fontName(this.value(name, 'light'));
      const sheet = EDITOR_FONTS.find((font) => font.name === family)?.sheet;
      if (sheet) requestThemeFonts(this.document, sheet);
    }
  }
}
