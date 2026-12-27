import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  linkedSignal,
  output,
  signal,
} from '@angular/core';
import { MimiButton } from '@/components/ui/button';
import { MimiInput } from '@/components/ui/input';
import { toPx } from './editor-controls';
import { injectDecimal, injectEditorText } from './editor-text';
import { SampleIcon } from './samples/sample-ui';

type Unit = 'px' | 'rem';
const round = (n: number) => Math.round(n * 1000) / 1000;
const inUnit = (px: number, unit: Unit) => round(unit === 'rem' ? px / 16 : px);

/** Una medida en px o rem. Vacía vale la del tema, que se ve en gris. */
@Component({
  selector: 'app-measure-field',
  imports: [MimiButton, MimiInput, SampleIcon],
  template: `
    <label class="text-xs text-muted-foreground" [for]="id()">{{ label() }}</label>
    <div class="flex items-center gap-1.5">
      <input
        #field
        mimiInput
        size="sm"
        inputmode="decimal"
        autocomplete="off"
        class="min-w-0 flex-1 tabular-nums"
        [id]="id()"
        [value]="draft() ?? shown()"
        [attr.placeholder]="placeholder()"
        (input)="type(field.value)"
        (blur)="draft.set(null)"
      />
      <button
        mimiBtn
        type="button"
        variant="outline"
        size="sm"
        class="min-w-12 px-2 font-mono text-xs"
        [attr.aria-label]="t.unit(label(), unit(), other())"
        (click)="swap()"
      >
        {{ unit() }}
      </button>
      @if (resettable()) {
        <button
          mimiBtn
          type="button"
          variant="ghost"
          size="sm"
          class="size-8 px-0"
          [attr.aria-label]="t.resetValue(label())"
          [attr.aria-disabled]="value() === null || null"
          [class.opacity-40]="value() === null"
          (click)="changed.emit(null)"
        >
          <svg sampleIcon="reload"></svg>
        </button>
      }
    </div>
  `,
  host: { class: 'flex min-w-0 flex-col gap-1' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MeasureField {
  readonly id = input.required<string>();
  readonly label = input.required<string>();
  /** Lo escrito (`12px`, `0.75rem`), o `null` si vale la del tema. */
  readonly value = input.required<string | null>();
  /** La del tema, en px. */
  readonly themePx = input.required<number>();
  readonly max = input.required<number>();
  readonly resettable = input(false);
  readonly changed = output<string | null>();
  protected readonly t = injectEditorText();
  private readonly decimal = injectDecimal();

  protected readonly unit = linkedSignal<string | null, Unit>({
    source: this.value,
    computation: (value, previous) =>
      value === null ? (previous?.value ?? 'px') : value.endsWith('rem') ? 'rem' : 'px',
  });
  protected readonly other = computed<Unit>(() => (this.unit() === 'px' ? 'rem' : 'px'));
  protected readonly shown = computed(() => {
    const value = this.value();
    return value === null ? '' : this.decimal(inUnit(toPx(value), this.unit()), 3);
  });
  protected readonly placeholder = computed(() =>
    this.decimal(inUnit(this.themePx(), this.unit()), 3),
  );

  /** Lo que se está escribiendo: hasta salir del campo no se corrige. */
  protected readonly draft = signal<string | null>(null);

  protected type(text: string): void {
    this.draft.set(text);
    const clean = text.trim().replace(',', '.');
    if (clean === '') return this.changed.emit(null);
    // A medio escribir («1.», «-») no cambia nada.
    if (!/^\d+(\.\d+)?$|^\.\d+$/.test(clean)) return;
    const n = Math.min(Number(clean), inUnit(this.max(), this.unit()));
    this.changed.emit(`${round(n)}${this.unit()}`);
  }

  /** La misma medida en la otra unidad. */
  protected swap(): void {
    const [value, unit] = [this.value(), this.other()];
    if (value === null) this.unit.set(unit);
    else this.changed.emit(`${inUnit(toPx(value), unit)}${unit}`);
  }
}
