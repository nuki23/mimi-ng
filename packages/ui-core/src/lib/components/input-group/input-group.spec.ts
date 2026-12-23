import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { MimiFormField } from '@/components/ui/form-field';
import { MimiInput } from '@/components/ui/input';
import {
  MimiInputGroupImports,
  type MimiInputGroupButtonVariant,
  type MimiInputGroupTextVariant,
} from './input-group';

@Component({
  imports: [MimiInputGroupImports, MimiInput, MimiFormField, ReactiveFormsModule],
  template: `
    <form (submit)="sent = true; $event.preventDefault()">
      <div mimiInputGroup data-test="group" [size]="size()" [class]="extra()">
        <span mimiInputGroupText data-test="text" [variant]="textVariant()" [class]="extra()"
          >$</span
        >
        <input mimiInput aria-label="Precio" [formControl]="control" [readonly]="readonly()" />
        <button mimiInputGroupButton data-test="button" [variant]="variant()" [class]="extra()">
          Copiar
        </button>
        <button mimiInputGroupButton type="submit" data-test="submit">Enviar</button>
      </div>
    </form>
    <div mimiInputGroup data-test="native">
      <svg data-test="icon"></svg>
      <input mimiInput aria-label="Buscar" [disabled]="off()" />
    </div>
    <mimi-form-field label="Web">
      <div mimiInputGroup data-test="in-field">
        <span mimiInputGroupText>https://</span>
        <input mimiInput data-test="web" [formControl]="web" />
      </div>
    </mimi-form-field>
  `,
})
class Host {
  readonly size = signal<'sm' | 'md' | 'lg' | undefined>(undefined);
  readonly extra = signal('');
  readonly textVariant = signal<MimiInputGroupTextVariant>('plain');
  readonly variant = signal<MimiInputGroupButtonVariant>('soft');
  readonly readonly = signal(false);
  readonly off = signal(false);
  readonly control = new FormControl('', Validators.required);
  readonly web = new FormControl('', Validators.required);
  sent = false;
}

describe('MimiInputGroup', () => {
  async function setup() {
    const fixture = TestBed.createComponent(Host);
    document.body.append(fixture.nativeElement);
    await fixture.whenStable();
    const get = <T extends HTMLElement>(name: string) =>
      (fixture.nativeElement as HTMLElement).querySelector<T>(`[data-test="${name}"]`)!;
    return { fixture, host: fixture.componentInstance, get };
  }

  it('la caja es la de Input y el input de dentro no lleva la suya', async () => {
    const { get } = await setup();
    const classes = get('group').className;
    expect(classes).toContain('h-[var(--mimi-input-h,');
    expect(classes).toContain('mimi-light');
    expect(classes).toContain('[&_input]:border-0');
    expect(classes).toContain('[&_input]:bg-transparent!');
  });

  it('el estado sale del formulario del input: error y deshabilitado', async () => {
    const { fixture, host, get } = await setup();
    expect(get('group').hasAttribute('data-invalid')).toBe(false);
    host.control.markAsTouched();
    await fixture.whenStable();
    expect(get('group').hasAttribute('data-invalid')).toBe(true);
    host.control.disable();
    await fixture.whenStable();
    expect(get('group').hasAttribute('data-disabled')).toBe(true);
    expect(get('group').hasAttribute('data-invalid')).toBe(false);
  });

  it('`disabled` y `readonly` escritos en el input también, aunque cambien después', async () => {
    const { fixture, host, get } = await setup();
    host.off.set(true);
    host.readonly.set(true);
    await fixture.whenStable();
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(get('native').hasAttribute('data-disabled')).toBe(true);
      expect(get('group').hasAttribute('data-readonly')).toBe(true);
    });
    host.off.set(false);
    await fixture.whenStable();
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(get('native').hasAttribute('data-disabled')).toBe(false);
    });
  });

  it('un clic en el texto o en el ícono lleva al campo; en un botón, no', async () => {
    const { get } = await setup();
    const press = (name: string) =>
      get(name).dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }));
    press('button');
    expect(document.activeElement?.getAttribute('aria-label')).not.toBe('Precio');
    press('text');
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Precio');
    press('icon');
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Buscar');
  });

  it('también dentro de un contenedor enfocable (un Dialog, un panel)', async () => {
    const { fixture, get } = await setup();
    (fixture.nativeElement as HTMLElement).setAttribute('role', 'dialog');
    (fixture.nativeElement as HTMLElement).tabIndex = -1;
    get('text').dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }));
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Precio');
  });

  it('el botón no envía el formulario, salvo con type="submit"', async () => {
    const { host, get } = await setup();
    expect(get<HTMLButtonElement>('button').type).toBe('button');
    get('button').click();
    expect(host.sent).toBe(false);
    expect(get<HTMLButtonElement>('submit').type).toBe('submit');
  });

  it('las piezas con caja van pegadas al borde; el texto suelto, no', async () => {
    const { fixture, host, get } = await setup();
    expect(get('button').hasAttribute('data-piece')).toBe(true);
    expect(get('text').hasAttribute('data-piece')).toBe(false);
    host.textVariant.set('filled');
    host.variant.set('solid');
    await fixture.whenStable();
    expect(get('text').hasAttribute('data-piece')).toBe(true);
    expect(get('text').className).toContain('bg-secondary');
    expect(get('button').dataset['variant']).toBe('solid');
    expect(get('button').className).toContain('bg-[color:var(--mimi-primary-solid,');
  });

  it('`size` activa la escala del tema', async () => {
    const { fixture, host, get } = await setup();
    expect(get('group').hasAttribute('data-size')).toBe(false);
    host.size.set('lg');
    await fixture.whenStable();
    expect(get('group').dataset['size']).toBe('lg');
  });

  it('la clase del usuario gana en las tres piezas', async () => {
    const { fixture, host, get } = await setup();
    host.extra.set('h-20 rounded-none px-9');
    host.textVariant.set('filled');
    await fixture.whenStable();
    for (const name of ['group', 'text', 'button']) {
      const classes = get(name).className;
      expect(classes, name).toContain('rounded-none');
      expect(classes, name).toMatch(/(^|\s)px-9(\s|$)/);
      expect(classes, name).not.toMatch(/(^|\s)rounded-\[/);
      expect(classes, name).not.toMatch(/(^|\s)px-(3|\[)/);
    }
    expect(get('group').className).not.toContain('h-[var(--mimi-input-h');
  });

  it('Form Field encuentra el input: le pone la etiqueta y el mensaje', async () => {
    const { fixture, host, get } = await setup();
    const label = (fixture.nativeElement as HTMLElement).querySelector('label')!;
    expect(label.htmlFor).toBe(get('web').id);
    host.web.markAsTouched();
    await fixture.whenStable();
    expect(get('web').getAttribute('aria-describedby')).toBeTruthy();
    expect(get('in-field').hasAttribute('data-invalid')).toBe(true);
  });
});
