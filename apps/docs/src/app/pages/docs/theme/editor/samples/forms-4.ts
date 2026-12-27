import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { MimiAvatarImports } from '@/components/ui/avatar';
import { MimiBadge } from '@/components/ui/badge';
import { MimiButton } from '@/components/ui/button';
import { MimiCheckbox } from '@/components/ui/checkbox';
import { MimiDataTableImports, type MimiTableColumn } from '@/components/ui/data-table';
import { MimiInput } from '@/components/ui/input';
import { MimiSortableListImports } from '@/components/ui/sortable-list';
import { FORMS_TEXT } from './forms.text';
import { Sample, SampleIcon, injectSampleText } from './sample-ui';

/** «Formularios y datos», columna 4: el plan, el tablero, las tareas y la tabla sin resultados. */
@Component({
  selector: 'app-forms-4',
  imports: [
    MimiAvatarImports,
    MimiBadge,
    MimiButton,
    MimiCheckbox,
    MimiDataTableImports,
    MimiInput,
    MimiSortableListImports,
    Sample,
    SampleIcon,
  ],
  template: `
    <app-sample heading="Pro" [uses]="t.proUses">
      <p>
        <span class="text-3xl font-bold tabular-nums">{{ t.price }}</span>
        <span class="text-sm text-muted-foreground">{{ t.perMonth }}</span>
      </p>
      <p class="text-sm text-muted-foreground">{{ t.proText }}</p>
      <ul class="flex flex-col gap-2 text-sm">
        @for (feature of t.features; track feature) {
          <li class="flex items-center gap-2">
            <svg sampleIcon="check" class="size-4 shrink-0 text-success-soft-foreground"></svg>
            {{ feature }}
          </li>
        }
      </ul>
      <button mimiBtn type="button">{{ t.choosePro }}</button>
    </app-sample>

    <app-sample [heading]="t.board" [uses]="t.boardUses">
      <mimi-sortable-list
        size="sm"
        class="gap-3 rounded-[var(--mimi-radius-card)] bg-muted p-3"
        [aria-label]="t.board"
        [itemLabel]="titleOf"
        [(items)]="cards"
      >
        <div mimiSortableHeader class="text-sm font-semibold">{{ t.todo(cards().length) }}</div>
        <ng-template mimiSortableItem let-card>
          <span class="flex min-w-0 flex-1 flex-col gap-2 py-2">
            <span mimiBadge variant="soft" class="self-start" [tone]="card.tone">{{
              card.tag
            }}</span>
            <span class="text-sm font-medium">{{ card.title }}</span>
            <span class="flex items-center justify-between gap-2">
              <span class="text-xs text-muted-foreground">{{ card.due }}</span>
              <mimi-avatar size="sm">
                <mimi-avatar-fallback [label]="card.person">{{ card.who }}</mimi-avatar-fallback>
              </mimi-avatar>
            </span>
          </span>
        </ng-template>
      </mimi-sortable-list>
    </app-sample>

    <app-sample [heading]="t.sort" uses="Sortable List · Checkbox">
      <mimi-sortable-list [aria-label]="t.sort" [itemLabel]="titleOf" [(items)]="tasks">
        <ng-template mimiSortableItem let-task>
          <span class="min-w-0 flex-1 text-sm font-medium">{{ task.title }}</span>
          <mimi-checkbox [aria-label]="task.title" [checked]="task.done" />
        </ng-template>
      </mimi-sortable-list>
    </app-sample>

    <app-sample [heading]="t.none" [uses]="t.noneUses">
      <input
        #search
        mimiInput
        type="search"
        autocomplete="off"
        [attr.aria-label]="t.searchLabel"
        [value]="query()"
        (input)="query.set(search.value)"
      />
      <mimi-data-table
        mobile="scroll"
        [toolbar]="false"
        [aria-label]="t.none"
        [data]="t.tableRows"
        [columns]="columns"
        [(query)]="query"
      />
    </app-sample>
  `,
  host: { class: 'flex min-w-0 flex-col gap-5 [&>:last-child]:flex-1' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Forms4 {
  protected readonly t = injectSampleText(FORMS_TEXT);
  protected readonly titleOf = (item: { title: string }) => item.title;
  protected readonly cards = signal([...this.t.cards]);
  protected readonly tasks = signal([...this.t.tasks]);
  protected readonly query = signal('zzz');
  protected readonly columns: MimiTableColumn<(typeof FORMS_TEXT)['es']['tableRows'][number]>[] = [
    { id: 'client', header: this.t.tableColumns[0], sortable: true },
    { id: 'city', header: this.t.tableColumns[1] },
  ];
}
