import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { MimiCheckbox } from '@/components/ui/checkbox';
import { MimiComboboxImports } from '@/components/ui/combobox';
import { MimiCommandImports } from '@/components/ui/command';
import { MimiDataTableImports, type MimiTableColumn } from '@/components/ui/data-table';
import { MimiSelectImports } from '@/components/ui/select';
import { mimiTableState } from '@/components/ui/table';
import { MimiTree, type MimiTreeNode } from '@/components/ui/tree';

/*
 * Listas y tablas largas, para medir cuánto tardan (`apps/bench/measure.mjs` y la prueba de topes).
 * La dirección dice cuál y de qué largo: `/?c=select&n=1000`. `&ps=` son las filas por página.
 */

const params = new URLSearchParams(location.search);
export const CASE = params.get('c') ?? 'select';
const N = Number(params.get('n') ?? 1000);
const PAGE_SIZE = Number(params.get('ps') ?? N);

const FIRST = ['Ana', 'Bruno', 'Carla', 'Diego', 'Élida', 'Ñandú', 'Óscar', 'Zoé', 'Marcela'];
const LAST = ['Álvarez', 'Benítez', 'Cáceres', 'Núñez', 'Ortega', 'Pérez', 'Zúñiga'];

/** Siempre los mismos datos, en un orden que no es el alfabético. */
const PEOPLE = Array.from({ length: N }, (_, i) => {
  const mixed = (i * 7919) % N;
  return {
    id: i,
    name: `${FIRST[mixed % FIRST.length]} ${LAST[mixed % LAST.length]} ${mixed}`,
    city: `Ciudad ${mixed % 97}`,
    balance: ((mixed * 37) % 10_000) / 4 - 1250,
  };
});
type Person = (typeof PEOPLE)[number];
const OPTIONS = PEOPLE.map(({ id, name }) => ({ label: name, value: id }));

@Component({
  selector: 'app-bench-select',
  imports: [MimiSelectImports],
  template: `
    <mimi-select
      class="w-80"
      aria-label="Persona"
      [search]="search"
      [options]="options"
      [(value)]="value"
    />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BenchSelect {
  protected readonly options = OPTIONS;
  protected readonly search = !params.has('plain');
  protected readonly value = signal<unknown>(params.has('v') ? Number(params.get('v')) : null);
}

@Component({
  selector: 'app-bench-combobox',
  imports: [MimiComboboxImports],
  template: `
    <mimi-combobox
      class="w-80"
      aria-label="Personas"
      multiple
      [options]="options"
      [(value)]="value"
    />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BenchCombobox {
  protected readonly options = OPTIONS;
  /** `&s=500`: las primeras 500, ya elegidas. */
  protected readonly value = signal<number[]>(
    OPTIONS.slice(0, Number(params.get('s') ?? 0)).map((option) => option.value),
  );
}

@Component({
  selector: 'app-bench-command',
  imports: [MimiCommandImports],
  template: '<mimi-command class="w-96" [items]="items" />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BenchCommand {
  protected readonly items = PEOPLE.map(({ id, name }) => ({ id: `${id}`, label: name }));
}

@Component({
  selector: 'app-bench-data-table',
  imports: [MimiDataTableImports],
  template: `
    <mimi-data-table
      aria-label="Personas"
      selectable
      [data]="data"
      [columns]="columns"
      [pageSize]="pageSize"
      [pageSizeOptions]="[pageSize]"
    />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BenchDataTable {
  protected readonly data = PEOPLE;
  protected readonly pageSize = PAGE_SIZE;
  protected readonly columns: MimiTableColumn<Person>[] = [
    { id: 'name', header: 'Nombre', sortable: true },
    { id: 'city', header: 'Ciudad', sortable: true },
    { id: 'balance', header: 'Saldo', sortable: true, align: 'end' },
  ];
}

@Component({
  selector: 'app-bench-table-state',
  imports: [MimiCheckbox],
  template: `
    <table>
      <thead>
        <tr>
          <th>
            <mimi-checkbox
              aria-label="Todas"
              [checked]="table.pageSelection() === 'all'"
              (checkedChange)="table.togglePage($event)"
            />
          </th>
          <th><button type="button" (click)="table.sort('name').toggle()">Nombre</button></th>
        </tr>
      </thead>
      <tbody>
        @for (row of table.rows(); track row.id) {
          <tr [attr.data-selected]="row.selected() || null">
            <td>
              <input
                type="checkbox"
                aria-label="Elegir"
                [checked]="row.selected()"
                (change)="row.toggleSelected()"
              />
            </td>
            <td>{{ row.data.name }}</td>
          </tr>
        }
      </tbody>
    </table>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BenchTableState {
  protected readonly table = mimiTableState(PEOPLE, { columns: ['name', 'city'] });
}

/** Diez carpetas, cada una con diez, y las hojas repartidas. */
const NODES: MimiTreeNode[] = Array.from({ length: 10 }, (_, i) => ({
  id: `${i}`,
  label: `Carpeta ${i}`,
  children: Array.from({ length: 10 }, (_, j) => ({
    id: `${i}-${j}`,
    label: `Subcarpeta ${i}.${j}`,
    children: Array.from({ length: Math.max(1, Math.round((N - 110) / 100)) }, (_, k) => ({
      id: `${i}-${j}-${k}`,
      label: `Archivo ${i}.${j}.${k}`,
    })),
  })),
}));

@Component({
  selector: 'app-bench-tree',
  imports: [MimiTree],
  template: `
    <button type="button" id="open" (click)="expanded.set(all)">Abrir todo</button>
    <button type="button" id="close" (click)="expanded.set([])">Cerrar todo</button>
    <mimi-tree
      class="h-96 w-96 overflow-auto"
      aria-label="Archivos"
      multiple
      [nodes]="nodes"
      [(value)]="value"
      [(expanded)]="expanded"
    />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BenchTree {
  protected readonly nodes = NODES;
  protected readonly all = NODES.flatMap((node) => [
    node.id,
    ...(node.children ?? []).map((child) => child.id),
  ]);
  protected readonly expanded = signal<string[]>([]);
  protected readonly value = signal<string[]>([]);
}
