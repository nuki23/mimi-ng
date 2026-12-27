import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { MimiAccordionImports } from '@/components/ui/accordion';
import { MimiButton } from '@/components/ui/button';
import { MimiCheckbox } from '@/components/ui/checkbox';
import { MimiFormFieldImports } from '@/components/ui/form-field';
import { injectMimiLoading } from '@/components/ui/loading';
import { MimiNumberInput } from '@/components/ui/number-input';
import { MimiProgress } from '@/components/ui/progress';
import { MimiRadioGroupImports } from '@/components/ui/radio-group';
import { MimiSkeleton } from '@/components/ui/skeleton';
import { MimiSlider } from '@/components/ui/slider';
import { MimiStepperImports } from '@/components/ui/stepper';
import { MimiSwitch } from '@/components/ui/switch';
import { MimiTabsImports } from '@/components/ui/tabs';
import { MimiToggleGroupImports } from '@/components/ui/toggle-group';
import { COMPONENTS_TEXT } from './components.text';
import { Sample, injectSampleText } from './sample-ui';

/** «Componentes», columna 3: elegir, medir, cambiar de vista y mostrar el avance. */
@Component({
  selector: 'app-components-3',
  imports: [
    MimiAccordionImports,
    MimiButton,
    MimiCheckbox,
    MimiFormFieldImports,
    MimiNumberInput,
    MimiProgress,
    MimiRadioGroupImports,
    MimiSkeleton,
    MimiSlider,
    MimiStepperImports,
    MimiSwitch,
    MimiTabsImports,
    MimiToggleGroupImports,
    Sample,
  ],
  template: `
    <app-sample [heading]="t.checks" uses="Checkbox · Radio Group · Switch">
      <div class="flex flex-wrap gap-x-4 gap-y-2">
        <mimi-checkbox [checked]="true">{{ t.accept }}</mimi-checkbox>
        <mimi-checkbox>{{ t.newsletter }}</mimi-checkbox>
        <mimi-checkbox [checked]="true" disabled>{{ t.fixed }}</mimi-checkbox>
      </div>
      <mimi-radio-group [aria-label]="t.billing" orientation="horizontal" value="month">
        <mimi-radio-group-item value="month">{{ t.monthly }}</mimi-radio-group-item>
        <mimi-radio-group-item value="year">{{ t.yearly }}</mimi-radio-group-item>
      </mimi-radio-group>
      <div class="flex flex-wrap gap-x-4 gap-y-2">
        <mimi-switch [checked]="true">{{ t.notices }}</mimi-switch>
        <mimi-switch>{{ t.email }}</mimi-switch>
        <mimi-switch [checked]="true" disabled>{{ t.locked }}</mimi-switch>
      </div>
      <mimi-form-field>
        <mimi-checkbox invalid touched>{{ t.terms }}</mimi-checkbox>
        <mimi-form-error>{{ t.termsError }}</mimi-form-error>
      </mimi-form-field>
    </app-sample>

    <app-sample [heading]="t.numbers" uses="Slider · Number Input">
      <div class="flex flex-col gap-2">
        <div class="flex justify-between text-sm">
          <span id="sample-volume" class="font-medium">{{ t.volume }}</span>
          <span class="text-muted-foreground tabular-nums">{{ volume() }}</span>
        </div>
        <mimi-slider
          aria-labelledby="sample-volume"
          [value]="60"
          (valueChange)="volume.set($event)"
        />
      </div>
      <mimi-form-field [label]="t.quantity">
        <mimi-number-input [value]="3" [min]="0" />
      </mimi-form-field>
      <mimi-form-field [label]="t.age">
        <mimi-number-input [value]="140" invalid touched />
        <mimi-form-error>{{ t.ageError }}</mimi-form-error>
      </mimi-form-field>
    </app-sample>

    <app-sample [heading]="t.tabs" uses="Tabs · Toggle Group">
      <mimi-tabs variant="pill" [aria-label]="t.tabsPill" value="0">
        @for (tab of t.settings; track tab.label) {
          <ng-template [mimiTab]="'' + $index" [label]="tab.label">
            <p class="text-sm text-muted-foreground">{{ tab.text }}</p>
          </ng-template>
        }
      </mimi-tabs>
      <mimi-tabs [aria-label]="t.tabsLine" value="0">
        @for (tab of t.views; track tab.label) {
          <ng-template [mimiTab]="'' + $index" [label]="tab.label">
            <p class="text-sm text-muted-foreground">{{ tab.text }}</p>
          </ng-template>
        }
      </mimi-tabs>
      <mimi-toggle-group [aria-label]="t.period" value="week">
        <button mimiToggleGroupItem="day">{{ t.day }}</button>
        <button mimiToggleGroupItem="week">{{ t.week }}</button>
        <button mimiToggleGroupItem="month">{{ t.month }}</button>
      </mimi-toggle-group>
    </app-sample>

    <app-sample [heading]="t.progress" uses="Progress · Skeleton · Loading">
      <div class="flex flex-col gap-1.5 text-sm">
        <div class="flex justify-between gap-2">
          <span>{{ t.uploading }}</span>
          <span class="text-muted-foreground tabular-nums">{{ t.percent }}</span>
        </div>
        <mimi-progress [aria-label]="t.uploading" [value]="72" />
      </div>
      <div class="flex flex-col gap-1.5 text-sm">
        <div class="flex justify-between gap-2">
          <span>{{ t.backup }}</span>
          <span class="text-destructive-soft-foreground">{{ t.failed }}</span>
        </div>
        <mimi-progress [aria-label]="t.backup" tone="danger" [value]="40" />
      </div>
      <div class="flex items-center gap-3">
        <mimi-skeleton class="size-10 rounded-full" />
        <div class="flex flex-1 flex-col gap-2">
          <mimi-skeleton class="h-3 w-3/4" />
          <mimi-skeleton class="h-3 w-1/2" />
        </div>
      </div>
      <button mimiBtn type="button" variant="outline" class="self-start" (click)="load()">
        {{ t.tryLoading }}
      </button>
    </app-sample>

    <app-sample heading="Accordion" uses="Accordion">
      <mimi-accordion value="0" [level]="4">
        @for (item of t.faq; track item.q) {
          <mimi-accordion-item [value]="'' + $index" [title]="item.q">{{
            item.a
          }}</mimi-accordion-item>
        }
      </mimi-accordion>
    </app-sample>

    <app-sample heading="Stepper" [uses]="t.stepperUses">
      <mimi-stepper orientation="vertical" [aria-label]="t.stepper" [value]="1">
        @for (step of t.steps; track step.title) {
          <mimi-step [title]="step.title" [description]="step.text" [error]="step.error ?? false" />
        }
      </mimi-stepper>
    </app-sample>
  `,
  host: { class: 'flex min-w-0 flex-col gap-5 [&>:last-child]:flex-1' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Components3 {
  protected readonly t = injectSampleText(COMPONENTS_TEXT);
  private readonly loading = injectMimiLoading();
  protected readonly volume = signal<unknown>(60);

  protected load(): void {
    const ref = this.loading.show(this.t.loadingClients);
    setTimeout(() => ref.hide(), 1500);
  }
}
