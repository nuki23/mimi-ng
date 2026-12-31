/**
 * Los códigos de la guía «Pruebas» (0.13.0, F 7.10). Cada uno es el texto de un archivo de
 * `testing/` que corre con las pruebas del sitio; `testing-guide.spec.ts` comprueba que son iguales.
 * No se importan como texto: TypeScript metería los `.spec.ts` en el build del sitio.
 */
export const TESTING_SETUP = `// src/test-setup.ts
Element.prototype.scrollIntoView ??= () => undefined;`;

export const TESTING_SETUP_ANGULAR = `// angular.json
"test": {
  "builder": "@angular/build:unit-test",
  "options": { "setupFiles": ["src/test-setup.ts"] }
}`;

export const TESTING_SELECT = `import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MimiSelectImports } from '@/components/ui/select';

@Component({
  selector: 'app-country',
  imports: [MimiSelectImports],
  template: \`
    <mimi-select aria-label="País" [(value)]="country">
      <mimi-option value="CO">Colombia</mimi-option>
      <mimi-option value="MX">México</mimi-option>
    </mimi-select>
  \`,
})
class Country {
  readonly country = signal<string | null>(null);
}

it('elige un país', async () => {
  const fixture = TestBed.createComponent(Country);
  await fixture.whenStable();
  const root = fixture.nativeElement as HTMLElement;
  root.querySelector<HTMLElement>('[role="combobox"]')!.click();
  // El panel está al final del <body>, no dentro del componente.
  const option = await vi.waitFor(() => {
    const options = [...document.querySelectorAll<HTMLElement>('[role="option"]')];
    return options.find((o) => o.textContent?.includes('México')) ?? expect.fail('sin abrir');
  });
  option.click();
  await fixture.whenStable();
  expect(fixture.componentInstance.country()).toBe('MX');
});`;

export const TESTING_CONFIRM = `import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { injectMimiConfirm } from '@/components/ui/confirm';

@Component({
  selector: 'app-delete',
  template: \`<button (click)="remove()">Borrar el proyecto</button>\`,
})
class Delete {
  private readonly confirm = injectMimiConfirm();
  readonly deleted = signal(false);

  async remove(): Promise<void> {
    const yes = await this.confirm({ title: '¿Borrar el proyecto?', confirmText: 'Borrar' });
    if (yes) this.deleted.set(true);
  }
}

it('borra cuando se confirma', async () => {
  const fixture = TestBed.createComponent(Delete);
  await fixture.whenStable();
  (fixture.nativeElement as HTMLElement).querySelector('button')!.click();
  const accept = await vi.waitFor(() => {
    const buttons = [...document.querySelectorAll<HTMLElement>('[role="alertdialog"] button')];
    return buttons.find((b) => b.textContent?.trim() === 'Borrar') ?? expect.fail('sin abrir');
  });
  accept.click();
  // La respuesta llega cuando el diálogo termina de cerrarse: whenStable() no la espera.
  await vi.waitFor(() => expect(fixture.componentInstance.deleted()).toBe(true));
});`;

export const TESTING_DIALOG = `import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MimiDialogImports } from '@/components/ui/dialog';

// Tu componente: lo que va dentro del diálogo.
@Component({
  selector: 'app-invite-form',
  imports: [MimiDialogImports],
  template: \`<h2 mimiDialogTitle>Invitar</h2>\`,
})
class InviteForm {}

@Component({
  imports: [MimiDialogImports, InviteForm],
  template: \`
    <mimi-dialog [open]="true">
      <ng-template mimiDialogContent><app-invite-form /></ng-template>
    </mimi-dialog>
  \`,
})
class Host {}

it('muestra el formulario', async () => {
  const fixture = TestBed.createComponent(Host);
  await fixture.whenStable();
  const dialog = document.querySelector('[role="dialog"]');
  expect(dialog?.textContent).toContain('Invitar');
});`;
