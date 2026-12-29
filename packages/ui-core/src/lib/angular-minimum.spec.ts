import { ChangeDetectionStrategy, Component, signal, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, FormsModule, NgForm, ReactiveFormsModule } from '@angular/forms';
import { MimiFormField } from '@/components/ui/form-field';
import { MimiNumberInput } from '@/components/ui/number-input';
import { MimiSelect } from '@/components/ui/select';

/**
 * Por qué el mínimo es Angular 22.3 (spec 12): lo que un control propio de Mimi necesita de Angular
 * con `ngModel` y Reactive Forms. Con la 22.2.4, todos estos casos fallan sin que Mimi pueda
 * arreglarlo. Si uno falla con una versión nueva, el problema es de Angular.
 */
const OPTIONS = [
  { label: 'Uno', value: '1' },
  { label: 'Dos', value: '2' },
];

async function settle(fixture: { whenStable(): Promise<unknown> }): Promise<void> {
  for (let i = 0; i < 3; i++) {
    await fixture.whenStable();
    await new Promise((resolve) => setTimeout(resolve));
  }
}

@Component({
  imports: [FormsModule, MimiFormField, MimiSelect],
  template: `
    <form #f="ngForm">
      <mimi-form-field label="País">
        <mimi-select name="pais" [(ngModel)]="value" required [options]="options" />
      </mimi-form-field>
    </form>
    <button id="out" type="button">x</button>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class NgModelHost {
  readonly value = signal<string | null>(null);
  readonly options = OPTIONS;
  readonly form = viewChild.required<NgForm>('f');
}

@Component({
  imports: [ReactiveFormsModule, MimiNumberInput],
  template: `<mimi-number-input aria-label="Edad" [formControl]="control" required />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class RequiredHost {
  readonly control = new FormControl<number | null>(null);
}

@Component({
  imports: [ReactiveFormsModule, MimiSelect],
  template: `
    <form [formGroup]="group">
      <mimi-select aria-label="Número" formControlName="s" [options]="options" />
    </form>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class SelectHost {
  readonly group = new FormGroup(
    { s: new FormControl<string | null>('1') },
    { updateOn: 'submit' },
  );
  readonly options = OPTIONS;
  readonly select = viewChild.required<MimiSelect<string>>(MimiSelect);
}

describe('mínimo de Angular (22.3)', () => {
  beforeEach(() => {
    TestBed.resetTestingModule();
  });

  it('ngModel: `required` como atributo valida un control propio y sale el mensaje', async () => {
    const fixture = TestBed.createComponent(NgModelHost);
    const root = fixture.nativeElement as HTMLElement;
    document.body.appendChild(root);
    await settle(fixture);
    expect(fixture.componentInstance.form().form.controls['pais'].errors).toEqual({
      required: true,
    });
    root.querySelector<HTMLElement>('mimi-select button')!.focus();
    root.querySelector<HTMLElement>('#out')!.focus();
    await settle(fixture);
    expect(root.querySelector('mimi-form-error')?.textContent?.trim()).toBeTruthy();
    root.remove();
  });

  it('Reactive Forms: `required` como atributo valida y llega a aria-required', async () => {
    const fixture = TestBed.createComponent(RequiredHost);
    await settle(fixture);
    expect(fixture.componentInstance.control.errors).toEqual({ required: true });
    const input = (fixture.nativeElement as HTMLElement).querySelector('input')!;
    expect(input.getAttribute('aria-required')).toBe('true');
  });

  it('updateOn: «submit»: el control propio no escribe hasta enviar', async () => {
    const fixture = TestBed.createComponent(SelectHost);
    const host = fixture.componentInstance;
    await settle(fixture);
    host.select().value.set('2');
    await settle(fixture);
    expect(host.group.value.s, 'antes de enviar').toBe('1');
    (fixture.nativeElement as HTMLElement)
      .querySelector('form')!
      .dispatchEvent(new Event('submit', { cancelable: true }));
    await settle(fixture);
    expect(host.group.value.s, 'después de enviar').toBe('2');
  });

  it('setValue con emitEvent: false cambia lo que se ve', async () => {
    const fixture = TestBed.createComponent(SelectHost);
    await settle(fixture);
    const button = (fixture.nativeElement as HTMLElement).querySelector('mimi-select button')!;
    expect(button.textContent?.trim()).toBe('Uno');
    fixture.componentInstance.group.controls.s.setValue('2', { emitEvent: false });
    await settle(fixture);
    expect(button.textContent?.trim()).toBe('Dos');
  });
});
