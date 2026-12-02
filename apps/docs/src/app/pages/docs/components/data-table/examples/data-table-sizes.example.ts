import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MimiDataTableImports, type MimiTableColumn } from '@/components/ui/data-table';

interface Task {
  id: number;
  title: string;
  owner: string;
}

const TASKS: Task[] = [
  { id: 1, title: 'Revisar contraste AA', owner: 'Ana' },
  { id: 2, title: 'Diseñar Tabs', owner: 'Luis' },
];

/** `size` fija la base; `density` solo suma o resta relleno vertical sobre ella. */
@Component({
  selector: 'app-data-table-sizes-example',
  imports: [MimiDataTableImports],
  template: `
    <div class="grid w-full gap-6 lg:grid-cols-2">
      @for (size of sizes; track size) {
        @for (density of densities; track density) {
          <div class="flex min-w-0 flex-col gap-2">
            <span class="text-sm font-medium">size="{{ size }}" · density="{{ density }}"</span>
            <mimi-data-table
              [aria-label]="'Tareas, tamaño ' + size + ', densidad ' + density"
              [size]="size"
              [density]="density"
              [toolbar]="false"
              [data]="tasks"
              [columns]="columns"
            />
          </div>
        }
      }
    </div>
  `,
  host: { class: 'block w-full' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DataTableSizesExample {
  protected readonly sizes = ['sm', 'md', 'lg'] as const;
  protected readonly densities = ['compact', 'comfortable'] as const;
  protected readonly tasks = TASKS;
  protected readonly columns: MimiTableColumn<Task>[] = [
    { id: 'title', header: 'Tarea' },
    { id: 'owner', header: 'Responsable' },
  ];
}
