import { Directionality } from '@angular/cdk/bidi';
import { Component, EventEmitter, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { disabled, form, FormField, required } from '@angular/forms/signals';
import { MimiFormField } from '@/components/ui/form-field';
import {
  MimiRadioGroupImports,
  type MimiRadioGroupOrientation,
  type MimiRadioGroupVariant,
} from './radio-group';

@Component({
  imports: [MimiRadioGroupImports],
  template: `
    <button data-test="before">Antes</button>
    <mimi-radio-group
      data-test="group"
      aria-label="Envío"
      [(value)]="value"
      [variant]="variant()"
      [orientation]="orientation()"
      [disabled]="off()"
      [readonly]="locked()"
      [class]="extra()"
    >
      <mimi-radio-group-item value="normal">
        <span mimiRadioGroupIcon><svg></svg></span>
        Normal
        <span mimiRadioGroupDescription>3 a 5 días</span>
      </mimi-radio-group-item>
      <mimi-radio-group-item value="express">Exprés</mimi-radio-group-item>
      <mimi-radio-group-item value="drone" disabled>Dron</mimi-radio-group-item>
      <mimi-radio-group-item value="pickup" [class]="itemClass()">Recoger</mimi-radio-group-item>
    </mimi-radio-group>
    <button data-test="after">Después</button>
  `,
})
class Host {
  readonly value = signal<string | null>(null);
  readonly variant = signal<MimiRadioGroupVariant>('list');
  readonly orientation = signal<MimiRadioGroupOrientation>('vertical');
  readonly off = signal(false);
  readonly locked = signal(false);
  readonly extra = signal('');
  readonly itemClass = signal('');
}

@Component({
  imports: [MimiRadioGroupImports, MimiFormField, FormsModule, ReactiveFormsModule, FormField],
  template: `
    <form [formGroup]="group">
      <mimi-form-field label="Plan">
        <mimi-radio-group data-test="reactive" formControlName="plan">
          <mimi-radio-group-item value="a">A</mimi-radio-group-item>
          <mimi-radio-group-item value="b">B</mimi-radio-group-item>
        </mimi-radio-group>
      </mimi-form-field>
    </form>
    <mimi-radio-group data-test="signal" aria-label="S" [formField]="signalForm.plan">
      <mimi-radio-group-item value="a">A</mimi-radio-group-item>
      <mimi-radio-group-item value="b">B</mimi-radio-group-item>
    </mimi-radio-group>
    <mimi-radio-group data-test="ng-model" aria-label="N" name="n" [(ngModel)]="model">
      <mimi-radio-group-item value="a">A</mimi-radio-group-item>
      <mimi-radio-group-item value="b">B</mimi-radio-group-item>
    </mimi-radio-group>
    <button data-test="out">Fuera</button>
  `,
})
class FormsHost {
  readonly group = new FormGroup({
    plan: new FormControl<string | null>(null, Validators.required),
  });
  readonly locked = signal(false);
  readonly data = signal<{ plan: string | null }>({ plan: null });
  readonly signalForm = form(this.data, (p) => {
    required(p.plan);
    disabled(p.plan, () => this.locked());
  });
  model: string | null = 'b';
}

const settle = async (fixture: { whenStable(): Promise<unknown> }) => {
  for (let i = 0; i < 3; i++) {
    await new Promise((r) => setTimeout(r));
    await fixture.whenStable();
  }
};

const KEY_CODES: Record<string, number> = {
  ArrowLeft: 37,
  ArrowUp: 38,
  ArrowRight: 39,
  ArrowDown: 40,
  ' ': 32,
};
const press = (target: Element, key: string, init: KeyboardEventInit = {}) =>
  target.dispatchEvent(
    new KeyboardEvent('keydown', {
      key,
      keyCode: KEY_CODES[key],
      bubbles: true,
      cancelable: true,
      ...init,
    } as KeyboardEventInit),
  );

describe('MimiRadioGroup (G5.11)', () => {
  async function setup(dir: 'ltr' | 'rtl' = 'ltr') {
    if (dir === 'rtl') {
      TestBed.configureTestingModule({
        providers: [
          {
            provide: Directionality,
            useValue: { value: 'rtl', valueSignal: signal('rtl'), change: new EventEmitter() },
          },
        ],
      });
    }
    const fixture = TestBed.createComponent(Host);
    document.body.appendChild(fixture.nativeElement);
    await settle(fixture);
    const root = fixture.nativeElement as HTMLElement;
    const group = root.querySelector<HTMLElement>('[data-test="group"]')!;
    const items = () => Array.from(group.querySelectorAll<HTMLElement>('mimi-radio-group-item'));
    const item = (i: number) => items()[i];
    const update = async (fn: () => void) => {
      fn();
      await settle(fixture);
    };
    return { fixture, host: fixture.componentInstance, root, group, items, item, update };
  }

  it('radiogroup con radios: aria-checked, data-state y el nombre de cada opción', async () => {
    const { group, item, update, host } = await setup();
    expect(group.getAttribute('role')).toBe('radiogroup');
    expect(group.getAttribute('aria-label')).toBe('Envío');
    expect(item(0).getAttribute('role')).toBe('radio');
    expect(item(0).getAttribute('aria-checked')).toBe('false');
    expect(item(0).dataset['state']).toBe('unchecked');
    // El nombre es el texto (no la descripción); la descripción, por aria-describedby.
    const label = document.getElementById(item(0).getAttribute('aria-labelledby')!)!;
    expect(label.textContent!.trim()).toBe('Normal');
    const description = document.getElementById(item(0).getAttribute('aria-describedby')!)!;
    expect(description.textContent).toBe('3 a 5 días');
    expect(item(1).hasAttribute('aria-describedby')).toBe(false);
    // El ícono y el círculo son decorativos.
    expect(item(0).querySelector('[data-slot="icon"]')!.getAttribute('aria-hidden')).toBe('true');
    expect(item(0).querySelector('[data-slot="indicator"]')!.getAttribute('aria-hidden')).toBe(
      'true',
    );
    await update(() => host.value.set('express'));
    expect(item(1).getAttribute('aria-checked')).toBe('true');
    expect(item(1).dataset['state']).toBe('checked');
  });

  it('una sola parada de Tab: sin elegida, la primera habilitada; con elegida, ella', async () => {
    const { item, update, host } = await setup();
    expect(item(0).tabIndex).toBe(0);
    expect([1, 2, 3].map((i) => item(i).tabIndex)).toEqual([-1, -1, -1]);
    await update(() => host.value.set('pickup'));
    expect(item(3).tabIndex).toBe(0);
    expect([0, 1, 2].map((i) => item(i).tabIndex)).toEqual([-1, -1, -1]);
  });

  it('el clic y Espacio eligen; volver a pulsar la elegida no la quita', async () => {
    const { fixture, item, host } = await setup();
    item(1).click();
    await settle(fixture);
    expect(host.value()).toBe('express');
    item(1).click();
    await settle(fixture);
    expect(host.value()).toBe('express');
    item(0).focus();
    const space = press(item(0), ' ');
    await settle(fixture);
    expect(space).toBe(false);
    expect(host.value()).toBe('normal');
  });

  it('las flechas mueven el foco y eligen, con vuelta y saltando la deshabilitada', async () => {
    const { fixture, item, host } = await setup();
    item(0).focus();
    press(item(0), 'ArrowDown');
    await settle(fixture);
    expect(document.activeElement).toBe(item(1));
    expect(host.value()).toBe('express');
    // La 3.ª está deshabilitada: se salta.
    press(item(1), 'ArrowRight');
    await settle(fixture);
    expect(document.activeElement).toBe(item(3));
    expect(host.value()).toBe('pickup');
    // Con vuelta.
    press(item(3), 'ArrowDown');
    await settle(fixture);
    expect(document.activeElement).toBe(item(0));
    press(item(0), 'ArrowUp');
    await settle(fixture);
    expect(document.activeElement).toBe(item(3));
    press(item(3), 'ArrowLeft');
    await settle(fixture);
    expect(document.activeElement).toBe(item(1));
    expect(host.value()).toBe('express');
    // Con modificadores, nada.
    press(item(1), 'ArrowDown', { shiftKey: true });
    await settle(fixture);
    expect(document.activeElement).toBe(item(1));
  });

  it('en derecha a izquierda, ← avanza y → retrocede', async () => {
    const { fixture, item } = await setup('rtl');
    item(0).focus();
    press(item(0), 'ArrowLeft');
    await settle(fixture);
    expect(document.activeElement).toBe(item(1));
    press(item(1), 'ArrowRight');
    await settle(fixture);
    expect(document.activeElement).toBe(item(0));
  });

  it('opción deshabilitada: aria-disabled, sin foco por Tab y el clic no elige', async () => {
    const { fixture, item, host } = await setup();
    expect(item(2).getAttribute('aria-disabled')).toBe('true');
    expect(item(2).hasAttribute('data-disabled')).toBe(true);
    item(2).click();
    await settle(fixture);
    expect(host.value()).toBe(null);
  });

  it('una opción deshabilitada no se enfoca ni con el clic: sin tabindex (M.45)', async () => {
    const { item, update, host } = await setup();
    expect(item(2).hasAttribute('tabindex')).toBe(false);
    expect(item(1).getAttribute('tabindex')).toBe('-1');
    await update(() => host.off.set(true));
    expect([0, 1, 2, 3].some((i) => item(i).hasAttribute('tabindex'))).toBe(false);
  });

  it('grupo deshabilitado: todas deshabilitadas, sin parada de Tab y las flechas no hacen nada', async () => {
    const { fixture, group, items, item, update, host } = await setup();
    await update(() => host.off.set(true));
    expect(group.getAttribute('aria-disabled')).toBe('true');
    expect(items().every((i) => i.getAttribute('aria-disabled') === 'true')).toBe(true);
    expect(items().every((i) => i.tabIndex === -1)).toBe(true);
    item(0).click();
    item(0).focus();
    press(item(0), 'ArrowDown');
    await settle(fixture);
    expect(host.value()).toBe(null);
  });

  it('solo lectura: aria-readonly; las flechas mueven el foco pero no eligen', async () => {
    const { fixture, group, item, update, host } = await setup();
    await update(() => {
      host.value.set('normal');
      host.locked.set(true);
    });
    expect(group.getAttribute('aria-readonly')).toBe('true');
    item(0).focus();
    press(item(0), 'ArrowDown');
    item(1).click();
    await settle(fixture);
    expect(document.activeElement).toBe(item(1));
    expect(host.value()).toBe('normal');
  });

  it('variantes y orientación: data-variant, data-orientation; card con borde primary al elegir', async () => {
    const { group, item, update, host } = await setup();
    expect(group.dataset['variant']).toBe('list');
    expect(group.dataset['orientation']).toBe('vertical');
    expect(group.classList).toContain('flex-col');
    await update(() => {
      host.variant.set('card');
      host.orientation.set('horizontal');
      host.value.set('normal');
    });
    expect(group.dataset['variant']).toBe('card');
    expect(group.classList).toContain('flex-row');
    expect(item(0).dataset['variant']).toBe('card');
    expect(item(0).classList).toContain(
      'border-[color:var(--mimi-radio-group-checked,var(--mimi-primary-edge,var(--mimi-primary)))]',
    );
    expect(item(1).classList).toContain(
      'border-[color:var(--mimi-radio-group-card-border,var(--mimi-border))]',
    );
    expect(item(0).classList).toContain('flex-1');
    // En la tarjeta, la marca va al final.
    expect(item(0).querySelector('[data-slot="indicator"]')!.classList).toContain('order-last');
  });

  it('movimiento (M.39): el punto entra con escala y el círculo se hunde al presionar, como Checkbox', async () => {
    const { item, update, host } = await setup();
    const dot = (i: number) => item(i).querySelector<HTMLElement>('[data-slot="dot"]')!;
    const circle = (i: number) => item(i).querySelector<HTMLElement>('[data-slot="indicator"]')!;
    // El punto está siempre: sin elegir, en escala 0; al elegir, crece con mimi-transition.
    expect(dot(1).classList).toContain('mimi-transition');
    expect(dot(1).classList).toContain('scale-0');
    await update(() => host.value.set('express'));
    expect(dot(1).classList).toContain('scale-100');
    expect(dot(1).classList).not.toContain('scale-0');
    // Presionar la opción hunde el círculo (--mimi-press-scale-sm) y le crece el halo.
    const pressed = 'group-active/radio:scale-(--mimi-press-scale-sm)';
    expect(circle(0).classList).toContain(pressed);
    expect(circle(0).classList).toContain('group-active/radio:ring-ring-soft');
    // Ni deshabilitada ni en solo lectura.
    expect(circle(2).classList).not.toContain(pressed);
    await update(() => host.locked.set(true));
    expect(circle(0).classList).not.toContain(pressed);
  });

  it('movimiento (M.39): la tarjeta se hunde al presionar y pasa a elegida con transición', async () => {
    const { item, update, host } = await setup();
    await update(() => host.variant.set('card'));
    const pressed = 'active:scale-(--mimi-press-scale)';
    expect(item(0).classList).toContain('mimi-transition');
    expect(item(0).classList).toContain(pressed);
    // La marca de la tarjeta también hace entrar su punto.
    expect(item(0).querySelector('[data-slot="dot"]')!.classList).toContain('scale-0');
    expect(item(2).classList).not.toContain(pressed);
    await update(() => host.off.set(true));
    expect(item(0).classList).not.toContain(pressed);
  });

  it('class del usuario: gana en el grupo y en la opción', async () => {
    const { group, item, update, host } = await setup();
    await update(() => {
      host.extra.set('gap-6');
      host.itemClass.set('gap-4');
    });
    expect(group.classList).toContain('gap-6');
    expect(group.classList).not.toContain('gap-[var(--mimi-radio-group-gap,0.75rem)]');
    expect(item(3).classList).toContain('gap-4');
    expect(item(3).classList).not.toContain('gap-2.5');
  });

  it('touch al salir del grupo entero, no al moverse dentro', async () => {
    const { fixture, root, item } = await setup();
    const group = fixture.debugElement.query((d) => d.name === 'mimi-radio-group');
    let touched = 0;
    group.componentInstance.touch.subscribe(() => touched++);
    item(0).focus();
    item(1).focus();
    expect(touched).toBe(0);
    root.querySelector<HTMLElement>('[data-test="after"]')!.focus();
    expect(touched).toBe(1);
  });

  it('avisa en desarrollo sin nombre del grupo', async () => {
    @Component({
      imports: [MimiRadioGroupImports],
      template: `<mimi-radio-group
        ><mimi-radio-group-item value="a">A</mimi-radio-group-item></mimi-radio-group
      >`,
    })
    class Unnamed {}
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const fixture = TestBed.createComponent(Unnamed);
    await settle(fixture);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('no tiene aria-label'));
    warn.mockRestore();
  });
});

describe('MimiRadioGroup con formularios', () => {
  async function setup() {
    const fixture = TestBed.createComponent(FormsHost);
    document.body.appendChild(fixture.nativeElement);
    await settle(fixture);
    const root = fixture.nativeElement as HTMLElement;
    const group = (name: string) => root.querySelector<HTMLElement>(`[data-test="${name}"]`)!;
    const item = (name: string, i: number) =>
      group(name).querySelectorAll<HTMLElement>('mimi-radio-group-item')[i];
    const out = () => root.querySelector<HTMLElement>('[data-test="out"]')!;
    return { fixture, host: fixture.componentInstance, root, group, item, out };
  }

  it('Reactive Forms: en los dos sentidos, tocado al salir, error visible y deshabilitado', async () => {
    const { fixture, host, group, item, out } = await setup();
    item('reactive', 0).focus();
    out().focus();
    await settle(fixture);
    expect(host.group.controls.plan.touched).toBe(true);
    expect(group('reactive').getAttribute('aria-invalid')).toBe('true');
    expect(group('reactive').hasAttribute('data-invalid')).toBe(true);
    item('reactive', 1).click();
    await settle(fixture);
    expect(host.group.value).toEqual({ plan: 'b' });
    host.group.setValue({ plan: 'a' });
    await settle(fixture);
    expect(item('reactive', 0).getAttribute('aria-checked')).toBe('true');
    host.group.controls.plan.disable();
    await settle(fixture);
    expect(group('reactive').getAttribute('aria-disabled')).toBe('true');
  });

  it('dentro de mimi-form-field: se nombra con su etiqueta y el mensaje lo describe', async () => {
    const { fixture, group, out, item } = await setup();
    const reactive = group('reactive');
    const label = document.getElementById(reactive.getAttribute('aria-labelledby')!)!;
    expect(label.tagName).toBe('LABEL');
    expect(label.textContent!.trim()).toContain('Plan');
    item('reactive', 0).focus();
    out().focus();
    await settle(fixture);
    const describedBy = reactive.getAttribute('aria-describedby')!.split(' ');
    const message = describedBy.map((id) => document.getElementById(id)).find(Boolean)!;
    expect(message.textContent!.trim().length).toBeGreaterThan(0);
  });

  it('Signal Forms: en los dos sentidos, requerido, tocado y deshabilitado', async () => {
    const { fixture, host, group, item, out } = await setup();
    expect(group('signal').getAttribute('aria-required')).toBe('true');
    item('signal', 0).focus();
    out().focus();
    await settle(fixture);
    expect(host.signalForm.plan().touched()).toBe(true);
    expect(group('signal').getAttribute('aria-invalid')).toBe('true');
    item('signal', 1).click();
    await settle(fixture);
    expect(host.data()).toEqual({ plan: 'b' });
    expect(group('signal').hasAttribute('aria-invalid')).toBe(false);
    host.data.set({ plan: 'a' });
    await settle(fixture);
    expect(item('signal', 0).getAttribute('aria-checked')).toBe('true');
    host.locked.set(true);
    await settle(fixture);
    expect(group('signal').getAttribute('aria-disabled')).toBe('true');
  });

  it('ngModel: en los dos sentidos', async () => {
    const { fixture, host, item } = await setup();
    expect(item('ng-model', 1).getAttribute('aria-checked')).toBe('true');
    item('ng-model', 0).click();
    await settle(fixture);
    expect(host.model).toBe('a');
  });
});
