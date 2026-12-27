import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { MimiBadge } from '@/components/ui/badge';
import { MimiButton } from '@/components/ui/button';
import { MimiEmptyImports } from '@/components/ui/empty';
import { MimiFormFieldImports } from '@/components/ui/form-field';
import { MimiInput } from '@/components/ui/input';
import { MimiProgress } from '@/components/ui/progress';
import { MimiSelectImports } from '@/components/ui/select';
import { MimiSlider, type MimiSliderValue } from '@/components/ui/slider';
import { SCREENS_TEXT } from './screens.text';
import { Sample, SampleAlert, SampleIcon, injectSampleText } from './sample-ui';

/** «Pantallas», columna 2: los pagos, el saldo, el uso del plan y un error de carga. */
@Component({
  selector: 'app-screens-2',
  imports: [
    MimiBadge,
    MimiButton,
    MimiEmptyImports,
    MimiFormFieldImports,
    MimiInput,
    MimiProgress,
    MimiSelectImports,
    MimiSlider,
    Sample,
    SampleAlert,
    SampleIcon,
  ],
  template: `
    <app-sample [heading]="t.payments" [text]="t.paymentsText" [uses]="t.paymentsUses">
      <mimi-form-field [label]="t.currency">
        <mimi-select [value]="0">
          @for (name of t.currencies; track name) {
            <mimi-option [value]="$index">{{ name }}</mimi-option>
          }
        </mimi-select>
      </mimi-form-field>
      <div class="flex flex-col gap-3 text-sm">
        <div class="flex justify-between gap-2">
          <span id="editor-minimum" class="font-medium">{{ t.minimum }}</span>
          <span class="font-semibold tabular-nums">{{ t.money(amount()) }}</span>
        </div>
        <mimi-slider
          aria-labelledby="editor-minimum"
          [min]="50000"
          [max]="1000000"
          [step]="50000"
          [format]="t.money"
          [value]="minimum()"
          (valueChange)="minimum.set($event)"
        />
        <div class="flex justify-between text-xs text-muted-foreground tabular-nums">
          <span>{{ t.money(50000) }}</span>
          <span>{{ t.money(1000000) }}</span>
        </div>
      </div>
      <mimi-form-field [label]="t.account">
        <input
          mimiInput
          inputmode="numeric"
          autocomplete="off"
          value="0123 45"
          [showError]="true"
        />
        <mimi-form-error>{{ t.accountError }}</mimi-form-error>
      </mimi-form-field>
      <button mimiBtn type="button">{{ t.save }}</button>
    </app-sample>

    <app-sample [heading]="t.balance" uses="Card · Badge">
      <p class="text-3xl font-bold tabular-nums">{{ t.money(0) }}</p>
      <span mimiBadge variant="soft" tone="warning" class="self-start">{{ t.balancePending }}</span>
      <dl class="flex flex-col text-sm">
        @for (row of t.balanceRows; track row) {
          <div
            class="flex justify-between gap-2 py-2 not-first:border-t-[length:var(--mimi-border-width,1px)]"
            [class.font-semibold]="$last"
          >
            <dt [class.text-muted-foreground]="!$last">{{ row }}</dt>
            <dd class="tabular-nums">{{ t.money(0) }}</dd>
          </div>
        }
      </dl>
    </app-sample>

    <app-sample [heading]="t.usage" [uses]="t.usageUses">
      @for (row of t.usageRows; track row.name) {
        <div class="flex flex-col gap-1.5 text-sm">
          <div class="flex justify-between gap-2">
            <span class="font-medium">{{ row.name }}</span>
            <span
              class="tabular-nums"
              [class.text-warning-soft-foreground]="row.tone === 'warning'"
              >{{ row.value }}</span
            >
          </div>
          <mimi-progress [aria-label]="row.name" [value]="row.percent" [tone]="row.tone" />
        </div>
      }
      <app-sample-alert tone="warning" [text]="t.usageAlert" />
      <button mimiBtn type="button">{{ t.upgrade }}</button>
    </app-sample>

    <app-sample [label]="t.failed" uses="Empty · Button">
      <mimi-empty class="flex-1">
        <span mimiEmptyIcon class="bg-destructive-soft text-destructive-soft-foreground">
          <svg sampleIcon="cloud"></svg>
        </span>
        <h3 mimiEmptyTitle>{{ t.failed }}</h3>
        <p mimiEmptyDescription>{{ t.failedText }}</p>
        <div mimiEmptyActions>
          <button mimiBtn type="button">{{ t.retry }}</button>
          <button mimiBtn type="button" variant="outline">{{ t.status }}</button>
        </div>
      </mimi-empty>
    </app-sample>
  `,
  host: { class: 'flex min-w-0 flex-col gap-5 [&>:last-child]:flex-1' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Screens2 {
  protected readonly t = injectSampleText(SCREENS_TEXT);
  protected readonly minimum = signal<MimiSliderValue>(250_000);
  protected readonly amount = () => Number(this.minimum());
}
