import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { MimiButton } from '@/components/ui/button';
import { MimiCalendar, type MimiDate } from '@/components/ui/calendar';
import { injectMimiConfirm } from '@/components/ui/confirm';
import { MimiDatePicker } from '@/components/ui/date-picker';
import { MimiDialogImports } from '@/components/ui/dialog';
import { MimiDropdownMenuImports } from '@/components/ui/dropdown-menu';
import { MimiFormFieldImports } from '@/components/ui/form-field';
import { MimiInput } from '@/components/ui/input';
import { MimiMenuItemsImports } from '@/components/ui/menu';
import { MimiPopoverImports } from '@/components/ui/popover';
import { MimiTooltip } from '@/components/ui/tooltip';
import { COMPONENTS_TEXT } from './components.text';
import { Sample, SampleAlert, injectSampleText, injectSampleToast } from './sample-ui';

/** «Componentes», columna 4: los avisos, lo que se abre encima de la página y las fechas. */
@Component({
  selector: 'app-components-4',
  imports: [
    MimiButton,
    MimiCalendar,
    MimiDatePicker,
    MimiDialogImports,
    MimiDropdownMenuImports,
    MimiFormFieldImports,
    MimiInput,
    MimiMenuItemsImports,
    MimiPopoverImports,
    MimiTooltip,
    Sample,
    SampleAlert,
  ],
  template: `
    <app-sample [heading]="t.alerts" [uses]="t.alertUses">
      <div class="flex flex-col gap-2.5">
        <app-sample-alert tone="info" [heading]="t.alertInfo[0]" [text]="t.alertInfo[1]" />
        <app-sample-alert tone="success" [heading]="t.alertSuccess[0]" [text]="t.alertSuccess[1]" />
        <app-sample-alert tone="warning" [heading]="t.alertWarning[0]" [text]="t.alertWarning[1]" />
        <app-sample-alert tone="danger" [heading]="t.alertDanger[0]" [text]="t.alertDanger[1]" />
      </div>
    </app-sample>

    <app-sample heading="Toast" [text]="t.toastText" uses="Toast">
      <div class="flex flex-wrap gap-2">
        <button mimiBtn type="button" variant="outline" (click)="toastOk()">{{ t.toastOk }}</button>
        <button mimiBtn type="button" variant="outline" (click)="toastBad()">
          {{ t.toastBad }}
        </button>
      </div>
    </app-sample>

    <app-sample [heading]="t.overlays" uses="Dropdown Menu · Tooltip · Popover">
      <div class="flex flex-wrap gap-2">
        <mimi-dropdown-menu [aria-label]="t.file">
          <button mimiBtn type="button" variant="outline" mimiDropdownMenuTrigger>
            {{ t.file }}
          </button>
          <ng-template mimiDropdownMenuContent>
            <mimi-menu-item shortcut="R">{{ t.rename }}</mimi-menu-item>
            <mimi-menu-item shortcut="D">{{ t.duplicate }}</mimi-menu-item>
            <mimi-menu-separator />
            <mimi-menu-item tone="danger" shortcut="⌫">{{ t.delete }}</mimi-menu-item>
          </ng-template>
        </mimi-dropdown-menu>
        <button mimiBtn type="button" variant="outline" [mimiTooltip]="t.copyLink">
          {{ t.share }}
        </button>
        <mimi-popover>
          <button mimiBtn type="button" variant="outline" mimiPopoverTrigger>
            {{ t.dimensions }}
          </button>
          <ng-template mimiPopoverContent>
            <div class="flex flex-col gap-0.5">
              <h4 mimiPopoverTitle>{{ t.dimensions }}</h4>
              <p mimiPopoverDescription>{{ t.dimensionsText }}</p>
            </div>
            <mimi-form-field [label]="t.width">
              <input mimiInput autocomplete="off" value="100 %" />
            </mimi-form-field>
          </ng-template>
        </mimi-popover>
      </div>
    </app-sample>

    <app-sample [heading]="t.dialog" [text]="t.dialogText" uses="Dialog · Confirm">
      <div class="flex flex-wrap gap-2">
        <mimi-dialog>
          <button mimiBtn type="button" variant="outline" mimiDialogTrigger>
            {{ t.editProject }}
          </button>
          <ng-template mimiDialogContent>
            <mimi-dialog-header>
              <h2 mimiDialogTitle>{{ t.editProject }}</h2>
              <p mimiDialogDescription>{{ t.editProjectText }}</p>
            </mimi-dialog-header>
            <mimi-dialog-body>
              <mimi-form-field [label]="t.name">
                <input mimiInput autocomplete="off" [value]="t.projectName" />
              </mimi-form-field>
            </mimi-dialog-body>
            <mimi-dialog-footer>
              <button mimiBtn type="button" variant="outline" mimiDialogClose>
                {{ t.cancel }}
              </button>
              <button mimiBtn type="button" mimiDialogClose>{{ t.save }}</button>
            </mimi-dialog-footer>
          </ng-template>
        </mimi-dialog>
        <button mimiBtn type="button" tone="danger" (click)="remove()">
          {{ t.deleteProject }}
        </button>
      </div>
    </app-sample>

    <app-sample heading="Date Picker" uses="Date Picker · Calendar">
      <mimi-form-field [label]="t.delivery">
        <mimi-date-picker [locale]="t.locale" [(value)]="date" />
      </mimi-form-field>
      <mimi-form-field [label]="t.birthday">
        <mimi-date-picker [locale]="t.locale" [placeholder]="t.datePlaceholder" invalid touched />
        <mimi-form-error>{{ t.dateError }}</mimi-form-error>
      </mimi-form-field>
      <mimi-calendar fill [locale]="t.locale" [(value)]="date" />
    </app-sample>
  `,
  host: { class: 'flex min-w-0 flex-col gap-5 [&>:last-child]:flex-1' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Components4 {
  protected readonly t = injectSampleText(COMPONENTS_TEXT);
  private readonly toast = injectSampleToast();
  private readonly confirm = injectMimiConfirm();
  protected readonly date = signal<MimiDate | null>('2026-12-18');

  protected toastOk(): void {
    this.toast.success(this.t.toastOk, {
      action: { label: this.t.undo, onClick: () => undefined },
    });
  }

  protected toastBad(): void {
    this.toast.error(this.t.toastBad, {
      action: { label: this.t.retry, onClick: () => undefined },
    });
  }

  protected remove(): void {
    void this.confirm({
      title: this.t.confirmTitle,
      description: this.t.confirmText,
      confirmText: this.t.delete,
      tone: 'danger',
    });
  }
}
