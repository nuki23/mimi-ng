import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MimiAvatarImports } from '@/components/ui/avatar';
import { MimiButton } from '@/components/ui/button';
import { MimiEmptyImports } from '@/components/ui/empty';
import { MimiSelectImports } from '@/components/ui/select';
import { SCREENS_TEXT } from './screens.text';
import { Sample, SampleIcon, injectSampleText } from './sample-ui';

/** «Pantallas», columna 1: ventas, visitas, el equipo y el primer proyecto. */
@Component({
  selector: 'app-screens-1',
  imports: [MimiAvatarImports, MimiButton, MimiEmptyImports, MimiSelectImports, Sample, SampleIcon],
  template: `
    <app-sample [heading]="t.sales" [text]="t.salesText" [uses]="t.salesUses">
      <!-- Las barras son decorativas; la lista de debajo da los valores a los lectores. -->
      <div aria-hidden="true" class="flex gap-2">
        @for (bar of t.salesMonths; track bar.month) {
          <div class="flex min-w-0 flex-1 flex-col items-center gap-1.5">
            <div class="flex h-36 w-full items-end">
              <div
                class="w-full rounded-t-[var(--mimi-radius-sm)]"
                [class.bg-primary]="$last"
                [class.bg-primary/35]="!$last"
                [style.height.%]="bar.value"
              ></div>
            </div>
            <span class="text-xs text-muted-foreground">{{ bar.month }}</span>
          </div>
        }
      </div>
      <ul class="sr-only">
        @for (bar of t.salesMonths; track bar.month) {
          <li>{{ t.salesValue(bar.month, bar.value) }}</li>
        }
      </ul>
      <dl class="grid grid-cols-2 gap-3 text-sm">
        <div class="flex flex-col rounded-[var(--mimi-radius)] bg-muted p-3">
          <dt class="text-xs text-muted-foreground">{{ t.nextPayment }}</dt>
          <dd class="font-semibold">{{ t.nextDate }}</dd>
          <dd class="text-xs text-muted-foreground">{{ t.nextAmount }}</dd>
        </div>
        <div class="flex flex-col rounded-[var(--mimi-radius)] bg-muted p-3">
          <dt class="text-xs text-muted-foreground">{{ t.plan }}</dt>
          <dd class="font-semibold">{{ t.planName }}</dd>
          <dd class="text-xs text-muted-foreground">{{ t.planEvery }}</dd>
        </div>
      </dl>
      <button mimiBtn type="button" tone="secondary">{{ t.report }}</button>
    </app-sample>

    <app-sample [heading]="t.visits" [text]="t.visitsText" [uses]="t.visitsUses">
      <div aria-hidden="true" class="flex h-32 items-end gap-3">
        @for (bar of t.visitsMonths; track bar.month) {
          <div class="flex h-full min-w-0 flex-1 items-end gap-1">
            <div
              class="flex-1 rounded-t-[var(--mimi-radius-sm)] bg-primary"
              [style.height.%]="bar.desktop"
            ></div>
            <div
              class="flex-1 rounded-t-[var(--mimi-radius-sm)] bg-primary/35"
              [style.height.%]="bar.mobile"
            ></div>
          </div>
        }
      </div>
      <dl class="grid grid-cols-3 gap-3 text-sm">
        <div>
          <dt class="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span aria-hidden="true" class="size-2 rounded-full bg-primary"></span>{{ t.desktop }}
          </dt>
          <dd class="text-lg font-semibold tabular-nums">{{ t.desktopTotal }}</dd>
        </div>
        <div>
          <dt class="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span aria-hidden="true" class="size-2 rounded-full bg-primary/35"></span>{{ t.mobile }}
          </dt>
          <dd class="text-lg font-semibold tabular-nums">{{ t.mobileTotal }}</dd>
        </div>
        <div>
          <dt class="text-xs text-muted-foreground">{{ t.change }}</dt>
          <dd class="text-lg font-semibold text-success-soft-foreground tabular-nums">
            {{ t.changeTotal }}
          </dd>
        </div>
      </dl>
    </app-sample>

    <app-sample [heading]="t.team" uses="Avatar · Select">
      <ul class="flex flex-col gap-3 text-sm">
        @for (person of t.people; track person.email) {
          <li class="flex items-center gap-3">
            <mimi-avatar aria-hidden="true">
              <mimi-avatar-fallback>{{ person.initials }}</mimi-avatar-fallback>
            </mimi-avatar>
            <span class="flex min-w-0 flex-1 flex-col">
              <span class="truncate font-medium">{{ person.name }}</span>
              <span class="truncate text-xs text-muted-foreground">{{ person.email }}</span>
            </span>
            <mimi-select class="w-32" [aria-label]="t.roleOf(person.name)" [value]="person.role">
              @for (role of t.roles; track role) {
                <mimi-option [value]="$index">{{ role }}</mimi-option>
              }
            </mimi-select>
          </li>
        }
      </ul>
    </app-sample>

    <app-sample [label]="t.first" [uses]="t.firstUses">
      <mimi-empty class="flex-1">
        <span mimiEmptyIcon><svg sampleIcon="plus"></svg></span>
        <h3 mimiEmptyTitle>{{ t.first }}</h3>
        <p mimiEmptyDescription>{{ t.firstText }}</p>
        <div mimiEmptyActions>
          <button mimiBtn type="button">{{ t.newProject }}</button>
        </div>
      </mimi-empty>
    </app-sample>
  `,
  host: { class: 'flex min-w-0 flex-col gap-5 [&>:last-child]:flex-1' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Screens1 {
  protected readonly t = injectSampleText(SCREENS_TEXT);
}
