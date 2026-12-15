import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormArray, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MimiButton } from '@/components/ui/button';
import { MimiFormField } from '@/components/ui/form-field';
import { MimiInput } from '@/components/ui/input';

/** Un correo de la lista, con sus reglas. */
const person = () =>
  new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] });

@Component({
  selector: 'app-forms-team-reactive-example',
  imports: [ReactiveFormsModule, MimiButton, MimiFormField, MimiInput],
  template: `
    <form class="flex w-full max-w-sm flex-col gap-4" [formGroup]="team" (ngSubmit)="invite()">
      <div class="flex flex-col gap-4" formArrayName="people">
        @for (control of people.controls; track control; let i = $index) {
          <div class="flex items-end gap-2">
            <mimi-form-field class="flex-1" [label]="'Correo ' + (i + 1)">
              <input mimiInput type="email" [formControlName]="i" />
            </mimi-form-field>
            <button
              mimiBtn
              variant="ghost"
              size="icon"
              type="button"
              [attr.aria-label]="'Quitar el correo ' + (i + 1)"
              [disabled]="people.length === 1"
              (click)="people.removeAt(i)"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
          </div>
        }
      </div>
      <div class="flex gap-2">
        <button mimiBtn variant="outline" type="button" (click)="people.push(person())">
          Agregar persona
        </button>
        <button mimiBtn type="submit">Invitar</button>
      </div>
      <p role="status" class="text-sm text-muted-foreground">{{ status() }}</p>
    </form>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FormsTeamReactiveExample {
  protected readonly person = person;
  protected readonly team = new FormGroup({ people: new FormArray([person()]) });
  protected readonly people = this.team.controls.people;
  protected readonly status = signal('');

  protected invite(): void {
    if (this.team.invalid) {
      this.team.markAllAsTouched();
      return this.status.set('Revisa los campos marcados.');
    }
    this.status.set('Invitaciones enviadas.');
  }
}
