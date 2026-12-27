import { ChangeDetectionStrategy, Component, DOCUMENT, computed, inject } from '@angular/core';
import { MimiButton } from '@/components/ui/button';
import { MimiSlider } from '@/components/ui/slider';
import { MimiToggleGroupImports } from '@/components/ui/toggle-group';
import type { MimiSize } from '@/components/ui/utils/size';
import { requestThemeFonts } from '../../../../core/theme-fonts';
import {
  BORDER_LEVELS,
  CORNER_LEVELS,
  EASY_COLORS,
  EDITOR_FONTS,
  EFFECT_LEVELS,
  type EffectLevel,
  SHADOW_SOURCES,
  type ShadowLevel,
  type SpaceLevel,
  THEME_BORDER,
  THEME_CORNER,
  type TextLevel,
  cornerPx,
  current,
  edit,
  fontName,
  forDark,
  valuePx,
} from './editor-controls';
import type { EditorTheme, LoadedTheme } from './editor-model';
import { EditorState } from './editor-state';
import { injectEditorText } from './editor-text';
import { MeasureField } from './measure-field';

/** Lo elegido, con el fondo suave y el borde del tema (sin visto); en alto contraste, el borde. */
const CHOICE =
  'forced-colors:has-checked:border-[color:Highlight] relative flex min-h-9 cursor-pointer items-center justify-center rounded-md border px-2 py-1.5 text-center text-[0.8125rem] leading-tight has-checked:border-[color:var(--mimi-selected-border,var(--mimi-primary))] has-checked:bg-[color:var(--mimi-selected-bg,var(--mimi-muted))] has-checked:text-[color:var(--mimi-selected-fg,var(--mimi-foreground))] has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring hover:not-has-checked:bg-muted';

/** Un ajuste de tres opciones. */
interface QuickGroup {
  readonly id: string;
  readonly label: string;
  /** La que está puesta, si coincide con alguna. */
  readonly value: string | null;
  readonly options: readonly { readonly value: string; readonly label: string }[];
  // Como método: cada ajuste recibe solo sus propias opciones.
  pick(value: string): void;
}

/** Nivel Fácil: pocos ajustes, cada uno con muchos cambios detrás. */
@Component({
  selector: 'app-editor-easy',
  imports: [MeasureField, MimiButton, MimiSlider, MimiToggleGroupImports],
  template: `
    <h2 class="text-sm font-semibold">{{ t.quick }}</h2>

    <fieldset class="flex min-w-0 flex-col gap-2">
      <legend [class]="label" class="mb-2">{{ t.primary }}</legend>
      <div class="flex flex-wrap gap-2.5">
        @for (color of colors; track color.id) {
          <label
            class="relative size-8 cursor-pointer rounded-full border border-border bg-(--swatch) outline-offset-2 has-checked:shadow-[shadow:0_0_0_2px_var(--mimi-card),0_0_0_4px_var(--mimi-foreground)] forced-color-adjust-none forced-colors:has-checked:shadow-[shadow:0_0_0_2px_Canvas,0_0_0_4px_CanvasText] forced-colors:has-focus-visible:outline-[color:Highlight] has-focus-visible:outline-3 has-focus-visible:outline-offset-5 has-focus-visible:outline-ring"
            [style.--swatch]="color.hex"
          >
            <input
              type="radio"
              name="editor-primary"
              class="absolute inset-0 cursor-pointer appearance-none rounded-full opacity-0"
              [checked]="primary() === color.hex"
              (change)="pickPrimary(color.hex)"
            />
            <span class="sr-only">{{ t.easyColors[color.id] }}</span>
          </label>
        }
      </div>
    </fieldset>

    <div class="flex flex-col gap-1">
      <div class="flex items-baseline justify-between gap-2">
        <span id="editor-corners" [class]="label">{{ t.corners }}</span>
        <span class="text-xs text-muted-foreground" aria-hidden="true">{{ cornerLabel() }}</span>
      </div>
      <mimi-slider
        aria-labelledby="editor-corners"
        showValue="never"
        [min]="0"
        [max]="cornerLevels.length - 1"
        [format]="cornerText()"
        [value]="corner()"
        (valueChange)="pickCorner($any($event))"
      />
      <div aria-hidden="true" class="flex justify-between text-xs text-muted-foreground">
        <span>{{ t.cornerLevels.straight }}</span>
        <span>{{ t.cornerLevels.pill }}</span>
      </div>
    </div>

    @for (group of groups(); track group.id) {
      <div class="flex flex-col gap-1.5">
        <span [id]="'editor-' + group.id" [class]="label">{{ group.label }}</span>
        <mimi-toggle-group
          class="w-full"
          [attr.data-group]="group.id"
          [aria-labelledby]="'editor-' + group.id"
          [value]="group.value"
          (valueChange)="$event !== null && group.pick($any($event))"
        >
          @for (option of group.options; track option.value) {
            <button [mimiToggleGroupItem]="option.value">{{ option.label }}</button>
          }
        </mimi-toggle-group>
      </div>
    }

    <fieldset class="min-w-0">
      <legend [class]="label" class="mb-2">{{ t.font }}</legend>
      <div class="grid grid-cols-2 gap-2">
        @for (font of fonts; track font.name) {
          <label [class]="choice" [style.font-family]="font.stack">
            <input
              type="radio"
              name="editor-font"
              class="absolute inset-0 cursor-pointer appearance-none opacity-0"
              [checked]="fontNow() === font.name"
              (change)="pickFont(font.stack)"
            />
            {{ font.name }}
          </label>
        }
      </div>
    </fieldset>

    <fieldset class="min-w-0">
      <legend [class]="label" class="mb-2">{{ t.exact }}</legend>
      <div class="grid grid-cols-2 gap-3">
        @for (field of fields(); track field.id) {
          <app-measure-field
            [id]="'easy-' + field.id"
            [label]="field.label"
            hintId="easy-hint"
            [value]="field.value"
            [themePx]="field.px"
            [max]="field.max"
            (changed)="field.change($event)"
          />
        }
      </div>
      <p id="easy-hint" class="mt-2 text-xs text-muted-foreground">{{ t.exactHint }}</p>
    </fieldset>

    <button mimiBtn type="button" variant="outline" class="w-full" (click)="state.surprise()">
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="m12 3 2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2z" />
      </svg>
      {{ t.surprise }}
    </button>
    <p class="text-xs text-muted-foreground">{{ t.toAdvanced }}</p>
  `,
  host: { class: 'flex flex-col gap-4' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EditorEasy {
  protected readonly state = inject(EditorState);
  protected readonly t = injectEditorText();
  protected readonly label = 'text-[0.8125rem] font-medium';
  protected readonly choice = CHOICE;
  protected readonly colors = EASY_COLORS;
  protected readonly fonts = EDITOR_FONTS;
  protected readonly cornerLevels = CORNER_LEVELS;

  constructor() {
    // Cada nombre se ve en su letra.
    const document = inject(DOCUMENT);
    for (const { sheet } of EDITOR_FONTS) if (sheet) requestThemeFonts(document, sheet);
  }

  /** Lo que se lee del tema, cuando ya está cargado. */
  private read<T>(from: (theme: EditorTheme, base: LoadedTheme) => T): T | null {
    const base = this.state.base();
    return base && from(this.state.theme(), base);
  }

  protected readonly primary = computed(() => this.state.hex('--mimi-primary', 'light'));
  protected pickPrimary(hex: string): void {
    this.state.update((theme, base) => {
      const own = edit.primary(theme, base, { light: null, dark: null });
      // La muestra que es la del tema vuelve a la suya, también en oscuro.
      return base.id === 'mimi' && hex === EASY_COLORS[0].hex
        ? own
        : edit.primary(theme, base, { light: hex, dark: forDark(hex) });
    });
  }

  private readonly level = computed(() => this.read(current.corners));
  protected readonly corner = computed(() =>
    CORNER_LEVELS.indexOf(this.level() ?? THEME_CORNER[this.state.theme().base]),
  );
  protected readonly cornerLabel = computed(() => {
    const level = this.level();
    return level || !this.state.base() ? level && this.t.cornerLevels[level] : this.t.custom;
  });
  protected readonly cornerText = computed(() => {
    const [now, label] = [this.corner(), this.cornerLabel()];
    return (value: number) =>
      value === now && label ? label : this.t.cornerLevels[CORNER_LEVELS[value]];
  });
  protected pickCorner(index: number): void {
    const level = CORNER_LEVELS[index];
    this.state.update((theme, base) =>
      edit.corners(theme, base, level === THEME_CORNER[base.id] ? null : level),
    );
  }

  protected readonly groups = computed(() => {
    const { t, state } = this;
    const options = <K extends string>(names: Readonly<Record<K, string>>, order: readonly K[]) =>
      order.map((value) => ({ value, label: names[value] }));
    const groups: readonly QuickGroup[] = [
      {
        id: 'space',
        label: t.space,
        value: this.read(current.space),
        options: options(t.spaces, ['compact', 'normal', 'wide']),
        pick: (level: SpaceLevel) => state.update((th, b) => edit.space(th, b, level)),
      },
      {
        id: 'text',
        label: t.textSize,
        value: this.read(current.text),
        options: options(t.textSizes, ['small', 'normal', 'large']),
        pick: (level: TextLevel) => state.update((th, b) => edit.text(th, b, level)),
      },
      {
        id: 'borders',
        label: t.borders,
        value: this.read(current.borders),
        options: BORDER_LEVELS.map((value) => ({ value, label: value.replace('px', ' px') })),
        pick: (width: string) =>
          state.update((th, b) => edit.borders(th, b, width === THEME_BORDER[b.id] ? null : width)),
      },
      {
        id: 'shadows',
        label: t.shadows,
        value: this.read((theme, base) => current.shadows(theme, base, state.themes()!)),
        options: options(t.shadowLevels, ['none', 'soft', 'hard']),
        pick: (level: ShadowLevel) =>
          state.update((th, b) =>
            edit.shadows(th, b, state.themes()!.get(SHADOW_SOURCES[level])!, level),
          ),
      },
      {
        id: 'effects',
        label: t.effects,
        value: this.read(current.effects),
        options: options(t.effectLevels, EFFECT_LEVELS),
        pick: (level: EffectLevel) =>
          state.update((th, b) => edit.effects(th, b, state.themes()!.get('mimi')!, level)),
      },
    ];
    return groups;
  });

  /** La letra de todo: si los títulos llevan otra, ninguna va marcada. */
  protected readonly fontNow = computed(() => {
    const text = fontName(this.state.value('--mimi-font-sans', 'light'));
    const title = fontName(this.state.value('--mimi-font-heading', 'light'));
    return !title || title === text ? text : null;
  });
  protected pickFont(stack: string): void {
    this.state.update((theme, base) => edit.font(theme, base, stack));
  }

  /** Lo que se escribe a mano. Lo que sale de una opción de arriba no va aquí: se ve en gris. */
  protected readonly fields = computed(() => {
    const { t, state } = this;
    const [theme, base] = [state.theme(), state.base()];
    if (!base) return [];
    const px = (name: string) => valuePx(theme, base, name);
    const suffix: Readonly<Record<MimiSize, string>> = { sm: '-sm', md: '', lg: '-lg' };
    const [height, text] = ['height', 'text'].map(
      (kind) => `--mimi-control-${kind}${suffix[state.size()]}`,
    );
    const own = (level: unknown, name: string) =>
      level === null ? (theme.edits.light[name] ?? null) : null;
    return [
      {
        id: 'corners',
        label: t.corners,
        value: current.allCorners(theme, base),
        px: cornerPx(theme, base, 'button'),
        max: 999,
        change: (value: string | null) => state.update((th, b) => edit.allCorners(th, b, value)),
      },
      {
        id: 'height',
        label: t.height,
        value: own(current.space(theme, base), height),
        px: px(height),
        max: 120,
        change: (value: string | null) =>
          state.update((th, b) => edit.measure(th, b, [height], value)),
      },
      {
        id: 'text',
        label: t.font,
        value: own(current.text(theme, base), text),
        px: px(text),
        max: 40,
        change: (value: string | null) =>
          state.update((th, b) => edit.measure(th, b, [text], value)),
      },
      {
        id: 'border',
        label: t.borders,
        value: own(current.borders(theme, base), '--mimi-border-width'),
        px: px('--mimi-border-width'),
        max: 8,
        change: (value: string | null) => state.update((th, b) => edit.borders(th, b, value)),
      },
    ];
  });
}
