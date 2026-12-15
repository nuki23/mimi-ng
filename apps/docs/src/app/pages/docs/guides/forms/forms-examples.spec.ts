import { type Type } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { MIMI_TODAY } from '@/components/ui/calendar';
import { MimiCombobox } from '@/components/ui/combobox';
import { MimiDatePicker } from '@/components/ui/date-picker';
import { MIMI_ERROR_MESSAGES_ES, provideMimiErrorMessages } from '@/components/ui/form-field';
import { MimiSelect } from '@/components/ui/select';
import { settle } from '../../../../code/code-preview.testing';
import { FormsAddressReactiveExample } from './forms-address-reactive.example';
import { FormsAddressSignalExample } from './forms-address-signal.example';
import { FormsDatesReactiveExample } from './forms-dates-reactive.example';
import { FormsDatesSignalExample } from './forms-dates-signal.example';
import { FormsLoginReactiveExample } from './forms-login-reactive.example';
import { FormsLoginSignalExample } from './forms-login-signal.example';
import { FormsPlanReactiveExample } from './forms-plan-reactive.example';
import { FormsPlanSignalExample } from './forms-plan-signal.example';
import { FormsSignupReactiveExample } from './forms-signup-reactive.example';
import { FormsSignupSignalExample } from './forms-signup-signal.example';
import { FormsTeamReactiveExample } from './forms-team-reactive.example';
import { FormsTeamSignalExample } from './forms-team-signal.example';

/**
 * Los ejemplos de la guía «Formularios» (G5.13) funcionan de verdad: cada caso, con Signal Forms
 * y con Reactive Forms, valida, muestra los mensajes y envía. Los mensajes de Reactive Forms son
 * los de `provideMimiErrorMessages` (el sitio usa los de español).
 */
async function mount<T>(component: Type<T>): Promise<ComponentFixture<T>> {
  TestBed.configureTestingModule({ providers: [provideMimiErrorMessages(MIMI_ERROR_MESSAGES_ES)] });
  const fixture = TestBed.createComponent(component);
  document.body.appendChild(fixture.nativeElement);
  await settle(fixture);
  return fixture;
}

const text = (fixture: ComponentFixture<unknown>) =>
  (fixture.nativeElement as HTMLElement).textContent ?? '';

async function submit(fixture: ComponentFixture<unknown>): Promise<void> {
  const form = (fixture.nativeElement as HTMLElement).querySelector('form')!;
  form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
  await settle(fixture);
  await settle(fixture);
}

async function type(fixture: ComponentFixture<unknown>, input: Element, value: string) {
  (input as HTMLInputElement).value = value;
  input.dispatchEvent(new Event('input', { bubbles: true }));
  input.dispatchEvent(new Event('blur'));
  await settle(fixture);
}

const inputs = (fixture: ComponentFixture<unknown>) =>
  Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('input'));

const status = (fixture: ComponentFixture<unknown>) =>
  (fixture.nativeElement as HTMLElement).querySelector('[role="status"]')?.textContent?.trim();

/** Lo que anuncia la región de estado cuando el envío falla. */
const INVALID = 'Revisa los campos marcados.';

describe('guía «Formularios»: los ejemplos', () => {
  afterEach(() => document.body.querySelectorAll('[ng-version]').forEach((el) => el.remove()));

  // Revisiones de la tanda (accesibilidad H3, revisor H6): la región de estado existe desde el
  // principio (una que aparece con su texto no siempre se anuncia), el envío fallido se anuncia, y
  // el formulario no usa la validación del navegador (con Signal Forms, su burbuja frenaba el envío).
  for (const component of [
    FormsLoginSignalExample,
    FormsLoginReactiveExample,
    FormsSignupSignalExample,
    FormsSignupReactiveExample,
    FormsAddressSignalExample,
    FormsAddressReactiveExample,
    FormsTeamSignalExample,
    FormsTeamReactiveExample,
    FormsPlanSignalExample,
    FormsPlanReactiveExample,
    FormsDatesSignalExample,
    FormsDatesReactiveExample,
  ]) {
    it(`${component.name}: novalidate, región de estado desde el principio y el error anunciado`, async () => {
      const fixture = await mount<unknown>(component);
      const form = (fixture.nativeElement as HTMLElement).querySelector('form')!;
      expect(form.hasAttribute('novalidate')).toBe(true);
      expect(status(fixture)).toBe('');
      await submit(fixture);
      expect(status(fixture)).toBe(INVALID);
    });
  }

  for (const [name, component, required] of [
    ['inicio de sesión, Signal Forms', FormsLoginSignalExample, 'Escribe tu correo.'],
    ['inicio de sesión, Reactive Forms', FormsLoginReactiveExample, 'Este campo es obligatorio.'],
  ] as const) {
    it(`${name}: muestra los errores al enviar vacío y envía con datos`, async () => {
      const fixture = await mount<unknown>(component);
      await submit(fixture);
      expect(text(fixture)).toContain(required);
      expect(status(fixture)).toBe(INVALID);
      const [email, password] = inputs(fixture);
      await type(fixture, email, 'ana@example.com');
      await type(fixture, password, 'secreta');
      await submit(fixture);
      expect(status(fixture)).toBe('Sesión iniciada.');
    });
  }

  for (const [name, component] of [
    ['registro, Signal Forms', FormsSignupSignalExample],
    ['registro, Reactive Forms', FormsSignupReactiveExample],
  ] as const) {
    it(`${name}: la contraseña repetida tiene que coincidir, también si cambia después`, async () => {
      const fixture = await mount<unknown>(component);
      const [email, password, confirm] = inputs(fixture);
      await type(fixture, email, 'ana@example.com');
      await type(fixture, password, 'abcdefgh');
      await type(fixture, confirm, 'abcdefgx');
      await submit(fixture);
      expect(text(fixture)).toContain('Las contraseñas no coinciden.');
      expect(status(fixture)).toBe(INVALID);
      await type(fixture, confirm, 'abcdefgh');
      expect(text(fixture)).not.toContain('Las contraseñas no coinciden.');
      // Cambia la contraseña: el campo que la repite vuelve a dar error.
      await type(fixture, password, 'abcdefgz');
      expect(text(fixture)).toContain('Las contraseñas no coinciden.');
      await type(fixture, password, 'abcdefgh');
      await submit(fixture);
      expect(status(fixture)).toBe('Cuenta creada.');
    });
  }

  for (const [name, component] of [
    ['dirección, Signal Forms', FormsAddressSignalExample],
    ['dirección, Reactive Forms', FormsAddressReactiveExample],
  ] as const) {
    it(`${name}: la ciudad depende del país (deshabilitada sin él, se borra al cambiarlo)`, async () => {
      const fixture = await mount<unknown>(component);
      const select = fixture.debugElement.query(By.directive(MimiSelect))
        .componentInstance as MimiSelect<string>;
      const city = fixture.debugElement.query(By.directive(MimiCombobox))
        .componentInstance as MimiCombobox<string>;
      expect(city.disabled()).toBe(true);
      select.value.set('co');
      await settle(fixture);
      expect(city.disabled()).toBe(false);
      // Las ciudades del país elegido (las opciones se pintan en el panel, al abrirlo).
      const options = () =>
        (fixture.componentInstance as { cities: () => readonly string[] }).cities();
      expect(options()).toEqual(expect.arrayContaining(['Bogotá', 'Cali', 'Medellín']));
      city.value.set('Cali');
      await settle(fixture);
      select.value.set('es');
      await settle(fixture);
      expect(city.value()).toBeNull();
      expect(options()).toEqual(expect.arrayContaining(['Barcelona', 'Madrid', 'Sevilla']));
      expect(options()).not.toContain('Cali');
      await submit(fixture);
      expect(status(fixture)).toBe(INVALID);
      city.value.set('Madrid');
      await type(fixture, inputs(fixture).at(-1)!, 'Calle Mayor 1');
      await submit(fixture);
      expect(status(fixture)).toBe('Dirección guardada.');
    });
  }

  for (const [name, component, required] of [
    ['lista, Signal Forms', FormsTeamSignalExample, 'Escribe un correo.'],
    ['lista, Reactive Forms', FormsTeamReactiveExample, 'Este campo es obligatorio.'],
  ] as const) {
    it(`${name}: se agregan y se quitan ítems, cada uno con sus reglas`, async () => {
      const fixture = await mount<unknown>(component);
      const el = fixture.nativeElement as HTMLElement;
      const remove = () =>
        Array.from(el.querySelectorAll<HTMLButtonElement>('[aria-label^="Quitar"]'));
      expect(inputs(fixture).length).toBe(1);
      expect(remove()[0].disabled).toBe(true);
      Array.from(el.querySelectorAll('button'))
        .find((b) => b.textContent?.includes('Agregar persona'))!
        .click();
      await settle(fixture);
      expect(inputs(fixture).length).toBe(2);
      await type(fixture, inputs(fixture)[0], 'ana@example.com');
      await submit(fixture);
      expect(text(fixture)).toContain(required);
      remove()[1].click();
      await settle(fixture);
      expect(inputs(fixture).length).toBe(1);
      expect(inputs(fixture)[0].value).toBe('ana@example.com');
      await submit(fixture);
      expect(status(fixture)).toBe('Invitaciones enviadas.');
    });
  }

  for (const [name, component, required] of [
    ['plan, Signal Forms', FormsPlanSignalExample, 'Elige un plan.'],
    ['plan, Reactive Forms', FormsPlanReactiveExample, 'Este campo es obligatorio.'],
  ] as const) {
    it(`${name}: Radio Group en tarjetas y los términos son obligatorios`, async () => {
      const fixture = await mount<unknown>(component);
      const el = fixture.nativeElement as HTMLElement;
      await submit(fixture);
      expect(text(fixture)).toContain(required);
      const pro = Array.from(el.querySelectorAll<HTMLElement>('[role="radio"]')).find((r) =>
        r.textContent?.includes('Pro'),
      )!;
      pro.click();
      el.querySelector<HTMLElement>('[role="checkbox"]')!.click();
      await settle(fixture);
      await submit(fixture);
      expect(status(fixture)).toBe('Plan pro activo.');
    });
  }

  // «Fechas» (M.42): los límites del calendario, la misma regla en el formulario (también para un
  // valor puesto por código) y el error entre las dos fechas del periodo. Hoy, fijo.
  describe('fechas', () => {
    const TODAY = '2026-12-15';
    type Dates = { purchase: string | null; start: string | null; end: string | null };
    /** Pone los valores por código, como lo haría la aplicación (sin pasar por el calendario). */
    const setters = {
      signal: (c: unknown, v: Dates) =>
        (c as { dates: { (): { value: { set(v: Dates): void } } } }).dates().value.set(v),
      reactive: (c: unknown, v: Dates) =>
        (c as { dates: { setValue(v: Dates): void } }).dates.setValue(v),
    };
    /** Cambia solo la fecha inicial, como al elegirla en su calendario. */
    const startSetters = {
      signal: (c: unknown, v: string) =>
        (c as { dates: { start(): { value: { set(v: string): void } } } }).dates
          .start()
          .value.set(v),
      reactive: (c: unknown, v: string) =>
        (
          c as { dates: { controls: { start: { setValue(v: string): void } } } }
        ).dates.controls.start.setValue(v),
    };

    for (const [kind, component] of [
      ['signal', FormsDatesSignalExample],
      ['reactive', FormsDatesReactiveExample],
    ] as const) {
      async function mountDates() {
        TestBed.configureTestingModule({
          providers: [
            provideMimiErrorMessages(MIMI_ERROR_MESSAGES_ES),
            { provide: MIMI_TODAY, useValue: () => TODAY },
          ],
        });
        const fixture = TestBed.createComponent<unknown>(component);
        document.body.appendChild(fixture.nativeElement);
        await settle(fixture);
        const set = async (v: Dates) => {
          setters[kind](fixture.componentInstance, v);
          await settle(fixture);
          await submit(fixture);
        };
        const pickers = () =>
          fixture.debugElement
            .queryAll(By.directive(MimiDatePicker))
            .map((d) => d.componentInstance as MimiDatePicker);
        const setStart = async (v: string) => {
          startSetters[kind](fixture.componentInstance, v);
          await settle(fixture);
        };
        return { fixture, set, setStart, pickers };
      }

      it(`${kind}: el calendario va del 10/12/2025 a hoy y cada fecha del periodo limita la otra`, async () => {
        const { set, pickers } = await mountDates();
        const [purchase, start, end] = pickers();
        expect(purchase.minDate()).toBe('2025-12-10');
        expect(purchase.maxDate()).toBe(TODAY);
        await set({ purchase: TODAY, start: '2026-03-01', end: '2026-03-31' });
        expect(start.maxDate()).toBe('2026-03-31');
        expect(end.minDate()).toBe('2026-03-01');
      });

      it(`${kind}: los límites están incluidos; fuera de ellos, por código, el formulario lo marca`, async () => {
        const { fixture, set } = await mountDates();
        const RANGE = 'Tiene que ser del 10/12/2025 a hoy.';
        for (const day of ['2025-12-10', TODAY]) {
          await set({ purchase: day, start: '2026-03-01', end: '2026-03-01' });
          expect(text(fixture)).not.toContain(RANGE);
          expect(status(fixture)).toBe('Fechas guardadas.');
        }
        for (const day of ['2025-12-09', '2026-12-16']) {
          await set({ purchase: day, start: '2026-03-01', end: '2026-03-31' });
          expect(text(fixture)).toContain(RANGE);
          expect(status(fixture)).toBe(INVALID);
        }
      });

      it(`${kind}: «Fecha final» antes de la inicial es un error en ese campo`, async () => {
        const { fixture, set, setStart } = await mountDates();
        const ORDER = 'No puede ser antes de la fecha inicial.';
        await set({ purchase: TODAY, start: '2026-03-10', end: '2026-03-09' });
        expect(status(fixture)).toBe(INVALID);
        const fields = (fixture.nativeElement as HTMLElement).querySelectorAll('mimi-form-field');
        expect(fields[2].textContent).toContain(ORDER);
        expect(fields[1].textContent).not.toContain(ORDER);
        // Al mover solo la inicial, la final se vuelve a validar (sin tocarla).
        await setStart('2026-03-09');
        expect(text(fixture)).not.toContain(ORDER);
        await submit(fixture);
        expect(status(fixture)).toBe('Fechas guardadas.');
      });
    }
  });
});
