import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  type ValidatorFn,
  Validators,
} from '@angular/forms';
import { MimiButton } from '@/components/ui/button';
import { MimiFormField } from '@/components/ui/form-field';
import { MimiInput } from '@/components/ui/input';

/** En el campo que repite: su error lleva el mensaje, y Form Field lo muestra. */
const matchesPassword: ValidatorFn = (control) =>
  control.value === control.parent?.get('password')?.value
    ? null
    : { mismatch: { message: 'Las contraseñas no coinciden.' } };

@Component({
  selector: 'app-forms-signup-reactive-example',
  imports: [ReactiveFormsModule, MimiButton, MimiFormField, MimiInput],
  template: `
    <form class="flex w-full max-w-sm flex-col gap-4" [formGroup]="signup" (ngSubmit)="create()">
      <mimi-form-field label="Correo">
        <input mimiInput type="email" autocomplete="email" formControlName="email" />
      </mimi-form-field>
      <mimi-form-field label="Contraseña" hint="Al menos 8 caracteres.">
        <input mimiInput type="password" autocomplete="new-password" formControlName="password" />
      </mimi-form-field>
      <mimi-form-field label="Repite la contraseña">
        <input mimiInput type="password" autocomplete="new-password" formControlName="confirm" />
      </mimi-form-field>
      <button mimiBtn type="submit">Crear cuenta</button>
      <p role="status" class="text-sm text-muted-foreground">{{ status() }}</p>
    </form>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FormsSignupReactiveExample {
  protected readonly signup = new FormGroup({
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),
    password: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(8)],
    }),
    confirm: new FormControl('', { nonNullable: true, validators: matchesPassword }),
  });
  protected readonly status = signal('');

  constructor() {
    // Si cambia la contraseña, el campo que la repite se vuelve a validar.
    this.signup.controls.password.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe(() => this.signup.controls.confirm.updateValueAndValidity());
  }

  protected create(): void {
    if (this.signup.invalid) {
      this.signup.markAllAsTouched();
      return this.status.set('Revisa los campos marcados.');
    }
    this.status.set('Cuenta creada.');
  }
}
