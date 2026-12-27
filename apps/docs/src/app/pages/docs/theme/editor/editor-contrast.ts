import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { EditorState } from './editor-state';
import { injectDecimal, injectEditorText } from './editor-text';

/** El resumen del contraste del tema, en los dos modos. Solo avisa. */
@Component({
  selector: 'app-editor-contrast',
  template: `
    <h2 class="text-[0.8125rem] font-medium">{{ t.contrast }}</h2>
    @if (low(); as items) {
      <p class="text-[0.8125rem]" role="status">
        {{ items.length ? t.contrastLow(items.length) : t.contrastOk }}
      </p>
      @if (items.length) {
        <ul class="flex list-disc flex-col gap-0.5 pl-4 text-xs">
          @for (item of items; track item) {
            <li>{{ item }}</li>
          }
        </ul>
      }
    }
    <p class="text-xs text-muted-foreground">{{ t.contrastHint }}</p>
  `,
  host: { class: 'flex flex-col gap-1' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EditorContrast {
  private readonly state = inject(EditorState);
  protected readonly t = injectEditorText();
  private readonly decimal = injectDecimal();

  protected readonly low = computed(() =>
    this.state
      .contrast()
      ?.filter((check) => !check.ok)
      .map(({ id, mode, ratio, min }) =>
        this.t.contrastItem(
          this.t.colorNames[id],
          this.t.modes[mode].toLowerCase(),
          this.decimal(ratio),
          this.decimal(min),
        ),
      ),
  );
}
