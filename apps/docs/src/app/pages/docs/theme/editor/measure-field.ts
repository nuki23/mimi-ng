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
        [attr.aria-describedby]="id() + '-note ' + hintId()"
        (input)="type(field.value)"
        (blur)="leave()"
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
          (click)="note.set(''); changed.emit(null)"
        >
          <svg sampleIcon="reload"></svg>
        </button>
      }
    </div>
    <p role="status" class="text-xs font-medium empty:absolute" [id]="id() + '-note'">
      {{ note() }}
    </p>
  `,
  host: { class: 'relative flex min-w-0 flex-col gap-1' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MeasureField {
  readonly id = input.required<string>();
  readonly label = input.required<string>();
  /** El texto que explica las medidas, común a todas. */
  readonly hintId = input.required<string>();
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
  /** Por qué no quedó lo que se escribió. */
  protected readonly note = signal('');

  protected type(text: string): void {
    this.draft.set(text);
    this.note.set('');
    if (text.trim() === '') return this.changed.emit(null);
    // A medio escribir («1.», «3r», «-») no cambia nada.
    const typed = this.read(text);
    if (!typed) return;
    const { n, unit } = typed;
    const max = inUnit(this.max(), unit);
    if (n > max) this.note.set(this.t.overMax(`${this.decimal(max, 3)} ${unit}`));
    this.changed.emit(`${round(Math.min(n, max))}${unit}`);
  }

  /** El número y su unidad: la escrita (`3rem`) o, sin ella, la del botón. */
  private read(text: string): { n: number; unit: Unit } | null {
    const clean = text.trim().toLowerCase().replace(',', '.');
    const [, n, unit] = /^(\d+(?:\.\d+)?|\.\d+) ?(px|rem)?$/.exec(clean) ?? [];
    return n ? { n: Number(n), unit: (unit as Unit | undefined) ?? this.unit() } : null;
  }

  protected leave(): void {
    const text = this.draft()?.trim();
    if (text && !this.read(text)) this.note.set(this.t.notMeasure(text.slice(0, 20)));
    this.draft.set(null);
  }

  /** La misma medida en la otra unidad. */
  protected swap(): void {
    this.note.set('');
    const [value, unit] = [this.value(), this.other()];
    if (value === null) this.unit.set(unit);
    else this.changed.emit(`${inUnit(toPx(value), unit)}${unit}`);
  }
}
