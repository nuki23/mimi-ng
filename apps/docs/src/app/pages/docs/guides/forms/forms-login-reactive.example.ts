import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MimiButton } from '@/components/ui/button';
import { MimiFormField } from '@/components/ui/form-field';
import { MimiInput } from '@/components/ui/input';
import { MimiPassword } from '@/components/ui/password';

@Component({
  selector: 'app-forms-login-reactive-example',
  imports: [ReactiveFormsModule, MimiButton, MimiFormField, MimiInput, MimiPassword],
  template: `
    <form class="flex w-full max-w-sm flex-col gap-4" [formGroup]="login" (ngSubmit)="signIn()">
      <!-- Los mensajes de required y email salen de provideMimiErrorMessages. -->
      <mimi-form-field label="Correo">
        <input mimiInput type="email" autocomplete="email" formControlName="email" />
      </mimi-form-field>
      <mimi-form-field label="Contraseña">
        <mimi-password>
          <input
            mimiInput
            type="password"
            autocomplete="current-password"
            formControlName="password"
          />
        </mimi-password>
      </mimi-form-field>
      <button mimiBtn type="submit">Entrar</button>
      <p role="status" class="text-sm text-muted-foreground">{{ status() }}</p>
    </form>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FormsLoginReactiveExample {
  protected readonly login = new FormGroup({
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),
    password: new FormControl('', { nonNullable: true, validators: Validators.required }),
  });
  protected readonly status = signal('');

  protected signIn(): void {
    // Con errores, se marcan los campos como tocados para que se vean los mensajes.
    if (this.login.invalid) {
      this.login.markAllAsTouched();
      return this.status.set('Revisa los campos marcados.');
    }
    this.status.set('Sesión iniciada.'); // Aquí, tu llamada al servidor con getRawValue().
  }
}
