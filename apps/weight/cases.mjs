// Cómo se usa cada componente al medir lo que pesa: el uso mínimo de verdad, sin otros componentes si
// no hacen falta. Uno que no esté aquí se mide entero, con todo lo que exporta (measure.mjs): un
// componente nuevo ya sale en la medida sin tocar este archivo.

const ui = (name, what) => `import { ${what} } from '@/components/ui/${name}';`;

/** `[imports de la app, lo que va en `imports: []`, plantilla, cuerpo de la clase]`. */
const USES = {
  accordion: [
    ui('accordion', 'MimiAccordionImports'),
    'MimiAccordionImports',
    `<mimi-accordion><mimi-accordion-item title="Uno">Texto</mimi-accordion-item></mimi-accordion>`,
  ],
  button: [ui('button', 'MimiButton'), 'MimiButton', `<button mimiBtn>Guardar</button>`],
  calendar: [
    ui('calendar', 'MimiCalendar'),
    'MimiCalendar',
    `<mimi-calendar locale="es" value="2026-09-30" />`,
  ],
  checkbox: [
    ui('checkbox', 'MimiCheckbox'),
    'MimiCheckbox',
    `<mimi-checkbox [(checked)]="on">Acepto</mimi-checkbox>`,
    `protected readonly on = signal(false);`,
  ],
  combobox: [
    ui('combobox', 'MimiComboboxImports'),
    'MimiComboboxImports',
    `<mimi-combobox aria-label="Ciudad"><mimi-option value="lima">Lima</mimi-option></mimi-combobox>`,
  ],
  'data-table': [
    ui('data-table', 'MimiDataTableImports, type MimiTableColumn'),
    'MimiDataTableImports',
    `<mimi-data-table aria-label="Tareas" [data]="tasks" [columns]="columns" />`,
    `protected readonly tasks = [{ id: 1, title: 'Diseñar Tabs' }];
  protected readonly columns: MimiTableColumn[] = [{ id: 'title', header: 'Tarea', sortable: true }];`,
  ],
  dialog: [
    ui('dialog', 'MimiDialogImports'),
    'MimiDialogImports',
    `<mimi-dialog>
      <button type="button" mimiDialogTrigger>Abrir</button>
      <ng-template mimiDialogContent><h2 mimiDialogTitle>Planes</h2></ng-template>
    </mimi-dialog>`,
  ],
  'dropdown-menu': [
    ui('dropdown-menu', 'MimiDropdownMenuImports'),
    'MimiDropdownMenuImports',
    `<mimi-dropdown-menu>
      <button type="button" mimiDropdownMenuTrigger>Compartir</button>
      <ng-template mimiDropdownMenuContent><mimi-menu-item>Copiar</mimi-menu-item></ng-template>
    </mimi-dropdown-menu>`,
  ],
  input: [ui('input', 'MimiInput'), 'MimiInput', `<input mimiInput aria-label="Nombre" />`],
  loading: [
    ui('loading', 'MimiBlock'),
    'MimiBlock',
    `<div [mimiBlock]="on()">Contenido</div>`,
    `protected readonly on = signal(false);`,
  ],
  pagination: [
    ui('pagination', 'MimiPagination'),
    'MimiPagination',
    `<mimi-pagination [(page)]="page" [total]="120" />`,
    `protected readonly page = signal(1);`,
  ],
  popover: [
    ui('popover', 'MimiPopoverImports'),
    'MimiPopoverImports',
    `<mimi-popover>
      <button type="button" mimiPopoverTrigger>Filtros</button>
      <ng-template mimiPopoverContent>Un panel.</ng-template>
    </mimi-popover>`,
  ],
  select: [
    ui('select', 'MimiSelectImports'),
    'MimiSelectImports',
    `<mimi-select aria-label="Orden"><mimi-option value="a">Uno</mimi-option></mimi-select>`,
  ],
  sidebar: [
    ui('sidebar', 'MimiSidebarImports'),
    'MimiSidebarImports',
    `<mimi-sidebar #bar="mimiSidebar" aria-label="Menú">
      <div mimiSidebarContent><button mimiSidebarItem><span mimiSidebarLabel>Inicio</span></button></div>
    </mimi-sidebar><button [mimiSidebarTrigger]="bar"></button>`,
  ],
  switch: [
    ui('switch', 'MimiSwitch'),
    'MimiSwitch',
    `<mimi-switch [(checked)]="on">Avisos</mimi-switch>`,
    `protected readonly on = signal(false);`,
  ],
  table: [
    ui('table', 'MimiTableImports'),
    'MimiTableImports',
    `<table mimiTable aria-label="Equipos"><tbody mimiTbody><tr mimiTr><td mimiTd>1</td></tr></tbody></table>`,
  ],
  tree: [
    ui('tree', 'MimiTreeImports, type MimiTreeNode'),
    'MimiTreeImports',
    `<mimi-tree aria-label="Archivos" [nodes]="nodes" />`,
    `protected readonly nodes: MimiTreeNode[] = [{ id: 'cv', label: 'cv.pdf' }];`,
  ],
};

/** Usos de más, con otro nombre: `[componente, …]`, igual que arriba. */
const EXTRAS = {
  'input, con Reactive Forms': [
    'input',
    `import { FormControl, ReactiveFormsModule } from '@angular/forms';\n${ui('input', 'MimiInput')}`,
    'ReactiveFormsModule, MimiInput',
    `<input mimiInput aria-label="Nombre" [formControl]="name" />`,
    `protected readonly name = new FormControl('Ana');`,
  ],
  'input, con Signal Forms': [
    'input',
    `import { FormField, form } from '@angular/forms/signals';\n${ui('input', 'MimiInput')}`,
    'FormField, MimiInput',
    `<input mimiInput aria-label="Nombre" [formField]="data.name" />`,
    `protected readonly data = form(signal({ name: 'Ana' }));`,
  ],
  'pagination, con filas por página': [
    'pagination',
    ui('pagination', 'MimiPagination'),
    'MimiPagination',
    `<mimi-pagination [total]="120" [pageSizeOptions]="[10, 20]" />`,
  ],
  'table, solo mimiTableState': [
    'table',
    ui('table', 'mimiTableState'),
    '',
    `{{ state.rows().length }}`,
    `protected readonly state = mimiTableState([{ id: 1 }]);`,
  ],
  // Desde su archivo: el `index.ts` trae el componente entero.
  'table, solo mimiTableState desde su archivo': [
    'table',
    ui('table/table-state', 'mimiTableState'),
    '',
    `{{ state.rows().length }}`,
    `protected readonly state = mimiTableState([{ id: 1 }]);`,
  ],
  'loading, solo mimiBlock desde su archivo': [
    'loading',
    ui('loading/block', 'MimiBlock'),
    'MimiBlock',
    `<div [mimiBlock]="on()">Contenido</div>`,
    `protected readonly on = signal(false);`,
  ],
};

const app = ([
  imports,
  use,
  template,
  body = '',
]) => `import { Component, signal } from '@angular/core';
${imports}

@Component({
  selector: 'app-root',
  imports: [${use}],
  template: \`${template}\`,
})
export class App {
  protected readonly ready = signal(true);
  ${body}
}
`;

/** Todo lo que exporta un componente, sin saber cómo se usa: el caso de uno nuevo. */
const everything = (name) => `import { Component } from '@angular/core';
import * as all from '@/components/ui/${name}';

@Component({ selector: 'app-root', template: '{{ names }}' })
export class App {
  protected readonly names = Object.values(all).map(String).join();
}
`;

const EMPTY = `import { Component } from '@angular/core';

@Component({ selector: 'app-root', template: '<p>Hola</p>' })
export class App {}
`;

/** Una app corriente, con varios a la vez: lo que comparten se paga una sola vez. */
const TOGETHER = ['button', 'input', 'checkbox', 'select', 'popover', 'dropdown-menu', 'dialog'];
const together = () => {
  const uses = [
    ...TOGETHER.map((name) => USES[name]),
    [
      ui('tabs', 'MimiTabsImports'),
      'MimiTabsImports',
      `<mimi-tabs aria-label="Secciones"><ng-template mimiTab="a" label="Uno">Texto</ng-template></mimi-tabs>`,
    ],
    [
      ui('table', 'MimiTableImports'),
      'MimiTableImports',
      `<table mimiTable><thead mimiThead><tr><th mimiTh>Tarea</th></tr></thead></table>`,
    ],
  ];
  const all = (part) => uses.map((use) => use[part] ?? '').filter(Boolean);
  return {
    install: [...TOGETHER, 'tabs', 'table'],
    source: app([all(0).join('\n'), all(1).join(', '), all(2).join('\n'), all(3).join('\n')]),
  };
};

/** Los casos de una lista de componentes: `{ nombre: { install, source } }`. */
export function casesFor(components) {
  const cases = { 'app vacía, con el tema': { install: [], source: EMPTY } };
  for (const name of components) {
    const use = USES[name];
    cases[name] = { install: [name], source: use ? app(use) : everything(name) };
  }
  for (const [name, [component, ...use]] of Object.entries(EXTRAS)) {
    cases[name] = { install: [component], source: app(use) };
  }
  if (components.length) {
    cases['nueve componentes juntos'] = together();
    // Lo copiado y no usado: no suma JS, pero Tailwind genera su CSS igual.
    cases['button, con todos copiados'] = {
      install: ['button', ...components],
      source: app(USES.button),
    };
  }
  return cases;
}
