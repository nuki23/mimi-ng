import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { TEXT_FOLLOWERS } from './contrast';
import { EditorState } from './editor-state';
import { injectDecimal, injectEditorText } from './editor-text';

/** El resumen del contraste del tema, en los dos modos. Solo avisa. */
@Component({
  selector: 'app-editor-contrast',
  template: `
    <h2 class="text-[0.8125rem] font-medium">{{ t.contrast }}</h2>
    @if (low(); as items) {
      <!-- Sin los números: al arrastrar un color cambian todo el tiempo, y se anunciarían. -->
      <p class="text-[0.8125rem]" role="status">
        {{ items.length ? t.contrastLow(items.length) : t.contrastOk }}
        @if (items.length === 1 || items.length === 2) {
          <span class="sr-only">{{ names() }}</span>
        }
      </p>
      @if (items.length) {
        <ul class="flex list-disc flex-col gap-0.5 pl-4 text-xs">
          @for (item of items; track item.name) {
            <li>{{ item.text }}</li>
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

  protected readonly low = computed(() => {
    const failing = this.state.contrast()?.filter((check) => !check.ok);
    return failing
      ?.filter(
        ({ id, mode }) =>
          !TEXT_FOLLOWERS.includes(id) ||
          !failing.some((other) => other.id === 'foreground' && other.mode === mode),
      )
      .map(({ id, mode, ratio, min }) => {
        const name = `${this.t.colorNames[id]} (${this.t.modes[mode].toLowerCase()})`;
        return { name, text: this.t.contrastItem(name, this.decimal(ratio), this.decimal(min)) };
      });
  });
  protected readonly names = computed(() =>
    this.low()
      ?.map(({ name }) => name)
      .join(', '),
  );
}
