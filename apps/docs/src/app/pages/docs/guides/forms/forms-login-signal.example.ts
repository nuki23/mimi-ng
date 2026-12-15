import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { email, form, FormField, required, submit } from '@angular/forms/signals';
import { MimiButton } from '@/components/ui/button';
import { MimiFormField } from '@/components/ui/form-field';
import { MimiInput } from '@/components/ui/input';
import { MimiPassword } from '@/components/ui/password';

@Component({
  selector: 'app-forms-login-signal-example',
  imports: [FormField, MimiButton, MimiFormField, MimiInput, MimiPassword],
  template: `
    <form novalidate class="flex w-full max-w-sm flex-col gap-4" (submit)="signIn($event)">
      <mimi-form-field label="Correo">
        <input mimiInput type="email" autocomplete="email" [formField]="login.email" />
      </mimi-form-field>
      <mimi-form-field label="Contraseña">
        <mimi-password>
          <input
            mimiInput
            type="password"
            autocomplete="current-password"
            [formField]="login.password"
          />
        </mimi-password>
      </mimi-form-field>
      <button mimiBtn type="submit">Entrar</button>
      <p role="status" class="text-sm text-muted-foreground">{{ status() }}</p>
    </form>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FormsLoginSignalExample {
  private readonly data = signal({ email: '', password: '' });
  protected readonly login = form(this.data, (p) => {
    required(p.email, { message: 'Escribe tu correo.' });
    email(p.email, { message: 'Ese correo no es válido.' });
    required(p.password, { message: 'Escribe tu contraseña.' });
  });
  protected readonly status = signal('');

  protected signIn(event: Event): void {
    event.preventDefault();
    // Con errores, submit() marca los campos como tocados (se ven los mensajes) y no sigue.
    submit(this.login, {
      action: async () => this.status.set('Sesión iniciada.'), // Aquí, tu llamada al servidor.
      onInvalid: () => this.status.set('Revisa los campos marcados.'),
    });
  }
}
