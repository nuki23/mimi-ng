import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { MimiAvatarImports } from '@/components/ui/avatar';
import { MimiBadge } from '@/components/ui/badge';
import { MimiButton } from '@/components/ui/button';
import { MimiFormFieldImports } from '@/components/ui/form-field';
import { MimiInput } from '@/components/ui/input';
import { MimiPagination } from '@/components/ui/pagination';
import { MimiProgress } from '@/components/ui/progress';
import { MimiSelectImports } from '@/components/ui/select';
import { MimiTableImports } from '@/components/ui/table';
import { SCREENS_TEXT } from './screens.text';
import { Sample, injectSampleText } from './sample-ui';

/** «Pantallas», columnas 3 y 4: las metas, las invitaciones, la tabla, un pedido y la actividad. */
@Component({
  selector: 'app-screens-3',
  imports: [
    MimiAvatarImports,
    MimiBadge,
    MimiButton,
    MimiFormFieldImports,
    MimiInput,
    MimiPagination,
    MimiProgress,
    MimiSelectImports,
    MimiTableImports,
    Sample,
  ],
  template: `
    <div class="grid grid-cols-2 gap-5">
      <app-sample [heading]="t.goals" uses="Card · Progress · Button">
        @for (goal of t.goalRows; track goal.name) {
          <div class="flex flex-col gap-1.5 text-sm">
            <span class="text-xs text-muted-foreground">{{ goal.name }}</span>
            <span class="text-2xl font-bold tabular-nums">{{ goal.target }}</span>
            <mimi-progress [aria-label]="goal.name" [value]="goal.percent" />
            <div class="flex justify-between gap-2 tabular-nums">
              <span class="text-muted-foreground">{{ goal.reached }}</span>
              <span>{{ goal.done }}</span>
            </div>
          </div>
        }
        <button mimiBtn type="button" tone="secondary" class="self-start">{{ t.newGoal }}</button>
      </app-sample>

      <app-sample [heading]="t.invite" [text]="t.inviteText" [uses]="t.inviteUses">
        @for (row of t.inviteRows; track $index) {
          <div class="grid grid-cols-[minmax(0,1fr)_8rem] gap-2">
            <mimi-form-field>
              <input
                mimiInput
                type="email"
                autocomplete="off"
                [attr.aria-label]="t.inviteEmail($index + 1)"
                [attr.placeholder]="t.invitePlaceholder"
                [value]="row.email"
                [showError]="!!row.error"
              />
              @if (row.error) {
                <mimi-form-error>{{ row.error }}</mimi-form-error>
              }
            </mimi-form-field>
            <mimi-select [aria-label]="t.inviteRole($index + 1)" [value]="row.role">
              @for (role of t.roles; track role) {
                <mimi-option [value]="$index">{{ role }}</mimi-option>
              }
            </mimi-select>
          </div>
        }
        <button mimiBtn type="button">{{ t.send }}</button>
      </app-sample>
    </div>

    <app-sample
      [heading]="t.movements"
      [text]="t.movementsText"
      uses="Table · Badge · Pagination · Input"
    >
      <div class="flex items-center justify-between gap-3">
        <input
          #search
          mimiInput
          type="search"
          autocomplete="off"
          class="w-64"
          [attr.aria-label]="t.searchLabel"
          [attr.placeholder]="t.search"
          (input)="query.set(search.value)"
        />
        <button mimiBtn type="button" variant="outline">{{ t.export }}</button>
      </div>
      <table mimiTable [attr.aria-label]="t.movements">
        <thead mimiThead>
          <tr>
            @for (column of t.columns; track column) {
              <th mimiTh [align]="$last ? 'end' : 'start'">{{ column }}</th>
            }
          </tr>
        </thead>
        <tbody mimiTbody>
          @for (row of rows(); track row.name) {
            <tr mimiTr>
              <td mimiTd>
                <span class="flex flex-col">
                  <span class="font-medium">{{ row.name }}</span>
                  <span class="text-xs text-muted-foreground">{{ row.kind }}</span>
                </span>
              </td>
              <td mimiTd class="text-muted-foreground">{{ row.date }}</td>
              <td mimiTd>
                <span mimiBadge variant="soft" [tone]="row.tone">{{ row.status }}</span>
              </td>
              <td
                mimiTd
                align="end"
                class="font-medium tabular-nums"
                [class.text-success-soft-foreground]="row.amount.startsWith('+')"
              >
                {{ row.amount }}
              </td>
            </tr>
          } @empty {
            <tr mimiTr>
              <td mimiTd colspan="4" class="text-center text-muted-foreground">
                {{ t.noMovements }}
              </td>
            </tr>
          }
        </tbody>
      </table>
      <div class="flex flex-wrap items-center justify-between gap-3">
        <span class="text-xs text-muted-foreground tabular-nums">{{ t.shown(rows().length) }}</span>
        <mimi-pagination [aria-label]="t.pagesLabel" [total]="48" [pageSize]="6" [(page)]="page" />
      </div>
    </app-sample>

    <div class="grid flex-1 grid-cols-2 gap-5">
      <app-sample [heading]="t.order" uses="Form Field · Select · Button">
        <mimi-form-field [label]="t.amount">
          <input mimiInput inputmode="numeric" autocomplete="off" value="$ 1.000.000" />
        </mimi-form-field>
        <mimi-form-field [label]="t.type" [hint]="t.orderText">
          <mimi-select [value]="0">
            @for (type of t.types; track type) {
              <mimi-option [value]="$index">{{ type }}</mimi-option>
            }
          </mimi-select>
        </mimi-form-field>
        <div class="flex justify-between gap-2 text-sm">
          <span class="text-muted-foreground">{{ t.available }}</span>
          <span class="font-semibold tabular-nums">{{ t.availableValue }}</span>
        </div>
        <button mimiBtn type="button">{{ t.review }}</button>
      </app-sample>

      <app-sample [heading]="t.activity" [uses]="t.activityUses">
        <ul class="flex flex-col gap-4 text-sm">
          @for (item of t.feed; track item.name) {
            <li class="flex items-center gap-3">
              <mimi-avatar aria-hidden="true">
                <mimi-avatar-fallback>{{ item.initials }}</mimi-avatar-fallback>
              </mimi-avatar>
              <span class="flex min-w-0 flex-col">
                <span
                  ><strong class="font-semibold">{{ item.name }}</strong> {{ item.text }}</span
                >
                <span class="text-xs text-muted-foreground">{{ item.when }}</span>
              </span>
            </li>
          }
        </ul>
      </app-sample>
    </div>
  `,
  host: { class: 'col-span-2 flex min-w-0 flex-col gap-5' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Screens3 {
  protected readonly t = injectSampleText(SCREENS_TEXT);
  protected readonly page = signal(1);
  protected readonly query = signal('');
  protected readonly rows = computed(() => {
    const query = this.query().trim().toLowerCase();
    return this.t.movementRows.filter((row) =>
      `${row.name} ${row.kind} ${row.status}`.toLowerCase().includes(query),
    );
  });
}
