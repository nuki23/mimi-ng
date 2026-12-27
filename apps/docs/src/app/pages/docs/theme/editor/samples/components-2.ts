import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { MimiButton } from '@/components/ui/button';
import { MimiFormFieldImports } from '@/components/ui/form-field';
import { MimiInput } from '@/components/ui/input';
import { MimiSelectImports } from '@/components/ui/select';
import { MimiSheetImports } from '@/components/ui/sheet';
import { MimiTextarea } from '@/components/ui/textarea';
import { ForceState } from '../../../states/state-forcer';
import { COMPONENTS_TEXT } from './components.text';
import { Sample, SampleIcon, type SampleIconName, injectSampleText } from './sample-ui';

const ICONS: readonly (keyof (typeof COMPONENTS_TEXT)['es']['icons'] & SampleIconName)[] = [
  'copy',
  'info',
  'trash',
  'share',
  'archive',
  'more',
  'reload',
  'plus',
  'minus',
  'back',
  'forward',
  'check',
  'down',
  'next',
  'search',
  'settings',
];

/** «Componentes», columna 2: los botones con ícono, los campos de texto, las listas y la hoja. */
@Component({
  selector: 'app-components-2',
  imports: [
    ForceState,
    MimiButton,
    MimiFormFieldImports,
    MimiInput,
    MimiSelectImports,
    MimiSheetImports,
    MimiTextarea,
    Sample,
    SampleIcon,
  ],
  template: `
    <app-sample [label]="t.iconsLabel" uses='Button size="icon" · Lucide'>
      <div class="flex flex-wrap gap-2">
        @for (icon of icons; track icon) {
          <button
            mimiBtn
            type="button"
            size="icon"
            variant="outline"
            [attr.aria-label]="t.icons[icon]"
          >
            <svg [sampleIcon]="icon"></svg>
          </button>
        }
      </div>
    </app-sample>

    <app-sample [heading]="t.fields" uses="Form Field · Input">
      <mimi-form-field [label]="t.name">
        <input mimiInput autocomplete="off" value="Laura Martínez" />
      </mimi-form-field>
      <mimi-form-field [label]="t.email" [hint]="t.emailHint">
        <input
          mimiInput
          type="email"
          autocomplete="off"
          value="laura@ejemplo.com"
          data-force="focus"
        />
      </mimi-form-field>
      <mimi-form-field [label]="t.phone">
        <input mimiInput type="tel" autocomplete="off" value="300 12" [showError]="true" />
        <mimi-form-error>{{ t.phoneError }}</mimi-form-error>
      </mimi-form-field>
      <mimi-form-field [label]="t.zip">
        <input mimiInput value="110111" disabled />
      </mimi-form-field>
      <mimi-form-field [label]="t.searchLabel">
        <input
          mimiInput
          type="search"
          autocomplete="off"
          [attr.placeholder]="t.searchPlaceholder"
        />
      </mimi-form-field>
    </app-sample>

    <app-sample heading="Textarea" uses="Form Field · Textarea">
      <mimi-form-field [label]="t.message" [hint]="message().length + ' / 200'">
        <textarea
          #area
          mimiTextarea
          rows="3"
          maxlength="200"
          [value]="message()"
          (input)="message.set(area.value)"
        ></textarea>
      </mimi-form-field>
      <mimi-form-field [label]="t.description">
        <textarea
          mimiTextarea
          rows="2"
          [attr.placeholder]="t.descriptionPlaceholder"
          [showError]="true"
        ></textarea>
        <mimi-form-error>{{ t.required }}</mimi-form-error>
      </mimi-form-field>
    </app-sample>

    <app-sample heading="Select" uses="Form Field · Select">
      <mimi-form-field [label]="t.country">
        <mimi-select [(value)]="country">
          @for (name of t.countries; track name) {
            <mimi-option [value]="$index">{{ name }}</mimi-option>
          }
        </mimi-select>
      </mimi-form-field>
      <mimi-form-field
        [label]="t.city"
        appForceState="focus"
        target='button[role="combobox"]'
        [focusAttr]="selectFocus"
      >
        <mimi-select [(value)]="city">
          @for (name of t.cities; track name) {
            <mimi-option [value]="$index">{{ name }}</mimi-option>
          }
          <mimi-option [value]="-1" disabled>{{ t.cityOff }}</mimi-option>
        </mimi-select>
      </mimi-form-field>
      <mimi-form-field [label]="t.planLabel">
        <mimi-select [placeholder]="t.planPlaceholder" invalid touched>
          @for (name of t.plans; track name) {
            <mimi-option [value]="$index">{{ name }}</mimi-option>
          }
        </mimi-select>
        <mimi-form-error>{{ t.planError }}</mimi-form-error>
      </mimi-form-field>
    </app-sample>

    <app-sample heading="Sheet" [text]="t.filtersText" uses="Sheet · Form Field · Select">
      <mimi-sheet>
        <button mimiBtn type="button" variant="outline" class="self-start" mimiSheetTrigger>
          {{ t.openFilters }}
        </button>
        <ng-template mimiSheetContent>
          <header mimiSheetHeader>
            <h2 mimiSheetTitle>{{ t.filters }}</h2>
            <p mimiSheetDescription>{{ t.filtersText }}</p>
          </header>
          <div mimiSheetBody>
            <mimi-form-field [label]="t.status">
              <mimi-select [value]="0">
                @for (name of t.statuses; track name) {
                  <mimi-option [value]="$index">{{ name }}</mimi-option>
                }
              </mimi-select>
            </mimi-form-field>
            <mimi-form-field [label]="t.date">
              <mimi-select [value]="0">
                @for (name of t.dates; track name) {
                  <mimi-option [value]="$index">{{ name }}</mimi-option>
                }
              </mimi-select>
            </mimi-form-field>
          </div>
          <footer mimiSheetFooter>
            <button mimiBtn type="button" variant="outline" mimiSheetClose>{{ t.cancel }}</button>
            <button mimiBtn type="button" mimiSheetClose>{{ t.apply }}</button>
          </footer>
        </ng-template>
      </mimi-sheet>
    </app-sample>
  `,
  host: { class: 'flex min-w-0 flex-col gap-5 [&>:last-child]:flex-1' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Components2 {
  protected readonly t = injectSampleText(COMPONENTS_TEXT);
  protected readonly icons = ICONS;
  protected readonly message = signal(this.t.messageValue);
  protected readonly country = signal<unknown>(0);
  protected readonly city = signal<unknown>(0);
  /** El atributo que Select pone él mismo cuando tiene el foco del teclado. */
  protected readonly selectFocus = { selector: 'mimi-select > div', name: 'data-focus-visible' };
}
