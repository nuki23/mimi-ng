import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MimiCommandImports } from '@/components/ui/command';
import { MimiSidebarImports } from '@/components/ui/sidebar';
import { MimiTreeImports } from '@/components/ui/tree';
import { type MimiSize, MimiSizeScope } from '@/components/ui/utils/size';

/** Las listas que no abre un campo, en un tamaño: sus filas miden lo que las de un Select (0.11.1). */
@Component({
  selector: 'app-size-list-row',
  imports: [MimiCommandImports, MimiSidebarImports, MimiSizeScope, MimiTreeImports],
  template: `
    <mimi-command
      data-piece-name="command"
      [size]="size()"
      aria-label="Actions"
      placeholder="Search"
      [items]="actions"
    />
    <div data-piece-name="sidebar" [mimiSize]="size()">
      <mimi-sidebar aria-label="Menu">
        <div mimiSidebarContent>
          <button mimiSidebarItem current><span mimiSidebarLabel>Home</span></button>
          <button mimiSidebarItem><span mimiSidebarLabel>Orders</span></button>
        </div>
      </mimi-sidebar>
    </div>
    <mimi-tree
      data-piece-name="tree"
      [size]="size()"
      aria-label="Files"
      [nodes]="nodes"
      [expanded]="['docs']"
    />
  `,
  styles: `
    :host {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
      align-items: start;
      gap: 16px;
      padding: 16px;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SizeListRow {
  readonly size = input.required<MimiSize>();
  protected readonly actions = [
    { id: 'rename', label: 'Rename' },
    { id: 'archive', label: 'Archive' },
  ];
  protected readonly nodes = [
    { id: 'docs', label: 'Documents', children: [{ id: 'cv', label: 'cv.pdf' }] },
  ];
}
