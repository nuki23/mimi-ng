import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { FormField, disabled, form, required } from '@angular/forms/signals';
import { MIMI_DATE_TRIGGER_CLASSES } from '@/components/ui/date-picker/date-picker';
import { MimiFormField } from '@/components/ui/form-field';
import { MimiTimePicker } from './time-picker';
import { MIMI_TIME_PICKER_TEXT_ES, provideMimiTimePickerText } from './time-picker-texts';
import { type MimiTime, mimiFormatTime, mimiIsTime, mimiUses12Hours } from './times';

@Component({
  imports: [MimiTimePicker, MimiFormField, FormField, ReactiveFormsModule, FormsModule],
  template: `
    <mimi-time-picker
      data-test="plain"
      aria-label="Hora de la cita"
      placeholder="Elige una hora"
      locale="es"
      minuteStep="15"
      [(value)]="time"
      [minTime]="min()"
      [maxTime]="max()"
      [disabled]="off()"
      [readonly]="locked()"
      [class]="extra()"
      [panelClass]="panelExtra()"
      (touch)="touches = touches + 1"
    />
    <mimi-time-picker
      data-test="english"
      aria-label="Time"
      locale="en-US"
      [(value)]="english"
      [minTime]="englishMin()"
      [maxTime]="englishMax()"
    />
    <mimi-form-field label="Reactive">
      <mimi-time-picker data-test="reactive" locale="es" [formControl]="control" />
    </mimi-form-field>
    <mimi-time-picker
      data-test="signal"
      aria-label="Signal"
      locale="es"
      [formField]="signalForm.time"
    />
    <mimi-time-picker
      data-test="ng-model"
      aria-label="Model"
      locale="es"
      name="t"
      [(ngModel)]="model"
    />
  `,
})
class Host {
  readonly time = signal<MimiTime | null>(null);
  readonly english = signal<MimiTime | null>('21:30');
  readonly englishMin = signal<MimiTime | null>(null);
  readonly englishMax = signal<MimiTime | null>(null);
  readonly min = signal<MimiTime | null>(null);
  readonly max = signal<MimiTime | null>(null);
  readonly off = signal(false);
  readonly locked = signal(false);
  readonly extra = signal('');
  readonly panelExtra = signal('');
  touches = 0;
  readonly control = new FormControl<MimiTime | null>(null, Validators.required);
  readonly signalLocked = signal(false);
  readonly data = signal<{ time: MimiTime | null }>({ time: null });
  readonly signalForm = form(this.data, (p) => {
    required(p.time);
    disabled(p.time, () => this.signalLocked());
  });
  readonly model = signal<MimiTime | null>('08:05');
}

const settle = async (fixture: { whenStable(): Promise<unknown> }) => {
  for (let i = 0; i < 3; i++) {
    await new Promise((r) => setTimeout(r));
    await fixture.whenStable();
  }
};

describe('times', () => {
  it('valida, formatea y conoce el ciclo de cada idioma', () => {
    expect(mimiIsTime('09:30')).toBe(true);
    expect(mimiIsTime('24:00')).toBe(false);
    expect(mimiIsTime('9:30')).toBe(false);
    expect(mimiFormatTime('21:05', 'es', false)).toBe('21:05');
    expect(mimiFormatTime('21:05', 'en-US', true)).toMatch(/^9:05\sPM$/);
    expect(mimiUses12Hours('en-US')).toBe(true);
    expect(mimiUses12Hours('es')).toBe(false);
  });
});

// Como Date Picker: 20 s por prueba (abrir el panel la primera vez es lento con la suite entera).
describe('MimiTimePicker', { timeout: 20_000 }, () => {
  beforeAll(() => {
    // jsdom no mide: el InteractivityChecker del CDK necesita geometría para el foco al abrir.
    Object.defineProperty(HTMLElement.prototype, 'offsetWidth', {
      configurable: true,
      get: () => 10,
    });
  });
  afterAll(() => {
    delete (HTMLElement.prototype as unknown as Record<string, unknown>)['offsetWidth'];
  });

  async function setup() {
    TestBed.configureTestingModule({
      providers: [provideMimiTimePickerText(MIMI_TIME_PICKER_TEXT_ES)],
    });
    const fixture = TestBed.createComponent(Host);
    await settle(fixture);
    const root = fixture.nativeElement as HTMLElement;
    const host = (id: string) =>
      root.querySelector<HTMLElement>(`mimi-time-picker[data-test="${id}"]`)!;
    const trigger = (id: string) => host(id).querySelector<HTMLButtonElement>('button')!;
    const panel = () => document.querySelector<HTMLElement>('[data-mimi-overlay-panel]');
    const column = (part: string) =>
      panel()!.querySelector<HTMLElement>(`[role="listbox"][data-part="${part}"]`)!;
    const option = (part: string, value: number) =>
      column(part).querySelector<HTMLElement>(`[role="option"][data-value="${value}"]`)!;
    const open = async (id: string) => {
      trigger(id).focus();
      trigger(id).click();
      await settle(fixture);
    };
    const key = async (k: string) => {
      document.activeElement!.dispatchEvent(
        new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }),
      );
      await settle(fixture);
    };
    return {
      fixture,
      h: fixture.componentInstance,
      host,
      trigger,
      panel,
      column,
      option,
      open,
      key,
    };
  }

  afterEach(() => {
    document.querySelectorAll('.cdk-overlay-container').forEach((el) => el.replaceChildren());
  });

  it('disparador: el de Date Picker, con el reloj y el placeholder', async () => {
    const { trigger, host } = await setup();
    const button = trigger('plain');
    expect(button.getAttribute('aria-haspopup')).toBe('dialog');
    expect(button.textContent?.trim()).toBe('Elige una hora');
    expect(button.hasAttribute('data-placeholder')).toBe(true);
    for (const cls of MIMI_DATE_TRIGGER_CLASSES.split(' ')) expect(button.classList).toContain(cls);
    expect(host('english').querySelector('button')!.textContent?.trim()).toMatch(/^9:30\sPM$/);
    expect(trigger('ng-model').textContent?.trim()).toBe('08:05');
  });

  it('abre un diálogo «Elegir hora» con una columna listbox por parte y el foco en la hora', async () => {
    const { panel, column, open, trigger } = await setup();
    await open('plain');
    expect(panel()!.getAttribute('role')).toBe('dialog');
    expect(panel()!.getAttribute('aria-label')).toBe('Elegir hora');
    expect(trigger('plain').getAttribute('aria-expanded')).toBe('true');
    // 24 horas en español: horas y minutos, sin a. m. / p. m.
    expect(column('hours').getAttribute('aria-label')).toBe('Horas');
    expect(column('hours').querySelectorAll('[role="option"]').length).toBe(24);
    expect(column('minutes').querySelectorAll('[role="option"]').length).toBe(4);
    expect(panel()!.querySelector('[data-part="period"]')).toBeNull();
    // Una parada de Tab por columna.
    expect(column('hours').querySelectorAll('[tabindex="0"]').length).toBe(1);
    expect(column('minutes').querySelectorAll('[tabindex="0"]').length).toBe(1);
    expect(document.activeElement?.closest('[data-part]')?.getAttribute('data-part')).toBe('hours');
  });

  it('columnas (M.41): reparten el ancho con un máximo, la elegida a lo ancho y sin barra visible', async () => {
    const { panel, column, open } = await setup();
    await open('plain');
    const list = panel()!.querySelector<HTMLElement>('[data-slot="columns"]')!;
    // La fila ocupa el ancho del panel (en la hoja del teléfono, el de la hoja).
    expect(list.classList).toContain('w-full');
    for (const part of ['hours', 'minutes']) {
      const classes = [...column(part).classList];
      // Cada columna crece hasta un máximo (sin apretarse en el centro de la hoja).
      expect(classes).toContain('flex-1');
      expect(classes).toContain('max-w-[var(--mimi-time-picker-column-max-width,7rem)]');
      expect(classes).toContain('min-w-[var(--mimi-time-picker-column-width,4.5rem)]');
      // Sin barra visible: ni la estándar ni la de ::-webkit-scrollbar.
      expect(classes.filter((cls) => cls.startsWith('[scrollbar-width:'))).toEqual([
        '[scrollbar-width:none]',
      ]);
      expect(classes).toContain('[&::-webkit-scrollbar]:hidden');
      // La opción elegida ocupa el ancho de su columna.
      const selected = column(part).querySelector<HTMLElement>('[aria-selected="true"]');
      if (selected) expect(selected.classList).toContain('w-full');
    }
  });

  it('en 12 horas, una tercera columna a. m. / p. m. que cambia de mitad del día', async () => {
    const { h, fixture, column, option, open } = await setup();
    await open('english');
    expect(column('period').querySelectorAll('[role="option"]').length).toBe(2);
    expect(column('hours').querySelectorAll('[role="option"]').length).toBe(12);
    expect(option('hours', 21).getAttribute('aria-selected')).toBe('true');
    expect(option('hours', 21).textContent?.trim()).toBe('9');
    option('period', 0).click();
    await settle(fixture);
    expect(h.english()).toBe('09:30');
  });

  it('en 12 horas con rango, cambiar de mitad del día lleva a la primera hora posible', async () => {
    // Revisión de la rama, H1: antes daba 03:00 y 12:00, fuera del rango.
    const { h, fixture, option, open } = await setup();
    h.englishMin.set('09:00');
    h.englishMax.set('17:00');
    h.english.set('15:00');
    await settle(fixture);
    await open('english');
    option('period', 0).click();
    await settle(fixture);
    expect(h.english()).toBe('09:00');
    h.english.set(null);
    h.englishMin.set('13:00');
    h.englishMax.set(null);
    await settle(fixture);
    option('period', 1).click();
    await settle(fixture);
    expect(h.english()).toBe('13:00');
  });

  it('el clic en una hora la elige (con el primer minuto posible); en un minuto, elige y cierra', async () => {
    const { h, fixture, option, open, panel, trigger } = await setup();
    await open('plain');
    option('hours', 9).click();
    await settle(fixture);
    expect(h.time()).toBe('09:00');
    expect(option('hours', 9).getAttribute('aria-selected')).toBe('true');
    // El anillo de foco de la elegida contrasta con su fondo primary (revisión de accesibilidad,
    // H2: con el color de anillo de siempre, en oscuro era del mismo color que el fondo).
    expect(option('hours', 9).classList).toContain(
      'focus-visible:outline-[color:var(--mimi-time-picker-selected-foreground,var(--mimi-selected-fg,var(--mimi-primary-foreground)))]',
    );
    expect(option('hours', 9).classList).not.toContain('focus-visible:outline-ring');
    expect(option('hours', 10).classList).toContain('focus-visible:outline-ring');
    option('minutes', 45).click();
    await settle(fixture);
    expect(h.time()).toBe('09:45');
    expect(panel()).toBeNull();
    expect(document.activeElement).toBe(trigger('plain'));
    expect(trigger('plain').textContent?.trim()).toBe('09:45');
    expect(h.touches).toBe(1);
  });

  it('teclado: ↑ ↓ Inicio y Fin mueven y eligen; Enter cierra', async () => {
    const { h, open, key, panel } = await setup();
    await open('plain');
    await key('ArrowDown');
    expect(h.time()).toBe('01:00');
    await key('End');
    expect(h.time()).toBe('23:00');
    await key('ArrowUp');
    expect(h.time()).toBe('22:00');
    await key('Home');
    expect(h.time()).toBe('00:00');
    await key('Enter');
    expect(panel()).toBeNull();
  });

  it('un minuto fuera del paso: su columna tiene parada de Tab, en la opción más cercana (M.45)', async () => {
    const { h, open, column, key } = await setup();
    const stops = (part: string) =>
      Array.from(column(part).querySelectorAll<HTMLElement>('[tabindex="0"]')).map(
        (o) => o.dataset['value'],
      );
    h.time.set('07:32');
    await open('plain');
    expect(stops('hours')).toEqual(['7']);
    expect(stops('minutes')).toEqual(['30']);
    // No la marca como elegida ni cambia el valor; las flechas siguen desde ella.
    expect(column('minutes').querySelector('[aria-selected="true"]')).toBeNull();
    expect(h.time()).toBe('07:32');
    column('minutes').querySelector<HTMLElement>('[tabindex="0"]')!.focus();
    await key('ArrowDown');
    expect(h.time()).toBe('07:45');
  });

  it('el minuto más cercano deshabilitado no es la parada de Tab (M.45)', async () => {
    const { h, open, column } = await setup();
    h.min.set('07:40');
    h.time.set('07:32');
    await open('plain');
    expect(column('minutes').querySelector<HTMLElement>('[tabindex="0"]')!.dataset['value']).toBe(
      '45',
    );
  });

  it('minTime y maxTime: las horas y los minutos fuera del rango, deshabilitados', async () => {
    const { h, fixture, option, open, key } = await setup();
    h.min.set('09:30');
    h.max.set('17:00');
    await settle(fixture);
    await open('plain');
    expect(option('hours', 8).getAttribute('aria-disabled')).toBe('true');
    expect(option('hours', 9).hasAttribute('aria-disabled')).toBe(false);
    expect(option('hours', 18).getAttribute('aria-disabled')).toBe('true');
    // La primera posible: las 9:30.
    option('hours', 9).click();
    await settle(fixture);
    expect(h.time()).toBe('09:30');
    expect(option('minutes', 15).getAttribute('aria-disabled')).toBe('true');
    // Las flechas saltan las deshabilitadas.
    option('hours', 9).focus();
    await key('ArrowUp');
    expect(h.time()).toBe('09:30');
  });

  it('deshabilitado no abre; solo lectura tampoco, pero se enfoca', async () => {
    const { h, fixture, trigger, panel, host } = await setup();
    h.off.set(true);
    await settle(fixture);
    expect(trigger('plain').disabled).toBe(true);
    expect(host('plain').hasAttribute('data-disabled')).toBe(true);
    h.off.set(false);
    h.locked.set(true);
    await settle(fixture);
    trigger('plain').click();
    await settle(fixture);
    expect(panel()).toBeNull();
    expect(trigger('plain').getAttribute('aria-disabled')).toBe('true');
    expect(trigger('plain').hasAttribute('data-readonly')).toBe(true);
  });

  it('class va al disparador y panelClass al panel', async () => {
    const { h, fixture, trigger, panel, open } = await setup();
    h.extra.set('rounded-none');
    h.panelExtra.set('p-6');
    await settle(fixture);
    expect(trigger('plain').classList).toContain('rounded-none');
    await open('plain');
    expect(panel()!.classList).toContain('p-6');
    expect(panel()!.className).not.toContain('p-[var(--mimi-time-picker-padding,8px)]');
  });

  it('Reactive Forms: elige, error de requerido y tocado al cerrar; con Form Field', async () => {
    const { h, fixture, trigger, option, open, host } = await setup();
    await open('reactive');
    option('hours', 10).click();
    await settle(fixture);
    option('minutes', 15).click();
    await settle(fixture);
    expect(h.control.value).toBe('10:15');
    expect(h.control.touched).toBe(true);
    // El <label for> de Form Field nombra al disparador.
    expect(trigger('reactive').labels?.[0]?.textContent).toContain('Reactive');
    h.control.setValue(null);
    await settle(fixture);
    expect(trigger('reactive').getAttribute('aria-invalid')).toBe('true');
    expect(host('reactive').hasAttribute('data-invalid')).toBe(true);
    h.control.disable();
    await settle(fixture);
    expect(trigger('reactive').disabled).toBe(true);
  });

  it('Signal Forms: elige, obligatorio en la descripción y deshabilitado', async () => {
    const { h, fixture, trigger, option, open } = await setup();
    const t = trigger('signal');
    const described = (t.getAttribute('aria-describedby') ?? '').split(/\s+/);
    expect(described.map((id) => document.getElementById(id)?.textContent?.trim())).toContain(
      'obligatorio',
    );
    await open('signal');
    option('hours', 7).click();
    await settle(fixture);
    expect(h.data().time).toBe('07:00');
    h.signalLocked.set(true);
    await settle(fixture);
    expect(trigger('signal').disabled).toBe(true);
  });

  it('ngModel: en los dos sentidos', async () => {
    const { h, fixture, trigger, option, open } = await setup();
    await open('ng-model');
    option('minutes', 10).click();
    await settle(fixture);
    expect(h.model()).toBe('08:10');
    h.model.set('14:20');
    await settle(fixture);
    expect(trigger('ng-model').textContent?.trim()).toBe('14:20');
  });
});
