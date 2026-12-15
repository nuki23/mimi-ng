import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  email,
  form,
  FormField,
  minLength,
  required,
  submit,
  validate,
} from '@angular/forms/signals';
import { MimiButton } from '@/components/ui/button';
import { MimiFormField } from '@/components/ui/form-field';
import { MimiInput } from '@/components/ui/input';

@Component({
  selector: 'app-forms-signup-signal-example',
  imports: [FormField, MimiButton, MimiFormField, MimiInput],
  template: `
    <form novalidate class="flex w-full max-w-sm flex-col gap-4" (submit)="create($event)">
      <mimi-form-field label="Correo">
        <input mimiInput type="email" autocomplete="email" [formField]="signup.email" />
      </mimi-form-field>
      <mimi-form-field label="Contraseña" hint="Al menos 8 caracteres.">
        <input
          mimiInput
          type="password"
          autocomplete="new-password"
          [formField]="signup.password"
        />
      </mimi-form-field>
      <mimi-form-field label="Repite la contraseña">
        <input mimiInput type="password" autocomplete="new-password" [formField]="signup.confirm" />
      </mimi-form-field>
      <button mimiBtn type="submit">Crear cuenta</button>
      <p role="status" class="text-sm text-muted-foreground">{{ status() }}</p>
    </form>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FormsSignupSignalExample {
  private readonly data = signal({ email: '', password: '', confirm: '' });
  protected readonly signup = form(this.data, (p) => {
    required(p.email, { message: 'Escribe tu correo.' });
    email(p.email, { message: 'Ese correo no es válido.' });
    required(p.password, { message: 'Elige una contraseña.' });
    minLength(p.password, 8, { message: 'Usa al menos 8 caracteres.' });
    // Depende de otro campo: valueOf() lo lee, y se vuelve a validar cuando cambia.
    validate(p.confirm, ({ value, valueOf }) =>
      value() === valueOf(p.password)
        ? undefined
        : { kind: 'mismatch', message: 'Las contraseñas no coinciden.' },
    );
  });
  protected readonly status = signal('');

  protected create(event: Event): void {
    event.preventDefault();
    submit(this.signup, {
      action: async () => this.status.set('Cuenta creada.'),
      onInvalid: () => this.status.set('Revisa los campos marcados.'),
    });
  }
}
