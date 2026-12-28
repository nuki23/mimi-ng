import { Component, ErrorHandler, type Type, signal } from '@angular/core';
import { type ComponentFixture, TestBed } from '@angular/core/testing';
import {
  FormArray,
  FormControl,
  FormsModule,
  NG_VALIDATORS,
  NgForm,
  ReactiveFormsModule,
  type ValidationErrors,
} from '@angular/forms';
import { FormField, disabled, form, readonly, required, validate } from '@angular/forms/signals';
import { By } from '@angular/platform-browser';
import { MimiCheckbox } from '@/components/ui/checkbox';
import { MimiColorInput, MimiColorPicker } from '@/components/ui/color-picker';
import { MimiCombobox } from '@/components/ui/combobox';
import { MimiDatePicker } from '@/components/ui/date-picker';
import { MimiDateRangePicker } from '@/components/ui/date-range';
import { MimiFileUpload } from '@/components/ui/file-upload';
import { MimiFormFieldImports } from '@/components/ui/form-field';
import { MimiInput } from '@/components/ui/input';
import { MimiInputMask } from '@/components/ui/input-mask';
import { MimiInputOtp } from '@/components/ui/input-otp';
import { MimiNumberInput } from '@/components/ui/number-input';
import { MimiPassword } from '@/components/ui/password';
import { MimiRadioGroup, MimiRadioGroupImports } from '@/components/ui/radio-group';
import { MimiRating } from '@/components/ui/rating';
import { MimiSelect } from '@/components/ui/select';
import { MimiSlider } from '@/components/ui/slider';
import { MimiSwitch } from '@/components/ui/switch';
import { MimiTagsInput } from '@/components/ui/tags-input';
import { MimiTextarea } from '@/components/ui/textarea';
import { MimiTimePicker } from '@/components/ui/time-picker';
import { MimiToggleGroup, MimiToggleGroupImports } from '@/components/ui/toggle-group';
import { MimiTree } from '@/components/ui/tree';

/**
 * El contrato de los controles (0.13.0, protección 1). Todo control de Mimi que va en un
 * formulario cumple lo mismo con Signal Forms, Reactive Forms y `ngModel`; cada punto es una de
 * las comprobaciones de `CHECKS`, abajo.
 *
 * La lista de controles sale del código: el que implementa `FormValueControl` o
 * `FormCheckboxControl`, o llama a `injectFieldState()`, tiene que estar en `CONTROLS`. Lo que un
 * control no puede cumplir por lo que es va en `except`, con su motivo. `KNOWN` son fallos sin
 * arreglar: van con `it.fails`, así que arreglar uno obliga a quitarlo de la lista.
 */

// ── Los controles ───────────────────────────────────────────────────────────────────────

type System = 'signal' | 'reactive' | 'ngModel';
type CheckName =
  | 'valor'
  | 'tocado'
  | 'deshabilitado'
  | 'solo lectura'
  | 'reset'
  | 'otro control'
  | 'fila quitada'
  | 'error'
  | 'focus'
  | 'obligatorio'
  | 'estado vacío';

interface ControlCase {
  /** El nombre de la clase, como en el código. */
  name: string;
  /** Una segunda forma del mismo control (`multiple`, `range`). */
  variant?: string;
  /** La clase del control; sin ella, es un campo nativo. */
  type?: Type<unknown>;
  imports: unknown[];
  template: (binding: string) => string;
  /** Dos valores distintos. */
  a: unknown;
  b: unknown;
  /** Cómo se ve sin valor. */
  empty: unknown;
  except?: Partial<Record<CheckName, string>>;
}

const OPTIONS = `[options]="[{ label: 'Uno', value: '1' }, { label: 'Dos', value: '2' }, { label: 'Tres', value: '3' }]"`;
const NODES = `[nodes]="[{ id: 'a', label: 'A' }, { id: 'b', label: 'B' }]"`;
const TOGGLES = `<button mimiToggleGroupItem="s">S</button><button mimiToggleGroupItem="m">M</button>`;
const FILE_A = new File(['a'], 'a.txt', { type: 'text/plain' });
const FILE_B = new File(['bb'], 'b.txt', { type: 'text/plain' });
const NO_REQUIRED_SLIDER = 'role="slider" no admite aria-required, y siempre tiene un valor';

/** Un control propio con una sola etiqueta. */
const own = (
  type: Type<unknown>,
  name: string,
  tag: string,
  values: Pick<ControlCase, 'a' | 'b' | 'empty'>,
  extra: Partial<ControlCase> & { attrs?: string; content?: string } = {},
): ControlCase => {
  const { attrs = '', content = '', ...rest } = extra;
  return {
    type,
    name,
    imports: [type],
    template: (binding) => `<${tag} aria-label="x" ${attrs} ${binding}>${content}</${tag}>`,
    ...values,
    ...rest,
  };
};

const CONTROLS: ControlCase[] = [
  {
    name: 'MimiInput',
    imports: [MimiInput],
    template: (binding) => `<input mimiInput aria-label="x" ${binding} />`,
    a: 'hola',
    b: 'chau',
    empty: '',
  },
  {
    name: 'MimiTextarea',
    imports: [MimiTextarea],
    template: (binding) => `<textarea mimiTextarea aria-label="x" ${binding}></textarea>`,
    a: 'hola',
    b: 'chau',
    empty: '',
  },
  {
    // No implementa nada (envuelve un Input), pero se usa como un control más.
    name: 'MimiPassword',
    imports: [MimiPassword, MimiInput],
    template: (binding) =>
      `<mimi-password meter><input mimiInput type="password" aria-label="x" ${binding} /></mimi-password>`,
    a: 'hola',
    b: 'Chau-2026',
    empty: '',
  },
  own(MimiCheckbox, 'MimiCheckbox', 'mimi-checkbox', { a: true, b: false, empty: false }),
  own(MimiSwitch, 'MimiSwitch', 'mimi-switch', { a: true, b: false, empty: false }),
  own(
    MimiRadioGroup,
    'MimiRadioGroup',
    'mimi-radio-group',
    { a: 'a', b: 'b', empty: null },
    {
      imports: [MimiRadioGroupImports],
      content:
        '<mimi-radio-group-item value="a">A</mimi-radio-group-item><mimi-radio-group-item value="b">B</mimi-radio-group-item>',
    },
  ),
  own(MimiSelect, 'MimiSelect', 'mimi-select', { a: '1', b: '2', empty: null }, { attrs: OPTIONS }),
  own(
    MimiSelect,
    'MimiSelect',
    'mimi-select',
    { a: '1', b: '2', empty: null },
    { attrs: `search clearable ${OPTIONS}`, variant: 'con buscador' },
  ),
  own(
    MimiCombobox,
    'MimiCombobox',
    'mimi-combobox',
    { a: '1', b: '2', empty: null },
    { attrs: `clearable ${OPTIONS}` },
  ),
  own(
    MimiCombobox,
    'MimiCombobox',
    'mimi-combobox',
    { a: ['1'], b: ['1', '2'], empty: [] },
    { attrs: `multiple ${OPTIONS}`, variant: 'multiple' },
  ),
  own(
    MimiNumberInput,
    'MimiNumberInput',
    'mimi-number-input',
    { a: 5, b: 7, empty: null },
    {
      // Con `[formField]`, los límites salen del esquema (NG8022).
      template: (binding) =>
        binding.includes('formField')
          ? `<mimi-number-input aria-label="x" ${binding} />`
          : `<mimi-number-input aria-label="x" [min]="0" [max]="100" ${binding} />`,
    },
  ),
  own(
    MimiSlider,
    'MimiSlider',
    'mimi-slider',
    { a: 30, b: 60, empty: null },
    { except: { obligatorio: NO_REQUIRED_SLIDER } },
  ),
  own(
    MimiSlider,
    'MimiSlider',
    'mimi-slider',
    { a: [10, 20], b: [30, 40], empty: null },
    { attrs: 'range', variant: 'range', except: { obligatorio: NO_REQUIRED_SLIDER } },
  ),
  own(MimiRating, 'MimiRating', 'mimi-rating', { a: 3, b: 5, empty: null }),
  own(
    MimiInputMask,
    'MimiInputMask',
    'mimi-input-mask',
    { a: '01022026', b: '31122025', empty: '' },
    { attrs: 'mask="00/00/0000"' },
  ),
  own(MimiInputOtp, 'MimiInputOtp', 'mimi-input-otp', { a: '123456', b: '654321', empty: '' }),
  own(MimiTagsInput, 'MimiTagsInput', 'mimi-tags-input', {
    a: ['uno', 'dos'],
    b: ['tres'],
    empty: [],
  }),
  own(
    MimiDatePicker,
    'MimiDatePicker',
    'mimi-date-picker',
    { a: '2026-09-30', b: '2026-10-15', empty: null },
    { attrs: 'locale="es"' },
  ),
  own(
    MimiDateRangePicker,
    'MimiDateRangePicker',
    'mimi-date-range-picker',
    {
      a: { start: '2026-09-01', end: '2026-09-10' },
      b: { start: '2026-10-05', end: '2026-10-20' },
      empty: null,
    },
    {
      attrs: `locale="es" [presets]="[{ label: 'P', range: { start: '2026-01-01', end: '2026-01-02' } }]"`,
    },
  ),
  own(
    MimiTimePicker,
    'MimiTimePicker',
    'mimi-time-picker',
    { a: '09:30', b: '18:45', empty: null },
    { attrs: 'locale="es"' },
  ),
  own(
    MimiColorPicker,
    'MimiColorPicker',
    'mimi-color-picker',
    { a: '#ff0000', b: '#00ff00', empty: '' },
    {
      attrs: `[swatches]="['#0000ff']" [showRecent]="false"`,
      except: { obligatorio: 'es un panel de sliders: ninguno admite aria-required' },
    },
  ),
  own(
    MimiColorInput,
    'MimiColorInput',
    'mimi-color-input',
    { a: '#ff0000', b: '#00ff00', empty: '' },
    { attrs: `[swatches]="['#0000ff']"` },
  ),
  own(
    MimiFileUpload,
    'MimiFileUpload',
    'mimi-file-upload',
    { a: [FILE_A], b: [FILE_A, FILE_B], empty: [] },
    { attrs: 'multiple' },
  ),
  own(
    MimiToggleGroup,
    'MimiToggleGroup',
    'mimi-toggle-group',
    { a: 's', b: 'm', empty: null },
    { imports: [MimiToggleGroupImports], content: TOGGLES },
  ),
  own(
    MimiToggleGroup,
    'MimiToggleGroup',
    'mimi-toggle-group',
    { a: ['s'], b: ['s', 'm'], empty: [] },
    {
      imports: [MimiToggleGroupImports],
      attrs: 'multiple',
      content: TOGGLES,
      variant: 'multiple',
      except: { obligatorio: 'role="group" no admite aria-required' },
    },
  ),
  own(MimiTree, 'MimiTree', 'mimi-tree', { a: 'a', b: 'b', empty: null }, { attrs: NODES }),
  own(
    MimiTree,
    'MimiTree',
    'mimi-tree',
    { a: ['a'], b: ['a', 'b'], empty: [] },
    { attrs: `multiple ${NODES}`, variant: 'multiple' },
  ),
];

/** Fallos conocidos: `control · comprobación · sistemas`. La vacía la tarea 4 de la 0.13.0. */
const KNOWN: readonly string[] = [
  'MimiCheckbox · estado vacío · signal reactive ngModel',
  'MimiCheckbox · otro control · reactive',
  'MimiCheckbox · reset · reactive ngModel',
  'MimiColorInput · deshabilitado · signal reactive ngModel',
  'MimiColorInput · error · signal reactive ngModel',
  'MimiColorInput · otro control · reactive',
  'MimiColorInput · tocado · signal reactive ngModel',
  'MimiColorPicker · error · signal reactive ngModel',
  'MimiColorPicker · estado vacío · signal reactive ngModel',
  'MimiColorPicker · fila quitada · reactive',
  'MimiColorPicker · otro control · signal reactive',
  'MimiColorPicker · reset · signal reactive ngModel',
  'MimiColorPicker · tocado · signal reactive ngModel',
  'MimiCombobox (multiple) · otro control · reactive',
  'MimiCombobox · otro control · reactive',
  'MimiDatePicker · deshabilitado · signal reactive ngModel',
  'MimiDatePicker · error · signal reactive ngModel',
  'MimiDatePicker · otro control · reactive',
  'MimiDatePicker · solo lectura · signal reactive ngModel',
  'MimiDatePicker · tocado · signal reactive ngModel',
  'MimiDateRangePicker · deshabilitado · signal reactive ngModel',
  'MimiDateRangePicker · error · signal reactive ngModel',
  'MimiDateRangePicker · otro control · reactive',
  'MimiDateRangePicker · solo lectura · signal reactive ngModel',
  'MimiDateRangePicker · tocado · signal reactive ngModel',
  'MimiFileUpload · error · signal reactive ngModel',
  'MimiFileUpload · otro control · reactive',
  'MimiFileUpload · tocado · signal reactive ngModel',
  'MimiInput · fila quitada · reactive',
  'MimiInput · otro control · reactive',
  'MimiInputMask · focus · signal',
  'MimiInputMask · otro control · reactive',
  'MimiInputOtp · focus · signal',
  'MimiInputOtp · otro control · reactive',
  'MimiNumberInput · focus · signal',
  'MimiNumberInput · otro control · reactive',
  'MimiNumberInput · reset · signal reactive ngModel',
  'MimiNumberInput · solo lectura · reactive ngModel',
  'MimiPassword · estado vacío · signal reactive',
  'MimiPassword · fila quitada · signal reactive',
  'MimiPassword · otro control · signal reactive',
  'MimiPassword · reset · signal reactive ngModel',
  'MimiPassword · valor · signal reactive',
  'MimiRadioGroup · otro control · reactive',
  'MimiRating · otro control · reactive',
  'MimiSelect (con buscador) · otro control · reactive',
  'MimiSelect (con buscador) · solo lectura · signal reactive ngModel',
  'MimiSelect · otro control · reactive',
  'MimiSelect · solo lectura · signal reactive ngModel',
  'MimiSlider (range) · focus · signal',
  'MimiSlider (range) · otro control · reactive',
  'MimiSlider · focus · signal',
  'MimiSlider · otro control · reactive',
  'MimiSwitch · estado vacío · signal reactive ngModel',
  'MimiSwitch · otro control · reactive',
  'MimiSwitch · reset · reactive ngModel',
  'MimiTagsInput · focus · signal',
  'MimiTagsInput · otro control · reactive',
  'MimiTagsInput · reset · signal reactive ngModel',
  'MimiTagsInput · solo lectura · signal reactive ngModel',
  'MimiTextarea · fila quitada · reactive',
  'MimiTextarea · otro control · reactive',
  'MimiTimePicker · error · signal reactive ngModel',
  'MimiTimePicker · otro control · reactive',
  'MimiTimePicker · tocado · signal reactive ngModel',
  'MimiToggleGroup (multiple) · error · signal reactive ngModel',
  'MimiToggleGroup (multiple) · focus · signal',
  'MimiToggleGroup (multiple) · otro control · signal reactive',
  'MimiToggleGroup · error · signal reactive ngModel',
  'MimiToggleGroup · focus · signal',
  'MimiToggleGroup · otro control · signal reactive',
  'MimiTree (multiple) · deshabilitado · signal reactive ngModel',
  'MimiTree (multiple) · error · signal reactive ngModel',
  'MimiTree (multiple) · estado vacío · reactive ngModel',
  'MimiTree (multiple) · fila quitada · reactive',
  'MimiTree (multiple) · focus · signal',
  'MimiTree (multiple) · obligatorio · signal reactive ngModel',
  'MimiTree (multiple) · otro control · signal reactive',
  'MimiTree (multiple) · reset · reactive ngModel',
  'MimiTree (multiple) · solo lectura · signal reactive ngModel',
  'MimiTree (multiple) · tocado · reactive ngModel',
  'MimiTree (multiple) · valor · reactive ngModel',
  'MimiTree · deshabilitado · signal reactive ngModel',
  'MimiTree · error · signal reactive ngModel',
  'MimiTree · estado vacío · reactive ngModel',
  'MimiTree · fila quitada · reactive',
  'MimiTree · focus · signal',
  'MimiTree · obligatorio · signal reactive ngModel',
  'MimiTree · otro control · signal reactive',
  'MimiTree · reset · reactive ngModel',
  'MimiTree · solo lectura · signal reactive ngModel',
  'MimiTree · tocado · reactive ngModel',
  'MimiTree · valor · reactive ngModel',
];

const labelOf = (c: ControlCase) => (c.variant ? `${c.name} (${c.variant})` : c.name);
/** `control · comprobación · sistema`, de cada fallo conocido. */
const KNOWN_CASES = new Set(
  KNOWN.flatMap((line) => {
    const [label, check, systems] = line.split(' · ');
    return systems.split(' ').map((system) => `${label} · ${check} · ${system}`);
  }),
);

// ── Los tres sistemas ───────────────────────────────────────────────────────────────────

/** Lo que se le puede hacer al formulario, igual en los tres sistemas. */
interface FormDriver {
  get(): unknown;
  set(value: unknown): void;
  touched(): boolean;
  dirty(): boolean;
  disable(on: boolean): void;
  readonly(on: boolean): void;
  require(on: boolean): void;
  /** El campo pasa a ser inválido (error `required`) o deja de serlo. */
  fail(on: boolean): void;
  reset(): void;
  /** Enlaza el control a otro campo, inválido y tocado, con el valor `b`. */
  swap?(): void;
  /** Dos filas con `track $index`; la segunda es inválida y tocada. Quita la primera. */
  dropFirst?(): void;
  focus?(): void;
}

interface Rig {
  system: System;
  root: HTMLElement;
  sut: HTMLElement;
  form: FormDriver;
  /** Cambia el valor como lo hace el control al usarlo. */
  use(value: unknown): Promise<void>;
  settle(): Promise<void>;
  /** La foto del control y la de otro igual, sin formulario, con ese valor. */
  photos(value: unknown): Promise<[string, string]>;
  leave(): Promise<void>;
  /** Pasa a dos filas: `a` y `b`. */
  rows(): void;
  errors: string[];
}

const wrap = (control: string) => `
  <button id="out" type="button">fuera</button>
  ${control}`;
const field = (control: string) =>
  `<mimi-form-field label="Campo"><div class="sut">${control}</div></mimi-form-field>`;

class SignalHost {
  model = signal<{ v: unknown; w: unknown; list: unknown[] }>({ v: null, w: null, list: [] });
  off = signal(false);
  ro = signal(false);
  need = signal(false);
  bad = signal(false);
  other = signal(false);
  rows = signal(false);
  ref = signal<unknown>(null);
  // El esquema de un modelo sin tipo: los caminos son `any`.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  f: any = form(this.model, (p: any) => {
    required(p.v, { when: () => this.need() });
    disabled(p.v, () => this.off());
    readonly(p.v, () => this.ro());
    validate(p.v, () => (this.bad() ? { kind: 'required' } : undefined));
    validate(p.w, () => ({ kind: 'required' }));
  });
}

function fakeControl(value: unknown) {
  const state = { bad: false };
  const control = new FormControl<unknown>(value, (): ValidationErrors | null =>
    state.bad ? { required: true } : null,
  );
  return {
    control,
    fail(on: boolean) {
      state.bad = on;
      control.updateValueAndValidity();
    },
  };
}

class ReactiveHost {
  first = fakeControl(null);
  second = fakeControl(null);
  current = signal(this.first);
  array = new FormArray<FormControl<unknown>>([]);
  list = signal<FormControl<unknown>[]>([]);
  rows = signal(false);
  ro = signal(false);
  need = signal(false);
  ref = signal<unknown>(null);
}

class ModelHost {
  value = signal<unknown>(null);
  off = signal(false);
  ro = signal(false);
  need = signal(false);
  bad = false;
  rows = signal(false);
  ref = signal<unknown>(null);
}

const FORMS = [FormsModule, ReactiveFormsModule, FormField, MimiFormFieldImports];
const refTemplate = (c: ControlCase) => {
  const model = c.name === 'MimiCheckbox' || c.name === 'MimiSwitch' ? 'checked' : 'value';
  return `<div class="ref">${c.template(`[${model}]="$any(ref())"`)}</div>`;
};

function hostOf(c: ControlCase, system: System): Type<unknown> {
  const templates: Record<System, string> = {
    signal: `
      @if (rows()) {
        @for (item of f.list; track $index) { ${field(c.template('[formField]="item"'))} }
      } @else {
        ${field(c.template('[formField]="other() ? f.w : f.v"'))}
      }`,
    reactive: `
      @if (rows()) {
        @for (item of list(); track $index) { ${field(c.template('[formControl]="item"'))} }
      } @else {
        ${field(c.template('[formControl]="current().control" [readonly]="ro()" [required]="need()"'))}
      }`,
    ngModel: `<form>${field(
      c.template(
        'name="campo" [(ngModel)]="value" [disabled]="off()" [readonly]="ro()" [required]="need()"',
      ),
    )}</form>`,
  };
  const Host = { signal: SignalHost, reactive: ReactiveHost, ngModel: ModelHost }[system];
  // Una clase por caso: `Component()` guarda la plantilla en la clase.
  const Fresh = class extends (Host as Type<object>) {};
  return Component({
    selector: 'mimi-test-host',
    imports: [...c.imports, ...FORMS] as Type<unknown>[],
    template: wrap(templates[system]) + refTemplate(c),
  })(Fresh) as Type<unknown>;
}

function driverOf(c: ControlCase, system: System, fixture: ComponentFixture<unknown>): FormDriver {
  if (system === 'signal') {
    const h = fixture.componentInstance as SignalHost;
    const state = () => (h.other() ? h.f.w() : h.f.v());
    h.model.set({ v: c.a, w: c.b, list: [c.a, c.b] });
    return {
      get: () => h.model().v,
      set: (v) => h.model.update((m) => ({ ...m, v })),
      touched: () => state().touched(),
      dirty: () => state().dirty(),
      disable: (on) => h.off.set(on),
      readonly: (on) => h.ro.set(on),
      require: (on) => h.need.set(on),
      fail: (on) => h.bad.set(on),
      reset: () => h.f.v().reset(c.empty),
      swap: () => {
        h.f.w().markAsTouched();
        h.other.set(true);
      },
      dropFirst: () => h.model.update((m) => ({ ...m, list: m.list.slice(1) })),
      focus: () => h.f.v().focusBoundControl(),
    };
  }
  if (system === 'reactive') {
    const h = fixture.componentInstance as ReactiveHost;
    h.first.control.reset(c.a);
    h.second.control.reset(c.b);
    const rows = [fakeControl(c.a), fakeControl(c.b)];
    return {
      get: () => h.first.control.value,
      set: (v) => h.first.control.setValue(v),
      touched: () => h.first.control.touched,
      dirty: () => h.first.control.dirty,
      disable: (on) => (on ? h.first.control.disable() : h.first.control.enable()),
      readonly: (on) => h.ro.set(on),
      require: (on) => h.need.set(on),
      fail: (on) => h.first.fail(on),
      reset: () => h.first.control.reset(),
      swap: () => {
        h.second.fail(true);
        h.second.control.markAsTouched();
        h.current.set(h.second);
      },
      dropFirst: () => {
        if (!h.array.length) {
          for (const row of rows) h.array.push(row.control);
          rows[1].fail(true);
          rows[1].control.markAsTouched();
        } else h.array.removeAt(0);
        h.list.set([...h.array.controls]);
      },
    };
  }
  const h = fixture.componentInstance as ModelHost;
  h.value.set(c.a);
  const ngForm = () => fixture.debugElement.query(By.directive(NgForm)).injector.get(NgForm);
  const control = () => ngForm().form.get('campo')!;
  const fails = (): ValidationErrors | null => (h.bad ? { required: true } : null);
  return {
    get: () => h.value(),
    set: (v) => h.value.set(v),
    touched: () => control().touched,
    dirty: () => control().dirty,
    disable: (on) => h.off.set(on),
    readonly: (on) => h.ro.set(on),
    require: (on) => h.need.set(on),
    fail: (on) => {
      h.bad = on;
      if (!control().hasValidator(fails)) control().addValidators(fails);
      control().updateValueAndValidity();
    },
    reset: () => ngForm().resetForm(),
  };
}

// ── Lo que se mira ──────────────────────────────────────────────────────────────────────

const STATES = ['aria-checked', 'aria-pressed', 'aria-selected', 'aria-valuenow', 'aria-valuetext'];

/** Lo que se ve de un control: el texto, lo escrito en sus campos y sus estados. */
function photo(el: Element): string {
  const copy = el.cloneNode(true) as Element;
  copy.querySelectorAll('[role="status"], [aria-live], [hidden]').forEach((n) => n.remove());
  const inputs = Array.from(
    el.querySelectorAll<HTMLInputElement>('input:not([type=file]), textarea'),
  );
  return [
    (copy.textContent ?? '').replace(/\s+/g, ' ').trim(),
    ...inputs.map((input) => `«${input.value}»`),
    ...STATES.flatMap((name) =>
      Array.from(el.querySelectorAll(`[${name}]`)).map((n) => `${name}=${n.getAttribute(name)}`),
    ),
    ...Array.from(el.querySelectorAll('[data-level]')).map((n) => n.getAttribute('data-level')),
  ].join(' | ');
}

/** Lo que se alcanza con Tab. */
const tabbable = (el: ParentNode) =>
  Array.from(
    el.querySelectorAll<HTMLElement>(
      'input:not([type=file]), textarea, button, [tabindex]:not([tabindex="-1"])',
    ),
  ).filter(
    (n) => !(n as HTMLInputElement).disabled && n.getAttribute('tabindex') !== '-1' && !n.hidden,
  );

const overlay = () => document.querySelector('.cdk-overlay-container');
const KEYS = [
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'Home',
  'End',
  'PageUp',
  'PageDown',
  'Enter',
  ' ',
  'Backspace',
  'Delete',
];

/** Todas las teclas y un clic en todo lo que se puede pulsar, en el control y en su panel. */
function useEverything(rig: Rig): void {
  for (const scope of [rig.sut, overlay()]) {
    if (!scope) continue;
    const parts = Array.from(
      scope.querySelectorAll<HTMLElement>(
        'input:not([type=file]), textarea, button, [tabindex], [role="option"], [role="radio"], [data-date]',
      ),
    );
    for (const part of parts) {
      if (!part.isConnected || (part as HTMLButtonElement).disabled) continue;
      part.focus();
      for (const key of KEYS) {
        part.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
      }
      part.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }));
      part.click();
    }
  }
}

/** Abre el panel, si tiene, y deja algo escrito sin confirmar en su campo de texto. */
async function startUsing(rig: Rig, c: ControlCase): Promise<void> {
  if (!c.type) return;
  rig.sut.querySelector<HTMLElement>('[aria-haspopup], button[role="combobox"]')?.click();
  await rig.settle();
  const text = rig.sut.querySelector<HTMLInputElement>('input[type="text"]:not([data-slot])');
  if (!text) return;
  text.focus();
  text.value = '9';
  text.dispatchEvent(new Event('input', { bubbles: true }));
  await rig.settle();
}

const shows = (sut: Element) => !!sut.querySelector('[aria-invalid="true"]');
const message = (rig: Rig) =>
  rig.root.querySelector('mimi-form-error')?.textContent?.replace(/\s+/g, ' ').trim();

// ── Las comprobaciones ──────────────────────────────────────────────────────────────────

const ALL: readonly System[] = ['signal', 'reactive', 'ngModel'];
const FORM_ONLY: readonly System[] = ['signal', 'reactive'];

interface Check {
  name: CheckName;
  /** Lo que se promete. */
  title: string;
  systems: readonly System[];
  run(rig: Rig, c: ControlCase): Promise<void>;
}

const CHECKS: Check[] = [
  {
    name: 'valor',
    title: 'se pinta el del formulario, y usar el control lo cambia y lo ensucia',
    systems: ALL,
    async run(rig, c) {
      let [sut, ref] = await rig.photos(c.a);
      expect(sut, 'el inicial').toBe(ref);
      expect(rig.form.dirty(), 'limpio al empezar').toBe(false);
      rig.form.set(c.b);
      [sut, ref] = await rig.photos(c.b);
      expect(sut, 'el que llega después').toBe(ref);
      await rig.use(c.a);
      expect(rig.form.get(), 'al usar el control').toEqual(c.a);
      expect(rig.form.dirty(), 'sucio al usarlo').toBe(true);
    },
  },
  {
    name: 'tocado',
    title: 'pasar con Tab, sin abrir ni cambiar nada, lo marca tocado y no cambia el valor',
    systems: ALL,
    async run(rig, c) {
      expect(rig.form.touched(), 'al empezar').toBe(false);
      await rig.leave();
      expect(rig.form.touched(), 'al salir').toBe(true);
      expect(rig.form.get()).toEqual(c.a);
    },
  },
  {
    name: 'deshabilitado',
    title: 'no se alcanza ni se cambia, aunque se deshabilite a medio usar; y vuelve',
    systems: ALL,
    async run(rig, c) {
      await startUsing(rig, c);
      rig.form.disable(true);
      await rig.settle();
      const before = rig.form.get();
      expect(tabbable(rig.sut), 'nada con Tab').toEqual([]);
      useEverything(rig);
      await rig.settle();
      expect(rig.form.get(), 'el valor').toEqual(before);
      rig.form.disable(false);
      await rig.settle();
      expect(tabbable(rig.sut).length, 'habilitado otra vez').toBeGreaterThan(0);
    },
  },
  {
    name: 'solo lectura',
    title: 'no cambia con ninguna tecla ni ningún clic, aunque se ponga a medio usar',
    systems: ALL,
    async run(rig, c) {
      await startUsing(rig, c);
      rig.form.readonly(true);
      await rig.settle();
      const before = rig.form.get();
      useEverything(rig);
      await rig.leave();
      expect(rig.form.get(), 'el valor').toEqual(before);
      const marked = rig.sut.querySelector('[data-readonly], [aria-readonly="true"], [readonly]');
      expect(marked, 'se nota que es de solo lectura').not.toBeNull();
    },
  },
  {
    name: 'reset',
    title: 'queda vacío, limpio y sin tocar, también si se estaba escribiendo, y no vuelve atrás',
    systems: ALL,
    async run(rig, c) {
      await rig.use(c.b);
      await rig.leave();
      await startUsing(rig, c);
      rig.form.reset();
      await rig.settle();
      expect(rig.form.touched(), 'sin tocar').toBe(false);
      expect(rig.form.dirty(), 'limpio').toBe(false);
      overlay()?.replaceChildren();
      await rig.leave();
      const [sut, ref] = await rig.photos(c.empty);
      expect(sut, 'lo que se ve').toBe(ref);
      expect([null, c.empty], 'el valor').toContainEqual(rig.form.get());
      expect(rig.form.dirty(), 'limpio al salir').toBe(false);
    },
  },
  {
    name: 'otro control',
    title: 'al enlazarlo a otro campo, pinta su valor y su error, y suelta el anterior',
    systems: FORM_ONLY,
    async run(rig, c) {
      rig.form.swap!();
      const [sut, ref] = await rig.photos(c.b);
      expect(sut, 'el valor').toBe(ref);
      expect(shows(rig.sut), 'el error').toBe(true);
      expect(message(rig)).toBe('This field is required.');
      // El anterior ya no cuenta.
      rig.form.fail(false);
      rig.form.set(c.a);
      await rig.settle();
      expect(shows(rig.sut), 'sigue el error del nuevo').toBe(true);
      expect(photo(rig.sut), 'sigue el valor del nuevo').toBe(ref);
    },
  },
  {
    name: 'fila quitada',
    title: 'con `track $index`, al quitar la primera fila queda la segunda con su valor y su error',
    systems: FORM_ONLY,
    async run(rig, c) {
      rig.rows();
      await rig.settle();
      const rows = () => Array.from(rig.root.querySelectorAll<HTMLElement>('.sut'));
      expect(rows().length).toBe(2);
      rig.form.dropFirst!();
      await rig.settle();
      expect(rows().length).toBe(1);
      const [, ref] = await rig.photos(c.b);
      expect(photo(rows()[0]), 'el valor').toBe(ref);
      // En Signal Forms el estado va con cada campo y las filas no tienen error: basta el valor.
      if (rig.system === 'signal') return;
      expect(shows(rows()[0]), 'el error').toBe(true);
    },
  },
  {
    name: 'error',
    title: 'se ve solo después de tocarlo: aria-invalid, el mensaje y su aria-describedby',
    systems: ALL,
    async run(rig) {
      rig.form.fail(true);
      await rig.settle();
      expect(shows(rig.sut), 'sin tocar').toBe(false);
      await rig.leave();
      expect(shows(rig.sut), 'tocado').toBe(true);
      expect(message(rig)).toBe('This field is required.');
      const id = rig.root.querySelector('mimi-form-error')!.id;
      expect(id).toBeTruthy();
      expect(
        rig.sut.querySelector(`[aria-invalid="true"][aria-describedby~="${id}"]`),
        'el mensaje describe al control',
      ).not.toBeNull();
      rig.form.fail(false);
      await rig.settle();
      expect(shows(rig.sut), 'corregido').toBe(false);
    },
  },
  {
    name: 'focus',
    title: 'el formulario puede llevarle el foco (`focusBoundControl`)',
    systems: ['signal'],
    async run(rig) {
      rig.form.focus!();
      await rig.settle();
      expect(rig.sut.contains(document.activeElement), 'el foco está dentro').toBe(true);
    },
  },
  {
    name: 'obligatorio',
    title: 'lo dice (aria-required, o el texto en un botón) y deja de decirlo',
    systems: ALL,
    async run(rig) {
      const says = () =>
        !!rig.sut.querySelector('[aria-required="true"], input[required], textarea[required]') ||
        !!rig.sut.querySelector('[data-slot="required-text"]')?.textContent?.trim();
      expect(says(), 'al empezar').toBe(false);
      rig.form.require(true);
      await rig.settle();
      expect(says(), 'obligatorio').toBe(true);
      rig.form.require(false);
      await rig.settle();
      expect(says(), 'ya no').toBe(false);
    },
  },
  {
    name: 'estado vacío',
    title: 'con null o undefined, los roles conservan su estado (aria-checked, aria-valuenow)',
    systems: ALL,
    async run(rig, c) {
      // En Signal Forms, un modelo con `undefined` no tiene ese campo: lo rechaza Angular.
      for (const value of rig.system === 'signal' ? [null] : [null, undefined]) {
        rig.form.set(value);
        const [sut, ref] = await rig.photos(c.empty);
        expect(sut, `con ${value}`).toBe(ref);
        const roles = '[role="checkbox"], [role="switch"], [role="radio"]';
        for (const el of Array.from(rig.sut.querySelectorAll(roles)))
          expect(el.getAttribute('aria-checked'), `aria-checked con ${value}`).toMatch(
            /^(true|false|mixed)$/,
          );
        for (const el of Array.from(rig.sut.querySelectorAll('[role="slider"]')))
          expect(el.getAttribute('aria-valuenow'), `aria-valuenow con ${value}`).toMatch(/^-?\d/);
      }
    },
  },
];

// ── El montaje ──────────────────────────────────────────────────────────────────────────

async function mount(c: ControlCase, system: System): Promise<Rig> {
  const errors: string[] = [];
  const handleError = (error: unknown) =>
    errors.push(error instanceof Error ? error.message : String(error));
  TestBed.configureTestingModule({
    rethrowApplicationErrors: false,
    providers: [
      { provide: ErrorHandler, useValue: { handleError } },
      { provide: NG_VALIDATORS, useValue: () => null, multi: true },
    ],
  });
  const fixture = TestBed.createComponent(hostOf(c, system));
  const root = fixture.nativeElement as HTMLElement;
  document.body.appendChild(root);
  const driver = driverOf(c, system, fixture);
  const host = fixture.componentInstance as { ref: { set(v: unknown): void } };
  const settle = async () => {
    for (let i = 0; i < 2; i++) {
      await new Promise((resolve) => setTimeout(resolve));
      await fixture.whenStable();
    }
  };
  await settle();
  const rig: Rig = {
    system,
    root,
    get sut() {
      return root.querySelector<HTMLElement>('.sut')!;
    },
    form: driver,
    errors,
    settle,
    async use(value) {
      if (c.type) {
        const instance = fixture.debugElement
          .query(By.css('.sut'))
          .query(By.directive(c.type)).componentInstance;
        (instance.checked ?? instance.value).set(value);
      } else {
        const el = rig.sut.querySelector<HTMLInputElement>('input, textarea')!;
        el.value = value as string;
        el.dispatchEvent(new Event('input', { bubbles: true }));
      }
      await settle();
    },
    async photos(value) {
      host.ref.set(value);
      await settle();
      return [photo(rig.sut), photo(root.querySelector('.ref')!)];
    },
    async leave() {
      // Lo primero que alcanza Tab; y de ahí, afuera.
      if (!rig.sut.contains(document.activeElement)) tabbable(rig.sut)[0]?.focus();
      await settle();
      root.querySelector<HTMLElement>('#out')!.focus();
      await settle();
    },
    rows() {
      if (system === 'reactive') driver.dropFirst!();
      (fixture.componentInstance as { rows: { set(v: boolean): void } }).rows.set(true);
    },
  };
  return rig;
}

describe('El contrato de los controles', { timeout: 20_000 }, () => {
  beforeAll(() => {
    // jsdom no los trae.
    Element.prototype.scrollIntoView ??= () => undefined;
  });
  afterEach(() => {
    overlay()?.replaceChildren();
    vi.restoreAllMocks();
  });

  for (const c of CONTROLS) {
    const label = labelOf(c);
    describe(label, () => {
      for (const check of CHECKS) {
        if (check.name in (c.except ?? {})) continue;
        for (const system of check.systems) {
          const test = KNOWN_CASES.has(`${label} · ${check.name} · ${system}`) ? it.fails : it;
          test(`${check.name} · ${system}: ${check.title}`, async () => {
            vi.spyOn(console, 'warn').mockImplementation(() => undefined);
            const rig = await mount(c, system);
            await check.run(rig, c);
            expect(rig.errors, 'errores de Angular').toEqual([]);
          });
        }
      }
    });
  }
});

// ── La lista sale del código ────────────────────────────────────────────────────────────

interface ContractDirent {
  name: string;
  isDirectory(): boolean;
}
const contractNode = (
  globalThis as unknown as { process: { cwd(): string; getBuiltinModule(id: string): unknown } }
).process;
const contractFs = contractNode.getBuiltinModule('node:fs') as {
  readdirSync(path: string, options: { withFileTypes: true }): ContractDirent[];
  readFileSync(path: string, encoding: 'utf8'): string;
};
const CONTRACT_ROOT = `${contractNode.cwd()}/packages/ui-core/src/lib/components`;

function componentSources(dir: string): string[] {
  return contractFs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = `${dir}/${entry.name}`;
    if (entry.isDirectory()) return componentSources(full);
    return entry.name.endsWith('.ts') && !entry.name.endsWith('.spec.ts') ? [full] : [];
  });
}

describe('El contrato de los controles: la lista', () => {
  it('todo control de formulario del código está en CONTROLS', () => {
    const found = componentSources(CONTRACT_ROOT).flatMap((file) =>
      contractFs
        .readFileSync(file, 'utf8')
        .split(/^export (?=class )/m)
        .slice(1)
        .filter((text) =>
          /^class [^{]*\bForm(?:Value|Checkbox)Control\b|= injectFieldState\(\)/.test(text),
        )
        .map((text) => /^class (\w+)/.exec(text)![1]),
    );
    expect(found.length).toBeGreaterThan(20);
    const listed = CONTROLS.map((c) => c.name);
    expect(found.filter((name) => !listed.includes(name))).toEqual([]);
  });

  it('los fallos conocidos y las excepciones apuntan a algo que existe', () => {
    const cases = new Set(
      CONTROLS.flatMap((c) =>
        CHECKS.flatMap((check) =>
          check.systems.map((system) => `${labelOf(c)} · ${check.name} · ${system}`),
        ),
      ),
    );
    expect([...KNOWN_CASES].filter((id) => !cases.has(id))).toEqual([]);
    for (const c of CONTROLS)
      for (const reason of Object.values(c.except ?? {})) expect(reason).toBeTruthy();
  });
});
