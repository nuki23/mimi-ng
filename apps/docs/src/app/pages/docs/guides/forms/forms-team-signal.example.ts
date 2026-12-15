import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { applyEach, email, form, FormField, required, submit } from '@angular/forms/signals';
import { MimiButton } from '@/components/ui/button';
import { MimiFormField } from '@/components/ui/form-field';
import { MimiInput } from '@/components/ui/input';

@Component({
  selector: 'app-forms-team-signal-example',
  imports: [FormField, MimiButton, MimiFormField, MimiInput],
  template: `
    <form novalidate class="flex w-full max-w-sm flex-col gap-4" (submit)="invite($event)">
      @for (person of team.people; track person; let i = $index) {
        <div class="flex items-end gap-2">
          <mimi-form-field class="flex-1" [label]="'Correo ' + (i + 1)">
            <input mimiInput type="email" [formField]="person.email" />
          </mimi-form-field>
          <button
            mimiBtn
            variant="ghost"
            size="icon"
            type="button"
            [attr.aria-label]="'Quitar el correo ' + (i + 1)"
            [disabled]="team.people.length === 1"
            (click)="remove(i)"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>
      }
      <div class="flex gap-2">
        <button mimiBtn variant="outline" type="button" (click)="add()">Agregar persona</button>
        <button mimiBtn type="submit">Invitar</button>
      </div>
      <p role="status" class="text-sm text-muted-foreground">{{ status() }}</p>
    </form>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FormsTeamSignalExample {
  private readonly data = signal({ people: [{ email: '' }] });
  protected readonly team = form(this.data, (p) => {
    // Las reglas de cada ítem de la lista, también de los que se agreguen después.
    applyEach(p.people, (person) => {
      required(person.email, { message: 'Escribe un correo.' });
      email(person.email, { message: 'Ese correo no es válido.' });
    });
  });
  protected readonly status = signal('');

  protected add(): void {
    this.data.update(({ people }) => ({ people: [...people, { email: '' }] }));
  }
  protected remove(index: number): void {
    this.data.update(({ people }) => ({ people: people.filter((_, i) => i !== index) }));
  }
  protected invite(event: Event): void {
    event.preventDefault();
    submit(this.team, {
      action: async () => this.status.set('Invitaciones enviadas.'),
      onInvalid: () => this.status.set('Revisa los campos marcados.'),
    });
  }
}
