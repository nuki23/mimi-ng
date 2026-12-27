import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MimiAccordionImports } from '@/components/ui/accordion';
import { MimiAvatarImports } from '@/components/ui/avatar';
import { MimiButton } from '@/components/ui/button';
import { MimiCheckbox } from '@/components/ui/checkbox';
import { MimiFileUploadImports } from '@/components/ui/file-upload';
import { MimiFormFieldImports } from '@/components/ui/form-field';
import { MimiInput } from '@/components/ui/input';
import { MimiSelectImports } from '@/components/ui/select';
import { MimiStepperImports } from '@/components/ui/stepper';
import { MimiSwitch } from '@/components/ui/switch';
import { MimiTabsImports } from '@/components/ui/tabs';
import { MimiTagsInput } from '@/components/ui/tags-input';
import { FORMS_TEXT } from './forms.text';
import { Sample, injectSampleText } from './sample-ui';

/** «Formularios y datos», columna 2: el perfil, un proyecto nuevo, los avisos y las preguntas. */
@Component({
  selector: 'app-forms-2',
  imports: [
    MimiAccordionImports,
    MimiAvatarImports,
    MimiButton,
    MimiCheckbox,
    MimiFileUploadImports,
    MimiFormFieldImports,
    MimiInput,
    MimiSelectImports,
    MimiStepperImports,
    MimiSwitch,
    MimiTabsImports,
    MimiTagsInput,
    Sample,
  ],
  template: `
    <app-sample [label]="t.account" uses="Tabs · Form Field · Select · Switch">
      <mimi-tabs variant="pill" [aria-label]="t.account" value="0">
        @for (tab of t.tabs; track tab) {
          <ng-template [mimiTab]="'' + $index" [label]="tab">
            @if ($first) {
              <div class="flex flex-col gap-4">
                <div class="flex items-center gap-3">
                  <mimi-avatar aria-hidden="true">
                    <mimi-avatar-fallback>LM</mimi-avatar-fallback>
                  </mimi-avatar>
                  <button mimiBtn type="button" variant="soft" size="sm">
                    {{ t.changePhoto }}
                  </button>
                </div>
                <mimi-form-field [label]="t.name">
                  <input mimiInput autocomplete="off" value="Laura Martínez" />
                </mimi-form-field>
                <mimi-form-field [label]="t.language">
                  <mimi-select [value]="0">
                    @for (language of t.languages; track language) {
                      <mimi-option [value]="$index">{{ language }}</mimi-option>
                    }
                  </mimi-select>
                </mimi-form-field>
                @for (pref of t.prefs; track pref.title) {
                  <div class="flex items-center justify-between gap-3 text-sm">
                    <span class="flex flex-col">
                      <span class="font-medium" [id]="'editor-pref-' + $index">{{
                        pref.title
                      }}</span>
                      <span class="text-xs text-muted-foreground">{{ pref.text }}</span>
                    </span>
                    <mimi-switch [aria-labelledby]="'editor-pref-' + $index" [checked]="pref.on" />
                  </div>
                }
                <div class="flex justify-end gap-2">
                  <button mimiBtn type="button" variant="outline">{{ t.cancel }}</button>
                  <button mimiBtn type="button">{{ t.saveChanges }}</button>
                </div>
              </div>
            } @else {
              <p class="text-sm text-muted-foreground">{{ t.tabTexts[$index] }}</p>
            }
          </ng-template>
        }
      </mimi-tabs>
    </app-sample>

    <app-sample [heading]="t.project" uses="Stepper · File Upload · Tags Input">
      <mimi-stepper [aria-label]="t.project" [value]="1">
        @for (step of t.steps; track step) {
          <mimi-step [title]="step" />
        }
      </mimi-stepper>
      <mimi-file-upload multiple [heading]="t.drop" [hint]="t.dropHint" />
      <mimi-file-list [aria-label]="t.files">
        <mimi-file-item status="done" name="logo.png" [size]="240000" type="image/png" />
        <mimi-file-item
          status="error"
          name="video.mov"
          [size]="48000000"
          type="video/quicktime"
          [error]="t.tooBig"
          [retryable]="false"
        />
      </mimi-file-list>
      <mimi-tags-input [aria-label]="t.tags" [placeholder]="t.addTag" [value]="t.tagValues" />
    </app-sample>

    <app-sample [heading]="t.notices" uses="Checkbox">
      @for (row of t.noticeRows; track row.title) {
        <mimi-checkbox [checked]="row.on" [aria-describedby]="'editor-notice-' + $index">
          <span class="flex flex-col">
            <span class="font-medium">{{ row.title }}</span>
            <span class="text-xs text-muted-foreground" [id]="'editor-notice-' + $index">{{
              row.text
            }}</span>
          </span>
        </mimi-checkbox>
      }
    </app-sample>

    <app-sample [heading]="t.questions" uses="Accordion">
      <mimi-accordion value="0" [level]="4">
        @for (item of t.faq; track item.q) {
          <mimi-accordion-item [value]="'' + $index" [title]="item.q">{{
            item.a
          }}</mimi-accordion-item>
        }
      </mimi-accordion>
    </app-sample>
  `,
  host: { class: 'flex min-w-0 flex-col gap-5 [&>:last-child]:flex-1' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Forms2 {
  protected readonly t = injectSampleText(FORMS_TEXT);
}
