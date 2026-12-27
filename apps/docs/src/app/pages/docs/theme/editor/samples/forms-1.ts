import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MimiButton } from '@/components/ui/button';
import { MimiCheckbox } from '@/components/ui/checkbox';
import { MimiEmptyImports } from '@/components/ui/empty';
import { MimiFormFieldImports } from '@/components/ui/form-field';
import { MimiInput } from '@/components/ui/input';
import { MimiInputOtp } from '@/components/ui/input-otp';
import { MimiPassword } from '@/components/ui/password';
import { MimiSeparator } from '@/components/ui/separator';
import { FORMS_TEXT } from './forms.text';
import { Sample, SampleAlert, SampleIcon, injectSampleText } from './sample-ui';

/** «Formularios y datos», columna 1: entrar, crear la cuenta, el código y el correo enviado. */
@Component({
  selector: 'app-forms-1',
  imports: [
    MimiButton,
    MimiCheckbox,
    MimiEmptyImports,
    MimiFormFieldImports,
    MimiInput,
    MimiInputOtp,
    MimiPassword,
    MimiSeparator,
    Sample,
    SampleAlert,
    SampleIcon,
  ],
  template: `
    <app-sample [heading]="t.signIn" [uses]="t.signInUses">
      <div class="grid grid-cols-2 gap-2.5">
        <button mimiBtn type="button" variant="outline" tone="secondary">Google</button>
        <button mimiBtn type="button" variant="outline" tone="secondary">GitHub</button>
      </div>
      <div class="flex items-center gap-3 text-xs text-muted-foreground">
        <mimi-separator class="w-auto flex-1" />
        {{ t.orEmail }}
        <mimi-separator class="w-auto flex-1" />
      </div>
      <mimi-form-field [label]="t.email">
        <input mimiInput type="email" autocomplete="off" value="laura@ejemplo.com" />
      </mimi-form-field>
      <mimi-form-field class="relative" [label]="t.password">
        <button
          type="button"
          class="absolute top-0 right-0 cursor-pointer rounded-sm text-[0.8125rem] font-medium text-muted-foreground underline underline-offset-3 hover:text-foreground focus-visible:outline-[length:calc(var(--mimi-focus-ring-width,3px)_-_1px)] focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {{ t.forgot }}
        </button>
        <mimi-password>
          <input mimiInput type="password" autocomplete="off" value="ejemplo-1" />
        </mimi-password>
      </mimi-form-field>
      <mimi-checkbox [checked]="true">{{ t.remember }}</mimi-checkbox>
      <button mimiBtn type="button">{{ t.enter }}</button>
    </app-sample>

    <app-sample [heading]="t.signUp" [uses]="t.signUpUses">
      <app-sample-alert tone="danger" [heading]="t.summary" [text]="t.summaryText" />
      <mimi-form-field [label]="t.name">
        <input mimiInput autocomplete="off" value="Laura" />
      </mimi-form-field>
      <mimi-form-field [label]="t.email">
        <input mimiInput type="email" autocomplete="off" value="laura@" [showError]="true" />
        <mimi-form-error>{{ t.emailError }}</mimi-form-error>
      </mimi-form-field>
      <mimi-form-field [label]="t.password">
        <mimi-password meter [rules]="rules">
          <input mimiInput type="password" autocomplete="off" value="abc" [showError]="true" />
        </mimi-password>
        <mimi-form-error>{{ t.passwordError }}</mimi-form-error>
      </mimi-form-field>
      <button mimiBtn type="button" disabled>{{ t.createAccount }}</button>
    </app-sample>

    <app-sample [heading]="t.code" [text]="t.codeText" uses="Input OTP">
      <mimi-input-otp [aria-label]="t.code" value="4320" />
      <div class="flex flex-col gap-1.5">
        <mimi-input-otp
          [aria-label]="t.codeBad"
          aria-describedby="editor-code-error"
          value="123456"
          invalid
          touched
        />
        <p id="editor-code-error" class="text-sm text-destructive-soft-foreground">
          {{ t.codeError }}
        </p>
      </div>
    </app-sample>

    <app-sample [label]="t.mail" uses="Empty · Button">
      <mimi-empty class="flex-1">
        <span mimiEmptyIcon class="bg-success-soft text-success-soft-foreground">
          <svg sampleIcon="mail"></svg>
        </span>
        <h3 mimiEmptyTitle>{{ t.mail }}</h3>
        <p mimiEmptyDescription>{{ t.mailText }}</p>
        <div mimiEmptyActions>
          <button mimiBtn type="button" variant="outline">{{ t.resend }}</button>
        </div>
      </mimi-empty>
    </app-sample>
  `,
  host: { class: 'flex min-w-0 flex-col gap-5 [&>:last-child]:flex-1' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Forms1 {
  protected readonly t = injectSampleText(FORMS_TEXT);
  protected readonly rules = [
    { label: this.t.rule, test: (value: string) => value.length >= 8 },
  ] as const;
}
