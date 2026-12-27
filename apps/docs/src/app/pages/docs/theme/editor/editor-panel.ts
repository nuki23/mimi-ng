import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MimiScrollArea } from '@/components/ui/scroll-area';
import { MimiSelectImports } from '@/components/ui/select';
import {
  MIMI_SELECT_TEXT,
  MIMI_SELECT_TEXT_EN,
  MIMI_SELECT_TEXT_ES,
} from '@/components/ui/select/select-texts';
import { MimiToggleGroupImports } from '@/components/ui/toggle-group';
import type { MimiSize } from '@/components/ui/utils/size';
import { SITE_PRESETS, type SitePreset } from '../../../../core/site-preset.service';
import { injectThemeText } from '../theme-text';
import type { ThemeMode } from './css-text';
import { EditorAdvanced } from './editor-advanced';
import { EditorContrast } from './editor-contrast';
import { EditorEasy } from './editor-easy';
import { newTheme } from './editor-model';
import { type EditorLevel, EditorState } from './editor-state';
import { EditorTake } from './editor-take';
import { injectEditorText, localText } from './editor-text';

/** Los ajustes del tema: es del sitio, con el tema, el modo y el tamaño del sitio. */
@Component({
  selector: 'app-editor-panel',
  imports: [
    RouterLink,
    EditorAdvanced,
    EditorContrast,
    EditorEasy,
    EditorTake,
    MimiScrollArea,
    MimiSelectImports,
    MimiToggleGroupImports,
  ],
  template: `
    <div class="flex items-center justify-between gap-3 border-b px-4 py-3">
      <h1 class="text-[0.9375rem] font-semibold">{{ t.title }}</h1>
      <a
        routerLink="/docs/theme"
        class="text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
        [attr.aria-label]="t.backLabel"
        >{{ t.back }}</a
      >
    </div>
    <div mimiScrollArea [aria-label]="t.settings" class="flex min-h-0 flex-1 flex-col gap-4 p-4">
      <div class="flex flex-col gap-1.5">
        <label for="editor-base" [class]="label">{{ t.base }}</label>
        <mimi-select
          id="editor-base"
          [value]="state.theme().base"
          (valueChange)="start($event)"
          [sheetTitle]="t.base"
        >
          @for (theme of themes; track theme.id) {
            <mimi-option [value]="theme.id" [label]="theme.name" />
          }
          <ng-template mimiSelectOption let-option let-trigger="trigger">
            @let theme = byId(option.value);
            <span class="flex min-w-0 flex-1 items-center gap-2.5 text-left">
              <span
                aria-hidden="true"
                class="flex shrink-0 forced-color-adjust-none [&>:last-child]:-ml-[7px]"
              >
                @for (color of theme.swatch; track color) {
                  <span
                    class="size-[18px] rounded-full border-2 border-popover shadow-[shadow:0_0_0_1px_var(--mimi-border)]"
                    [style.background]="color"
                  ></span>
                }
              </span>
              <span class="flex min-w-0 flex-col py-1">
                <span class="truncate">{{ option.label }}</span>
                @if (!trigger) {
                  <span class="text-xs whitespace-normal text-muted-foreground">{{
                    tx.themes[theme.id]
                  }}</span>
                }
              </span>
            </span>
          </ng-template>
        </mimi-select>
      </div>

      <div class="flex flex-col gap-1.5">
        <span id="editor-level" [class]="label">{{ t.level }}</span>
        <mimi-toggle-group
          aria-labelledby="editor-level"
          aria-describedby="editor-level-hint"
          class="w-full"
          [value]="state.level()"
          (valueChange)="state.level.set($any($event))"
        >
          @for (level of levels; track level) {
            <button [mimiToggleGroupItem]="level" class="flex-1">{{ t.levels[level] }}</button>
          }
        </mimi-toggle-group>
        <p id="editor-level-hint" class="text-xs text-muted-foreground">
          {{ t.levelHints[state.level()] }}
        </p>
      </div>
      <div class="flex flex-col gap-1.5">
        <span id="editor-mode" [class]="label">{{ t.mode }}</span>
        <mimi-toggle-group
          aria-labelledby="editor-mode"
          class="w-full"
          [value]="state.mode()"
          (valueChange)="state.mode.set($any($event))"
        >
          @for (mode of modes; track mode) {
            <button [mimiToggleGroupItem]="mode" class="flex-1">{{ t.modes[mode] }}</button>
          }
        </mimi-toggle-group>
      </div>
      <div class="flex flex-col gap-1.5">
        <span id="editor-size" [class]="label">{{ t.size }}</span>
        <mimi-toggle-group
          aria-labelledby="editor-size"
          class="w-full"
          [value]="state.size()"
          (valueChange)="state.size.set($any($event))"
        >
          @for (size of sizes; track size) {
            <button [mimiToggleGroupItem]="size" class="flex-1">{{ size }}</button>
          }
        </mimi-toggle-group>
      </div>
      @if (state.level() === 'easy') {
        <app-editor-easy class="border-t pt-4" />
      } @else {
        @defer (on immediate) {
          <app-editor-advanced class="-mx-2" />
        } @placeholder {
          <p class="text-[0.8125rem] text-muted-foreground">{{ t.loadingLevel }}</p>
        } @error {
          <p role="alert" class="text-[0.8125rem]">{{ t.levelError }}</p>
        }
      }
      <app-editor-contrast class="border-t pt-4" />
    </div>
    <app-editor-take class="border-t p-3" />
  `,
  providers: [localText(MIMI_SELECT_TEXT, MIMI_SELECT_TEXT_EN, MIMI_SELECT_TEXT_ES)],
  host: { class: 'flex flex-col' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EditorPanel {
  protected readonly state = inject(EditorState);
  protected readonly t = injectEditorText();
  protected readonly tx = injectThemeText();
  protected readonly themes = SITE_PRESETS;
  protected readonly levels: readonly EditorLevel[] = ['easy', 'advanced'];
  protected readonly modes: readonly ThemeMode[] = ['light', 'dark'];
  protected readonly sizes: readonly MimiSize[] = ['sm', 'md', 'lg'];
  protected readonly label = 'text-[0.8125rem] font-medium';

  protected byId(id: unknown) {
    return SITE_PRESETS.find((theme) => theme.id === id)!;
  }

  protected start(id: SitePreset | null): void {
    if (id && id !== this.state.theme().base) this.state.replace(newTheme(id));
  }
}
