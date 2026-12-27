import { ChangeDetectionStrategy, Component, DOCUMENT, computed, inject } from '@angular/core';
import { MimiAccordionImports } from '@/components/ui/accordion';
import { MimiButton } from '@/components/ui/button';
import { MimiColorInput } from '@/components/ui/color-picker';
import {
  MIMI_COLOR_PICKER_TEXT,
  MIMI_COLOR_PICKER_TEXT_EN,
  MIMI_COLOR_PICKER_TEXT_ES,
} from '@/components/ui/color-picker/color-picker-texts';
import { MimiSelectImports } from '@/components/ui/select';
import { MimiSwitch } from '@/components/ui/switch';
import { MimiToggleGroupImports } from '@/components/ui/toggle-group';
import { requestThemeFonts } from '../../../../core/theme-fonts';
import { THEME_MODES } from './css-text';
import {
  ACCENT_CONTROLS,
  BORDER_LEVELS,
  COLOR_CONTROLS,
  CORNER_LEVELS,
  CORNER_PARTS,
  type ColorControl,
  type CornerLevel,
  type CornerPart,
  EASY_COLORS,
  EDITOR_FONTS,
  EFFECTS,
  type EffectName,
  MEASURES,
  type MeasureControl,
  SHADOW_SOURCES,
  type ShadowLevel,
  THEME_BORDER,
  cornerPart,
  cornerPx,
  cornerValues,
  current,
  edit,
  effectOn,
  fontName,
  themePx,
} from './editor-controls';
import { newTheme } from './editor-model';
import { EditorState } from './editor-state';
import { injectDecimal, injectEditorText, localText } from './editor-text';
import { MeasureField } from './measure-field';
import { SampleIcon } from './samples/sample-ui';

const SHADOW_LEVELS: readonly ShadowLevel[] = ['none', 'soft', 'color', 'hard'];

/** Nivel Avanzado: cada color y cada medida, uno por uno. */
@Component({
  selector: 'app-editor-advanced',
  imports: [
    MeasureField,
    MimiAccordionImports,
    MimiButton,
    MimiColorInput,
    MimiSelectImports,
    MimiSwitch,
    MimiToggleGroupImports,
    SampleIcon,
  ],
  template: `
    <mimi-accordion multiple size="sm" [level]="2" [region]="false" [value]="['colors']">
      @for (group of colorGroups(); track group.id) {
        <mimi-accordion-item [value]="group.id" [title]="group.title">
          <span mimiAccordionEnd [class]="count">{{ changes(group.changed) }}</span>
          <div class="flex flex-col gap-3.5 pt-1 text-foreground">
            <p class="text-xs text-muted-foreground">{{ t.colorMode[state.mode()] }}</p>
            @for (color of group.colors; track color.id) {
              <div class="flex flex-col gap-1">
                <div class="flex items-baseline justify-between gap-2 text-[0.8125rem]">
                  <label class="font-medium" [for]="'color-' + color.id">{{ color.label }}</label>
                  @if (color.ratio; as ratio) {
                    <span
                      class="text-xs tabular-nums"
                      [id]="'ratio-' + color.id"
                      [class.text-muted-foreground]="ratio.ok"
                      [class.font-medium]="!ratio.ok"
                      ><span aria-hidden="true">{{ ratio.ok ? '✓' : '✗' }}</span> {{ ratio.text
                      }}<span class="sr-only">{{ ratio.ok ? t.passes : '' }}</span></span
                    >
                  }
                </div>
                <div class="flex items-center gap-1.5">
                  <div class="min-w-0 flex-1">
                    <mimi-color-input
                      size="sm"
                      [id]="'color-' + color.id"
                      [value]="color.value"
                      [swatches]="swatches"
                      [showRecent]="false"
                      [aria-describedby]="color.ratio ? 'ratio-' + color.id : undefined"
                      (valueChange)="pickColor(color.name, $event)"
                    />
                  </div>
                  <button
                    mimiBtn
                    type="button"
                    variant="ghost"
                    size="sm"
                    class="size-8 px-0"
                    [attr.aria-label]="t.resetValue(color.label)"
                    [attr.aria-disabled]="!color.changed || null"
                    [class.opacity-40]="!color.changed"
                    (click)="pickColor(color.name, null)"
                  >
                    <svg sampleIcon="reload"></svg>
                  </button>
                </div>
              </div>
            }
          </div>
        </mimi-accordion-item>
      }

      <mimi-accordion-item value="corners" [title]="t.cornersByPart">
        <span mimiAccordionEnd [class]="count">{{ changes(cornerChanges()) }}</span>
        <div class="flex flex-col gap-3.5 pt-1 text-foreground">
          @for (corner of corners(); track corner.part) {
            <div class="flex flex-col gap-1.5">
              <div class="flex items-baseline justify-between gap-2">
                <span [id]="'corner-' + corner.part" [class]="label">{{ corner.label }}</span>
                <span class="text-xs text-muted-foreground">{{ corner.now }}</span>
              </div>
              <mimi-toggle-group
                class="w-full"
                [aria-labelledby]="'corner-' + corner.part"
                [value]="corner.level"
                (valueChange)="pickCorner(corner.part, $any($event))"
              >
                @for (level of cornerLevels; track level) {
                  <button [mimiToggleGroupItem]="level" class="px-1 text-xs">
                    {{ t.cornerLevels[level] }}
                  </button>
                }
              </mimi-toggle-group>
            </div>
          }
        </div>
      </mimi-accordion-item>

      <mimi-accordion-item value="effects" [title]="t.effects">
        <span mimiAccordionEnd [class]="count">{{ changes(effectChanges()) }}</span>
        <div class="flex flex-col gap-3 pt-1 text-foreground">
          @for (effect of effects(); track effect.id) {
            <div class="flex items-center justify-between gap-3">
              <label [for]="'effect-' + effect.id" [class]="label" class="flex-1 cursor-pointer">{{
                effect.label
              }}</label>
              <mimi-switch
                [id]="'effect-' + effect.id"
                [checked]="effect.on"
                (checkedChange)="pickEffect(effect.id, $event)"
              />
            </div>
          }
        </div>
      </mimi-accordion-item>

      <mimi-accordion-item value="looks" [title]="t.looks">
        <span mimiAccordionEnd [class]="count">{{ changes(lookChanges()) }}</span>
        <div class="flex flex-col gap-3.5 pt-1 text-foreground">
          <div class="flex flex-col gap-1.5">
            <span id="adv-borders" [class]="label">{{ t.borderWidth }}</span>
            <mimi-toggle-group
              class="w-full"
              aria-labelledby="adv-borders"
              [value]="border()"
              (valueChange)="pickBorder($any($event))"
            >
              @for (width of borderLevels; track width) {
                <button [mimiToggleGroupItem]="width">{{ width.replace('px', ' px') }}</button>
              }
            </mimi-toggle-group>
          </div>
          @for (font of fontFields(); track font.id) {
            <div class="flex flex-col gap-1.5">
              <label [for]="'adv-' + font.id" [class]="label">{{ font.label }}</label>
              <mimi-select
                size="sm"
                [id]="'adv-' + font.id"
                [value]="font.value"
                [sheetTitle]="font.label"
                (valueChange)="pickFont(font.id, $any($event))"
              >
                @for (option of fonts; track option.name) {
                  <mimi-option [value]="option.name" [label]="option.name" />
                }
                <ng-template mimiSelectOption let-option>
                  <span [style.font-family]="stackOf(option.value)">{{ option.label }}</span>
                </ng-template>
              </mimi-select>
            </div>
          }
          <div class="flex flex-col gap-1.5">
            <span id="adv-shadows" [class]="label">{{ t.shadows }}</span>
            <mimi-toggle-group
              class="w-full"
              aria-labelledby="adv-shadows"
              [value]="shadow()"
              (valueChange)="pickShadow($any($event))"
            >
              @for (level of shadowLevels; track level) {
                <button [mimiToggleGroupItem]="level" class="px-1">
                  {{ t.shadowLevels[level] }}
                </button>
              }
            </mimi-toggle-group>
          </div>
        </div>
      </mimi-accordion-item>

      <mimi-accordion-item value="measures" [title]="t.measures">
        <span mimiAccordionEnd [class]="count">{{ changes(measureChanges()) }}</span>
        <div class="flex flex-col gap-3 pt-1 text-foreground">
          @for (field of measures(); track field.id) {
            <app-measure-field
              [resettable]="true"
              [id]="'measure-' + field.id"
              [label]="field.label"
              hintId="measures-hint"
              [value]="field.value"
              [themePx]="field.px"
              [max]="field.max"
              (changed)="pickMeasure(field.control, $event)"
            />
          }
          @if (state.size() !== 'md') {
            <p class="text-xs text-muted-foreground">{{ t.mdOnly }}</p>
          }
          <p id="measures-hint" class="text-xs text-muted-foreground">{{ t.exactHint }}</p>
        </div>
      </mimi-accordion-item>
    </mimi-accordion>
  `,
  providers: [
    localText(MIMI_COLOR_PICKER_TEXT, MIMI_COLOR_PICKER_TEXT_EN, MIMI_COLOR_PICKER_TEXT_ES),
  ],
  host: { class: 'block' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EditorAdvanced {
  protected readonly state = inject(EditorState);
  protected readonly t = injectEditorText();
  private readonly decimal = injectDecimal();
  protected readonly label = 'text-[0.8125rem] font-medium';
  protected readonly count = 'text-xs font-normal text-muted-foreground';
  protected readonly swatches = EASY_COLORS.map(({ hex }) => hex);
  protected readonly cornerLevels = CORNER_LEVELS;
  protected readonly borderLevels = BORDER_LEVELS;
  protected readonly shadowLevels = SHADOW_LEVELS;
  protected readonly fonts = EDITOR_FONTS;

  constructor() {
    const document = inject(DOCUMENT);
    for (const { sheet } of EDITOR_FONTS) if (sheet) requestThemeFonts(document, sheet);
  }

  protected changes(count: number): string {
    return count > 0 ? this.t.changes(count) : '';
  }
  /** Cuántos de estos grupos de variables cambian frente al tema de partida. */
  private changed(groups: readonly (readonly string[])[]): number {
    const { edits } = this.state.theme();
    return groups.filter((names) =>
      names.some((name) => THEME_MODES.some((mode) => name in edits[mode])),
    ).length;
  }

  // ── Colores ──
  protected readonly colorGroups = computed(() => {
    const [checks, mode] = [this.state.contrast(), this.state.mode()];
    const { edits } = this.state.theme();
    const colors = (controls: readonly ColorControl[]) =>
      controls.map(({ id, name }) => {
        const check = checks?.find((c) => c.id === id && c.mode === mode);
        const ratio = check && `${this.decimal(check.ratio)}:1`;
        return {
          id,
          name,
          label: this.t.colorNames[id],
          value: this.state.color(name) ?? '',
          changed: name in edits[mode],
          ratio: check && {
            ok: check.ok,
            text: check.ok ? ratio : this.t.needs(ratio!, `${this.decimal(check.min)}:1`),
          },
        };
      });
    const group = (id: 'colors' | 'accent', controls: readonly ColorControl[]) => ({
      id,
      title: this.t.colorGroups[id],
      colors: colors(controls),
      changed: this.changed(controls.map(({ name }) => [name])),
    });
    return [group('colors', COLOR_CONTROLS), group('accent', ACCENT_CONTROLS)];
  });
  protected pickColor(name: string, value: string | null): void {
    // Al abrir, el Color Picker puede devolver el mismo color.
    if (value !== null && value === this.state.color(name)) return;
    this.state.update((theme, base) => edit.color(theme, base, name, this.state.mode(), value));
  }

  // ── Esquinas ──
  protected readonly corners = computed(() => {
    const [theme, base] = [this.state.theme(), this.state.base()];
    return CORNER_PARTS.map((part) => ({
      part,
      label: this.t.cornerParts[part],
      level: base && current.corner(theme, base, part),
      now: base ? `${this.decimal(cornerPx(theme, base, part))} px` : '',
    }));
  });
  protected readonly cornerChanges = computed(() =>
    this.changed(CORNER_PARTS.map((part) => Object.keys(cornerValues(part, '0px')))),
  );
  protected pickCorner(part: CornerPart, level: CornerLevel): void {
    const [value] = Object.values(cornerPart(part, level));
    this.state.update((theme, base) => edit.corner(theme, base, part, value));
  }

  // ── Efectos ──
  protected readonly effects = computed(() => {
    const [theme, base] = [this.state.theme(), this.state.base()];
    return EFFECTS.map((id) => ({
      id,
      label: this.t.effectNames[id],
      on: !!base && effectOn(theme, base.vars, id),
    }));
  });
  protected readonly effectChanges = computed(() => {
    const base = this.state.base();
    if (!base) return 0;
    const start = newTheme(base.id);
    return EFFECTS.filter(
      (id) => effectOn(this.state.theme(), base.vars, id) !== effectOn(start, base.vars, id),
    ).length;
  });
  protected pickEffect(effect: EffectName, on: boolean): void {
    const mimi = this.state.themes()?.get('mimi');
    if (!mimi) return;
    this.state.update((theme, base) => edit.effect(theme, base, mimi, effect, on));
  }

  // ── Bordes, letra y sombras ──
  protected readonly border = computed(() => {
    const base = this.state.base();
    return base && current.borders(this.state.theme(), base);
  });
  protected pickBorder(width: string): void {
    this.state.update((theme, base) =>
      edit.borders(theme, base, width === THEME_BORDER[base.id] ? null : width),
    );
  }
  protected readonly fontFields = computed(() => {
    const text = fontName(this.state.value('--mimi-font-sans', 'light'));
    const title = fontName(this.state.value('--mimi-font-heading', 'light'));
    return [
      { id: 'text-font', label: this.t.textFont, value: text },
      { id: 'title-font', label: this.t.titleFont, value: title || text },
    ];
  });
  protected stackOf(name: unknown): string | undefined {
    return EDITOR_FONTS.find((font) => font.name === name)?.stack;
  }
  protected pickFont(id: string, name: string): void {
    const stack = this.stackOf(name);
    if (!stack) return;
    this.state.update((theme, base) =>
      id === 'text-font' ? edit.textFont(theme, base, stack) : edit.titleFont(theme, base, stack),
    );
  }
  protected readonly shadow = computed(() => {
    const [base, themes] = [this.state.base(), this.state.themes()];
    return base && themes && current.shadows(this.state.theme(), base, themes);
  });
  protected pickShadow(level: ShadowLevel): void {
    const source = this.state.themes()?.get(SHADOW_SOURCES[level]);
    if (source) this.state.update((theme, base) => edit.shadows(theme, base, source, level));
  }
  protected readonly lookChanges = computed(() =>
    this.changed([
      ['--mimi-border-width'],
      ['--mimi-font-sans'],
      ['--mimi-font-heading'],
      ['--mimi-shadow-card'],
    ]),
  );

  // ── Medidas ──
  protected readonly measures = computed(() => {
    const [theme, base, size] = [this.state.theme(), this.state.base(), this.state.size()];
    if (!base) return [];
    const start = newTheme(base.id);
    return MEASURES.filter((control) => !control.mdOnly || size === 'md').map((control) => {
      const [name] = control.names(size);
      return {
        id: control.id,
        label: this.t.measureNames[control.id](size),
        value: theme.edits.light[name] ?? null,
        px: control.part ? cornerPx(start, base, control.part) : themePx(base.vars, name),
        max: control.max,
        control,
      };
    });
  });
  protected readonly measureChanges = computed(
    () => this.measures().filter(({ value }) => value !== null).length,
  );
  protected pickMeasure({ id, part, names }: MeasureControl, value: string | null): void {
    this.state.update((theme, base) => {
      if (part) return edit.corner(theme, base, part, value);
      if (id === 'border') return edit.borders(theme, base, value);
      return edit.measure(theme, base, names(this.state.size()), value);
    });
  }
}
