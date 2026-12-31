import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MimiDialogImports } from '@/components/ui/dialog';

// Tu componente: lo que va dentro del diálogo.
@Component({
  selector: 'app-invite-form',
  imports: [MimiDialogImports],
  template: `<h2 mimiDialogTitle>Invitar</h2>`,
})
class InviteForm {}

@Component({
  imports: [MimiDialogImports, InviteForm],
  template: `
    <mimi-dialog [open]="true">
      <ng-template mimiDialogContent><app-invite-form /></ng-template>
    </mimi-dialog>
  `,
})
class Host {}

it('muestra el formulario', async () => {
  const fixture = TestBed.createComponent(Host);
  await fixture.whenStable();
  const dialog = document.querySelector('[role="dialog"]');
  expect(dialog?.textContent).toContain('Invitar');
});
