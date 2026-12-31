/**
 * R.13: el mismo campo con los tres formularios de Angular (Signal Forms, Reactive Forms y plantilla
 * con ngModel). Una sola fuente: cada componente de formulario se describe una vez aquí y el
 * componente compartido `FormsTabs` pinta sus tres pestañas, sin repetir el código en 17 páginas.
 */
export interface FormsSpec {
  /** Etiqueta del campo (`mimi-form-field`). */
  label: string;
  /** Nombre del campo en el modelo. */
  field: string;
  /** Valor inicial, en TypeScript (`'es'`, `null`, `[]`, `false`). */
  init: string;
  /** Tipo del valor (`string | null`). */
  type: string;
  /** Importes del componente: nombres y archivo (`@/components/ui/<path>`). */
  imports: readonly string[];
  path: string;
  /** Tipos del mismo archivo (van en el import con `type`, no en `imports` del componente). */
  types?: readonly string[];
  /** Otros componentes de otro archivo de Mimi (Password necesita Input). */
  more?: readonly { names: readonly string[]; path: string }[];
  /**
   * El control, con `{{attrs}} ` donde van los atributos del formulario (`[formField]`,
   * `formControlName` o `[(ngModel)]`). Con una envoltura (Password), `{{attrs}}` va en el `<input>`.
   */
  markup: string;
  /** Código de la clase que el control necesita (opciones, validador…), tal cual. */
  extra?: string;
  /** Mensaje de «obligatorio» de Signal Forms. */
  message: string;
  /** Mínimo y máximo: en el esquema con Signal Forms, y en el control con los otros dos. */
  limits?: readonly [number, number];
}

/** Los tres formularios, en el orden de las pestañas. */
export const FORMS_KINDS = ['signal', 'reactive', 'template'] as const;
export type FormsKind = (typeof FORMS_KINDS)[number];

const attrsFor = (kind: FormsKind, field: string): string =>
  kind === 'signal'
    ? `[formField]="f.${field}"`
    : kind === 'reactive'
      ? `formControlName="${field}"`
      : `name="${field}" [(ngModel)]="${field}"`;

const indent = (text: string, spaces: number): string =>
  text
    .split('\n')
    .map((line) => (line ? ' '.repeat(spaces) + line : line))
    .join('\n');

/** El fragmento de una pestaña. */
export function formsSnippet(spec: FormsSpec, kind: FormsKind): string {
  const [min, max] = spec.limits ?? [];
  const inControl = spec.limits && kind !== 'signal' ? ` [min]="${min}" [max]="${max}"` : '';
  const control = spec.markup.replace('{{attrs}}', attrsFor(kind, spec.field) + inControl);
  // El control puede ocupar varias líneas (Select y Combobox con sus <mimi-option>).
  const field = `<mimi-form-field label="${spec.label}">\n${indent(control, 2)}\n</mimi-form-field>`;
  const more = spec.more ?? [];
  const components = ['MimiFormField', ...spec.imports, ...more.flatMap((m) => m.names)].join(', ');
  const own = [...spec.imports, ...(spec.types ?? []).map((t) => `type ${t}`)].join(', ');
  const lib = [
    "import { MimiFormField } from '@/components/ui/form-field';",
    ...more.map((m) => `import { ${m.names.join(', ')} } from '@/components/ui/${m.path}';`),
    `import { ${own} } from '@/components/ui/${spec.path}';`,
  ].join('\n');
  const extra = spec.extra ? `\n${indent(spec.extra, 2)}` : '';

  if (kind === 'signal') {
    return [
      "import { Component, signal } from '@angular/core';",
      `import { FormField, form, ${spec.limits ? 'max, min, ' : ''}required } from '@angular/forms/signals';`,
      lib,
      '',
      '@Component({',
      `  imports: [FormField, ${components}],`,
      '  template: `',
      indent(field, 4),
      '  `,',
      '})',
      'export class Demo {',
      `  protected readonly model = signal<{ ${spec.field}: ${spec.type} }>({ ${spec.field}: ${spec.init} });`,
      '  protected readonly f = form(this.model, (path) => {',
      `    required(path.${spec.field}, { message: '${spec.message}' });`,
      ...(spec.limits
        ? [`    min(path.${spec.field}, ${min});`, `    max(path.${spec.field}, ${max});`]
        : []),
      '  });' + extra,
      '}',
    ].join('\n');
  }
  if (kind === 'reactive') {
    return [
      "import { Component } from '@angular/core';",
      "import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';",
      lib,
      '',
      '@Component({',
      `  imports: [ReactiveFormsModule, ${components}],`,
      '  template: `',
      '    <form [formGroup]="form">',
      indent(field, 6),
      '    </form>',
      '  `,',
      '})',
      'export class Demo {',
      '  protected readonly form = new FormGroup({',
      `    ${spec.field}: new FormControl<${spec.type}>(${spec.init}, Validators.required),`,
      '  });' + extra,
      '}',
    ].join('\n');
  }
  return [
    "import { Component, signal } from '@angular/core';",
    "import { FormsModule } from '@angular/forms';",
    lib,
    '',
    '@Component({',
    `  imports: [FormsModule, ${components}],`,
    '  template: `',
    indent(field, 4),
    '  `,',
    '})',
    'export class Demo {',
    `  protected readonly ${spec.field} = signal<${spec.type}>(${spec.init});` + extra,
    '}',
  ].join('\n');
}

/** Un control con sus `<mimi-option>` (la forma normal de Select y Combobox). */
const WITH_OPTIONS = (open: string, tag: string, ...labels: string[]) =>
  [
    `${open} {{attrs}}>`,
    ...labels.map((l) => `  <mimi-option value="${l.toLowerCase()}">${l}</mimi-option>`),
    `</${tag}>`,
  ].join('\n');

/** Un componente por clave: la clave es la misma de la ruta de su página. */
export const FORMS_SPECS: Record<string, FormsSpec> = {
  input: {
    label: 'Correo',
    field: 'email',
    init: "''",
    type: 'string',
    imports: ['MimiInput'],
    path: 'input',
    markup: '<input mimiInput type="email" {{attrs}} />',
    message: 'Escribe tu correo.',
  },
  textarea: {
    label: 'Comentario',
    field: 'comment',
    init: "''",
    type: 'string',
    imports: ['MimiTextarea'],
    path: 'textarea',
    markup: '<textarea mimiTextarea rows="3" {{attrs}}></textarea>',
    message: 'Escribe un comentario.',
  },
  select: {
    label: 'Rol',
    field: 'role',
    init: "'editor'",
    type: 'string | null',
    imports: ['MimiSelectImports'],
    path: 'select',
    markup: WITH_OPTIONS(
      '<mimi-select placeholder="Elige un rol"',
      'mimi-select',
      'Admin',
      'Editor',
    ),
    message: 'Elige un rol.',
  },
  combobox: {
    label: 'Ciudad',
    field: 'city',
    init: 'null',
    type: 'string | null',
    imports: ['MimiComboboxImports'],
    path: 'combobox',
    markup: WITH_OPTIONS(
      '<mimi-combobox placeholder="Busca una ciudad"',
      'mimi-combobox',
      'Lima',
      'Madrid',
    ),
    message: 'Elige una ciudad.',
  },
  'number-input': {
    label: 'Asientos',
    field: 'seats',
    init: '1',
    type: 'number | null',
    imports: ['MimiNumberInput'],
    path: 'number-input',
    // Con Signal Forms van en el esquema (min(), max()): en el control, Angular da NG8022.
    limits: [1, 50],
    markup: '<mimi-number-input {{attrs}} />',
    message: 'Indica cuántos asientos.',
  },
  password: {
    label: 'Contraseña',
    field: 'password',
    init: "''",
    type: 'string',
    imports: ['MimiPassword'],
    path: 'password',
    more: [{ names: ['MimiInput'], path: 'input' }],
    markup:
      '<mimi-password>\n    <input mimiInput type="password" autocomplete="new-password" {{attrs}} />\n  </mimi-password>',
    message: 'Escribe una contraseña.',
  },
  'input-mask': {
    label: 'Teléfono',
    field: 'phone',
    init: "''",
    type: 'string',
    imports: ['MimiInputMask'],
    path: 'input-mask',
    markup: '<mimi-input-mask mask="(000) 000-0000" {{attrs}} />',
    message: 'Escribe tu teléfono.',
  },
  'tags-input': {
    label: 'Temas',
    field: 'topics',
    init: '[]',
    type: 'string[]',
    imports: ['MimiTagsInput'],
    path: 'tags-input',
    markup: '<mimi-tags-input {{attrs}} />',
    message: 'Agrega al menos un tema.',
  },
  'input-otp': {
    label: 'Código',
    field: 'code',
    init: "''",
    type: 'string',
    imports: ['MimiInputOtp'],
    path: 'input-otp',
    markup: '<mimi-input-otp [separatorAfter]="3" {{attrs}} />',
    message: 'Escribe el código.',
  },
  'date-picker': {
    label: 'Entrega',
    field: 'delivery',
    init: 'null',
    type: 'string | null',
    imports: ['MimiDatePicker'],
    path: 'date-picker',
    markup: '<mimi-date-picker locale="es" placeholder="Elige un día" {{attrs}} />',
    message: 'Elige una fecha.',
  },
  'time-picker': {
    label: 'Hora',
    field: 'time',
    init: 'null',
    type: 'string | null',
    imports: ['MimiTimePicker'],
    path: 'time-picker',
    markup: '<mimi-time-picker locale="es" placeholder="Elige una hora" {{attrs}} />',
    message: 'Elige una hora.',
  },
  'date-range': {
    label: 'Vacaciones',
    field: 'dates',
    init: 'null',
    type: '{ start: string; end: string } | null',
    imports: ['MimiDateRangePicker'],
    path: 'date-range',
    markup: '<mimi-date-range-picker locale="es" placeholder="Elige un periodo" {{attrs}} />',
    message: 'Elige un periodo.',
  },
  'color-picker': {
    label: 'Color de marca',
    field: 'brand',
    init: "''",
    type: 'string',
    imports: ['MimiColorInput'],
    path: 'color-picker',
    markup: '<mimi-color-input placeholder="Sin color" {{attrs}} />',
    message: 'Elige un color.',
  },
  'file-upload': {
    label: 'Adjuntos',
    field: 'files',
    init: '[]',
    type: 'File[]',
    imports: ['MimiFileUpload'],
    path: 'file-upload',
    markup: '<mimi-file-upload multiple accept=".pdf" hint="Solo PDF" {{attrs}} />',
    message: 'Adjunta un archivo.',
  },
  switch: {
    label: 'Avisos',
    field: 'notify',
    init: 'false',
    type: 'boolean',
    imports: ['MimiSwitch'],
    path: 'switch',
    markup: '<mimi-switch {{attrs}}>Recibir novedades</mimi-switch>',
    message: 'Actívalo para continuar.',
  },
  checkbox: {
    label: 'Términos',
    field: 'terms',
    init: 'false',
    type: 'boolean',
    imports: ['MimiCheckbox'],
    path: 'checkbox',
    markup: '<mimi-checkbox {{attrs}}>Acepto los términos</mimi-checkbox>',
    message: 'Debes aceptar los términos.',
  },
  'toggle-group': {
    label: 'Periodo',
    field: 'period',
    init: "'mes'",
    type: 'string | null',
    imports: ['MimiToggleGroup', 'MimiToggleGroupItem'],
    path: 'toggle-group',
    markup:
      '<mimi-toggle-group aria-label="Periodo" {{attrs}}>\n    <button mimiToggleGroupItem="dia">Día</button>\n    <button mimiToggleGroupItem="mes">Mes</button>\n  </mimi-toggle-group>',
    message: 'Elige un periodo.',
  },
  'radio-group': {
    label: 'Envío',
    field: 'shipping',
    init: 'null',
    type: 'string | null',
    imports: ['MimiRadioGroup', 'MimiRadioGroupItem'],
    path: 'radio-group',
    markup:
      '<mimi-radio-group {{attrs}}>\n    <mimi-radio-group-item value="standard">Estándar</mimi-radio-group-item>\n    <mimi-radio-group-item value="express">Exprés</mimi-radio-group-item>\n  </mimi-radio-group>',
    message: 'Elige un envío.',
  },
  rating: {
    label: 'Valoración',
    field: 'stars',
    init: 'null',
    type: 'number | null',
    imports: ['MimiRating'],
    path: 'rating',
    markup: '<mimi-rating {{attrs}} />',
    message: 'Califica de 1 a 5.',
  },
  slider: {
    label: 'Volumen',
    field: 'volume',
    init: '40',
    type: 'number',
    imports: ['MimiSlider'],
    path: 'slider',
    markup: '<mimi-slider aria-label="Volumen" {{attrs}} />',
    message: 'Elige un volumen.',
  },
  tree: {
    label: 'Categorías',
    field: 'categories',
    init: '[]',
    type: 'string[]',
    imports: ['MimiTree'],
    path: 'tree',
    types: ['MimiTreeNode'],
    markup: '<mimi-tree aria-label="Categorías" multiple [nodes]="nodes" {{attrs}} />',
    extra:
      "protected readonly nodes: MimiTreeNode[] = [\n  { id: 'ropa', label: 'Ropa' },\n  { id: 'hogar', label: 'Hogar' },\n];",
    message: 'Elige una categoría.',
  },
};
