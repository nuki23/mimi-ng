import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { injectMimiConfirm } from '@/components/ui/confirm';

@Component({
  selector: 'app-delete',
  template: `<button (click)="remove()">Borrar el proyecto</button>`,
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
});
