import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MimiButton } from '@/components/ui/button';
import { MimiCardImports } from '@/components/ui/card';
import { MimiCheckbox } from '@/components/ui/checkbox';
import { MimiFormField } from '@/components/ui/form-field';
import { MimiInput } from '@/components/ui/input';
import { MimiSwitch } from '@/components/ui/switch';
import { injectShowcaseText } from './showcase-text';

const INITIAL = { name: 'panel-ventas', email: '', weekly: true, notify: true };

/** Vitrina de la landing: un formulario real con Card, FormField, Input, Switch y Checkbox. */
@Component({
  selector: 'app-showcase-preferences',
  imports: [
    ReactiveFormsModule,
    MimiCardImports,
    MimiButton,
    MimiCheckbox,
    MimiFormField,
    MimiInput,
    MimiSwitch,
  ],
  template: `
    <form mimiCard class="flex flex-col" [formGroup]="form" (ngSubmit)="save()">
      <div mimiCardHeader>
        <h3 mimiCardTitle class="font-bold">{{ t.title }}</h3>
        <p mimiCardDescription>{{ t.description }}</p>
      </div>
      <div mimiCardContent class="flex flex-col gap-4">
        <mimi-form-field [label]="t.name">
          <input mimiInput formControlName="name" />
        </mimi-form-field>

        <mimi-form-field [label]="t.email">
          <div class="flex gap-2">
            <input
              mimiInput
              type="email"
              [placeholder]="t.placeholder"
              class="min-w-0 flex-1"
              formControlName="email"
            />
            <button mimiBtn type="button" tone="secondary" (click)="verify()">
              {{ t.verify }}
            </button>
          </div>
        </mimi-form-field>

        <div class="flex items-center justify-between gap-4 rounded-lg border px-3.5 py-3">
          <div class="flex flex-col">
            <span class="text-sm font-medium">{{ t.weekly }}</span>
            <span class="text-[13px] text-muted-foreground">
              {{ t.weeklyHint }}
            </span>
          </div>
          <mimi-switch [aria-label]="t.weekly" formControlName="weekly" />
        </div>

        <mimi-checkbox formControlName="notify">
          {{ t.notify }}
        </mimi-checkbox>
      </div>

      <div mimiCardFooter class="flex-wrap">
        <p aria-live="polite" class="mr-auto text-sm text-muted-foreground">{{ status() }}</p>
        <button mimiBtn type="button" variant="outline" (click)="cancel()">{{ t.cancel }}</button>
        <button mimiBtn type="submit">{{ t.save }}</button>
      </div>
    </form>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ShowcasePreferences {
  protected readonly t = injectShowcaseText().preferences;
  private readonly initial = { ...INITIAL, name: this.t.nameValue };
  protected readonly form = new FormGroup({
    name: new FormControl(this.initial.name, {
      nonNullable: true,
      validators: Validators.required,
    }),
    email: new FormControl(INITIAL.email, {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),
    weekly: new FormControl(INITIAL.weekly, { nonNullable: true }),
    notify: new FormControl(INITIAL.notify, { nonNullable: true }),
  });

  /** Aviso del último botón pulsado (región aria-live). */
  protected readonly status = signal('');

  protected verify(): void {
    const email = this.form.controls.email;
    email.markAsTouched();
    this.status.set(email.valid ? this.t.valid : '');
  }

  protected save(): void {
    this.form.markAllAsTouched();
    this.status.set(this.form.valid ? this.t.saved : '');
  }

  protected cancel(): void {
    this.form.reset(this.initial);
    this.status.set('');
  }
}
