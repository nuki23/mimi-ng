import { Component, EventEmitter, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { FormField, disabled, form, required } from '@angular/forms/signals';
import { Directionality } from '@angular/cdk/bidi';
import { MimiFormField } from '@/components/ui/form-field';
import { MimiRating } from './rating';
import { MIMI_RATING_TEXT_ES, provideMimiRatingText } from './rating-texts';

@Component({
  imports: [MimiRating, MimiFormField, FormField, ReactiveFormsModule, FormsModule],
  template: `
    <mimi-rating
      data-test="plain"
      aria-label="Tu valoración"
      [(value)]="stars"
      [max]="max()"
      [disabled]="off()"
      [readonly]="locked()"
      [size]="size()"
      [class]="extra()"
      (touch)="touches = touches + 1"
    />
    <mimi-rating data-test="average" aria-label="Promedio" readonly [value]="3.5" />
    <p id="rating-title">¿Qué te pareció?</p>
    <mimi-rating
      data-test="named"
      aria-labelledby="rating-title"
      [readonly]="namedLocked()"
      [value]="4.5"
    />
    <mimi-form-field label="Reactive">
      <mimi-rating data-test="reactive" [formControl]="control" />
    </mimi-form-field>
    <mimi-rating data-test="signal" aria-label="Signal" [formField]="signalForm.stars" />
    <mimi-rating data-test="ng-model" aria-label="Model" name="r" [(ngModel)]="model" />
  `,
})
class Host {
  readonly stars = signal<number | null>(null);
  readonly max = signal(5);
  readonly off = signal(false);
  readonly locked = signal(false);
  readonly namedLocked = signal(true);
  readonly size = signal<'sm' | 'md' | 'lg' | undefined>(undefined);
  readonly extra = signal('');
  touches = 0;
  readonly control = new FormControl<number | null>(null, Validators.required);
  readonly signalLocked = signal(false);
  readonly data = signal<{ stars: number | null }>({ stars: null });
  readonly signalForm = form(this.data, (p) => {
    required(p.stars);
    disabled(p.stars, () => this.signalLocked());
  });
  readonly model = signal<number | null>(2);
}

const settle = async (fixture: { whenStable(): Promise<unknown> }) => {
  for (let i = 0; i < 3; i++) {
    await new Promise((r) => setTimeout(r));
    await fixture.whenStable();
  }
};

describe('MimiRating', () => {
  async function setup(dir: 'ltr' | 'rtl' = 'ltr') {
    TestBed.configureTestingModule({
      providers: [
        provideMimiRatingText(MIMI_RATING_TEXT_ES),
        ...(dir === 'rtl'
          ? [
              {
                provide: Directionality,
                useValue: { value: 'rtl', valueSignal: signal('rtl'), change: new EventEmitter() },
              },
            ]
          : []),
      ],
    });
    const fixture = TestBed.createComponent(Host);
    document.body.appendChild(fixture.nativeElement);
    await settle(fixture);
    const root = fixture.nativeElement as HTMLElement;
    const host = (id: string) => root.querySelector<HTMLElement>(`mimi-rating[data-test="${id}"]`)!;
    const stars = (id: string) =>
      Array.from(host(id).querySelectorAll<HTMLButtonElement>('[role="radio"]'));
    // El FocusKeyManager del CDK lee keyCode.
    const codes: Record<string, number> = {
      ArrowLeft: 37,
      ArrowUp: 38,
      ArrowRight: 39,
      ArrowDown: 40,
    };
    const key = async (k: string) => {
      document.activeElement!.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: k,
          keyCode: codes[k],
          bubbles: true,
          cancelable: true,
        } as KeyboardEventInit),
      );
      await settle(fixture);
    };
    return { fixture, h: fixture.componentInstance, host, stars, key };
  }

  it('editable: radiogroup con una estrella radio por punto, con su nombre', async () => {
    const { host, stars } = await setup();
    expect(host('plain').getAttribute('role')).toBe('radiogroup');
    expect(host('plain').getAttribute('aria-label')).toBe('Tu valoración');
    expect(stars('plain').length).toBe(5);
    expect(stars('plain').map((s) => s.getAttribute('aria-label'))).toEqual([
      '1 estrella',
      '2 estrellas',
      '3 estrellas',
      '4 estrellas',
      '5 estrellas',
    ]);
    expect(stars('plain').every((s) => s.getAttribute('aria-checked') === 'false')).toBe(true);
  });

  it('una sola parada de Tab: sin valor, la primera; con valor, la elegida', async () => {
    const { h, fixture, stars } = await setup();
    expect(stars('plain').map((s) => s.tabIndex)).toEqual([0, -1, -1, -1, -1]);
    h.stars.set(4);
    await settle(fixture);
    expect(stars('plain').map((s) => s.tabIndex)).toEqual([-1, -1, -1, 0, -1]);
    expect(stars('plain')[3].getAttribute('aria-checked')).toBe('true');
  });

  it('el clic elige; las llenas hasta la elegida', async () => {
    const { h, fixture, stars } = await setup();
    stars('plain')[2].click();
    await settle(fixture);
    expect(h.stars()).toBe(3);
    expect(stars('plain').map((s) => s.dataset['state'])).toEqual(['on', 'on', 'on', 'off', 'off']);
  });

  it('con el puntero encima, se ven llenas hasta esa estrella sin cambiar el valor', async () => {
    const { h, fixture, stars, host } = await setup();
    h.stars.set(1);
    await settle(fixture);
    stars('plain')[3].dispatchEvent(new PointerEvent('pointerenter'));
    await settle(fixture);
    expect(stars('plain').map((s) => s.dataset['state'])).toEqual(['on', 'on', 'on', 'on', 'off']);
    expect(h.stars()).toBe(1);
    host('plain').dispatchEvent(new PointerEvent('pointerleave'));
    await settle(fixture);
    expect(stars('plain').map((s) => s.dataset['state'])).toEqual([
      'on',
      'off',
      'off',
      'off',
      'off',
    ]);
  });

  it('las flechas mueven el foco y eligen, con vuelta', async () => {
    const { h, stars, key } = await setup();
    stars('plain')[0].focus();
    await key('ArrowRight');
    expect(h.stars()).toBe(2);
    expect(document.activeElement).toBe(stars('plain')[1]);
    await key('ArrowUp');
    expect(h.stars()).toBe(1);
    await key('ArrowLeft');
    // Con vuelta: de la primera a la última.
    expect(h.stars()).toBe(5);
    await key('ArrowDown');
    expect(h.stars()).toBe(1);
  });

  it('en derecha a izquierda, ← avanza y → retrocede', async () => {
    const { h, stars, key } = await setup('rtl');
    stars('plain')[1].focus();
    await key('ArrowLeft');
    expect(h.stars()).toBe(3);
    await key('ArrowRight');
    expect(h.stars()).toBe(2);
  });

  it('deshabilitado: los botones deshabilitados, sin elegir', async () => {
    const { h, fixture, stars, host } = await setup();
    h.off.set(true);
    await settle(fixture);
    expect(host('plain').getAttribute('aria-disabled')).toBe('true');
    expect(host('plain').hasAttribute('data-disabled')).toBe(true);
    expect(stars('plain').every((s) => s.disabled)).toBe(true);
    stars('plain')[2].click();
    await settle(fixture);
    expect(h.stars()).toBeNull();
  });

  it('solo lectura: una imagen con el valor en su nombre, con medias estrellas', async () => {
    const { h, fixture, host } = await setup();
    const average = host('average');
    expect(average.getAttribute('role')).toBe('img');
    expect(average.getAttribute('aria-label')).toBe('Promedio: 3,5 de 5 estrellas');
    expect(average.querySelector('button')).toBeNull();
    // La cuarta estrella, llena a la mitad; la quinta, vacía.
    const fills = Array.from(average.querySelectorAll<HTMLElement>('[data-slot="fill"]')).map(
      (el) => el.style.width,
    );
    expect(fills).toEqual(['100%', '100%', '100%', '50%']);
    // El editable en solo lectura, sin valor.
    h.locked.set(true);
    await settle(fixture);
    expect(host('plain').getAttribute('aria-label')).toBe('Tu valoración: Sin calificación');
  });

  it('solo lectura con aria-labelledby: tu etiqueta y, detrás, el valor (M.45)', async () => {
    const { fixture, host } = await setup();
    const name = (id: string) =>
      host(id)
        .getAttribute('aria-labelledby')!
        .split(' ')
        .map((ref) => document.getElementById(ref)!.textContent!.trim())
        .join(' ');
    expect(host('named').getAttribute('role')).toBe('img');
    expect(name('named')).toBe('¿Qué te pareció? 4,5 de 5 estrellas');
    // Editable, solo tu etiqueta: el valor lo dicen las estrellas.
    fixture.componentInstance.namedLocked.set(false);
    await settle(fixture);
    expect(name('named')).toBe('¿Qué te pareció?');
  });

  it('con el puntero quieto encima, las flechas muestran el valor nuevo (M.45)', async () => {
    const { h, stars, key } = await setup();
    const on = () => stars('plain').filter((s) => s.dataset['state'] === 'on').length;
    h.stars.set(2);
    stars('plain')[4].dispatchEvent(new Event('pointerenter'));
    stars('plain')[1].focus();
    await key('ArrowRight');
    expect(h.stars()).toBe(3);
    expect(on()).toBe(3);
  });

  it('max, size y class', async () => {
    const { h, fixture, stars, host } = await setup();
    h.max.set(10);
    h.size.set('lg');
    h.extra.set('gap-2');
    await settle(fixture);
    expect(stars('plain').length).toBe(10);
    expect(host('plain').dataset['size']).toBe('lg');
    expect(host('plain').classList).toContain('gap-2');
    // Cada estrella lleva sus clases: el anillo del tema, el área táctil y el relleno
    // (revisión de accesibilidad, H1: una referencia de plantilla con el mismo nombre las tapaba).
    for (const star of stars('plain')) {
      expect(star.className).not.toContain('__ngContext__');
      expect(star.classList).toContain('focus-visible:outline-ring');
      // Solo crece en alto: con 44 px de ancho, cada estrella taparía a la anterior (M.45).
      expect(star.classList).toContain('mimi-touch-y');
      expect(star.classList).not.toContain('mimi-touch');
      expect(star.classList).toContain('p-0.5');
    }
  });

  it('touch al salir del control entero, no al moverse dentro', async () => {
    const { h, stars } = await setup();
    const [first, second] = stars('plain');
    first.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: second }));
    expect(h.touches).toBe(0);
    second.dispatchEvent(
      new FocusEvent('focusout', { bubbles: true, relatedTarget: document.body }),
    );
    expect(h.touches).toBe(1);
  });

  it('Reactive Forms: elige, error de requerido, nombre por la etiqueta y deshabilitado', async () => {
    const { h, fixture, stars, host } = await setup();
    // Dentro de mimi-form-field: se nombra con su etiqueta.
    const labelledby = host('reactive').getAttribute('aria-labelledby')!;
    expect(document.getElementById(labelledby)?.textContent).toContain('Reactive');
    stars('reactive')[4].click();
    await settle(fixture);
    expect(h.control.value).toBe(5);
    h.control.setValue(null);
    h.control.markAsTouched();
    await settle(fixture);
    expect(host('reactive').getAttribute('aria-invalid')).toBe('true');
    expect(host('reactive').hasAttribute('data-invalid')).toBe(true);
    h.control.disable();
    await settle(fixture);
    expect(stars('reactive').every((s) => s.disabled)).toBe(true);
  });

  it('Signal Forms: elige, obligatorio y deshabilitado', async () => {
    const { h, fixture, stars, host } = await setup();
    expect(host('signal').getAttribute('aria-required')).toBe('true');
    stars('signal')[1].click();
    await settle(fixture);
    expect(h.data().stars).toBe(2);
    h.signalLocked.set(true);
    await settle(fixture);
    expect(stars('signal').every((s) => s.disabled)).toBe(true);
  });

  it('ngModel: en los dos sentidos', async () => {
    const { h, fixture, stars } = await setup();
    expect(stars('ng-model')[1].getAttribute('aria-checked')).toBe('true');
    stars('ng-model')[3].click();
    await settle(fixture);
    expect(h.model()).toBe(4);
  });
});
