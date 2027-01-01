import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MimiBadge } from '@/components/ui/badge';
import { MimiButton } from '@/components/ui/button';
import { MimiCheckbox } from '@/components/ui/checkbox';
import { MimiColorPickerImports } from '@/components/ui/color-picker';
import { MimiCombobox } from '@/components/ui/combobox';
import { MimiCommand } from '@/components/ui/command';
import { MimiDatePicker } from '@/components/ui/date-picker';
import { MimiDateRangePicker } from '@/components/ui/date-range';
import { MimiFileUpload } from '@/components/ui/file-upload';
import { MimiInput } from '@/components/ui/input';
import { MimiInputMask } from '@/components/ui/input-mask';
import { MimiInputOtp } from '@/components/ui/input-otp';
import { MimiNumberInput } from '@/components/ui/number-input';
import { MimiPassword } from '@/components/ui/password';
import { MimiSelect } from '@/components/ui/select';
import { MimiSlider } from '@/components/ui/slider';
import { MimiSwitch } from '@/components/ui/switch';
import { MimiTagsInput } from '@/components/ui/tags-input';
import { MimiTextarea } from '@/components/ui/textarea';
import { MimiToggleGroupImports } from '@/components/ui/toggle-group';
import { controlDisabledStyles } from '@/components/ui/utils/control-styles';
import {
  choicePressStyles,
  fieldBoxStyles,
  fieldNativeStyles,
  fieldTriggerBoxStyles,
  fieldTriggerStyles,
} from '@/components/ui/utils/field-styles';
import { lightStyles } from '@/components/ui/utils/light';

/*
 * Lo que los componentes llevan puesto de verdad: se montan y se mira su DOM (F 8.15). Antes, estas
 * reglas buscaban en el código el nombre de cada pieza: pasaban aunque la pieza no llegara a ningún
 * elemento, y fallaban al mover una línea de sitio.
 */

@Component({
  imports: [
    MimiBadge,
    MimiButton,
    MimiCheckbox,
    MimiColorPickerImports,
    MimiCombobox,
    MimiCommand,
    MimiDatePicker,
    MimiDateRangePicker,
    MimiFileUpload,
    MimiInput,
    MimiInputMask,
    MimiInputOtp,
    MimiNumberInput,
    MimiPassword,
    MimiSelect,
    MimiSlider,
    MimiSwitch,
    MimiTagsInput,
    MimiTextarea,
    MimiToggleGroupImports,
  ],
  template: `
    <div data-test="Input"><input mimiInput aria-label="a" /></div>
    <div data-test="Textarea"><textarea mimiTextarea aria-label="a"></textarea></div>
    <div data-test="Select"><mimi-select aria-label="a" /></div>
    <div data-test="Combobox"><mimi-combobox aria-label="a" /></div>
    <div data-test="Combobox múltiple"><mimi-combobox aria-label="a" multiple /></div>
    <div data-test="Tags Input"><mimi-tags-input aria-label="a" /></div>
    <div data-test="Number Input"><mimi-number-input aria-label="a" /></div>
    <div data-test="Password">
      <mimi-password><input mimiInput type="password" aria-label="a" /></mimi-password>
    </div>
    <div data-test="Input Mask"><mimi-input-mask aria-label="a" mask="000" /></div>
    <div data-test="Input OTP"><mimi-input-otp aria-label="a" /></div>
    <div data-test="Date Picker"><mimi-date-picker aria-label="a" /></div>
    <div data-test="Date Range"><mimi-date-range-picker aria-label="a" /></div>
    <div data-test="Color Picker"><mimi-color-input aria-label="a" /></div>
    <div data-test="Panel de color"><mimi-color-picker aria-label="a" /></div>
    <div data-test="File Upload"><mimi-file-upload aria-label="a" /></div>
    <div data-test="Slider"><mimi-slider aria-label="a" /></div>
    <div data-test="Checkbox"><mimi-checkbox aria-label="a" /></div>
    <div data-test="Switch"><mimi-switch aria-label="a" /></div>
    <div data-test="Toggle Group">
      <mimi-toggle-group aria-label="a"
        ><button mimiToggleGroupItem value="x">X</button></mimi-toggle-group
      >
    </div>
    <div data-test="Button"><button mimiBtn>a</button></div>
    <div data-test="Badge"><span mimiBadge>a</span></div>
    <div data-test="Command"><mimi-command [items]="[]" /></div>
  `,
})
class Host {}

/** Control → lo que lleva puesto un mismo elemento suyo: piezas comunes o clases sueltas. */
const WORN: Readonly<Record<string, readonly string[]>> = {
  Input: [fieldNativeStyles],
  Textarea: [fieldNativeStyles],
  Select: [fieldTriggerBoxStyles],
  Combobox: [fieldBoxStyles],
  'Tags Input': [fieldBoxStyles],
  'Number Input': [fieldBoxStyles],
  Password: [fieldBoxStyles],
  'Input Mask': [fieldBoxStyles],
  'Input OTP': ['group-data-[readonly]/otp:bg-[color:var(--mimi-input-readonly)]'],
  'Date Picker': [fieldTriggerStyles],
  'Date Range': [fieldTriggerStyles],
  'Color Picker': [fieldTriggerStyles],
  'File Upload': [lightStyles],
  Slider: [
    'not-aria-disabled:not-aria-readonly:hover:shadow-[shadow:var(--mimi-slider-thumb-hover-shadow,0_0_0_6px_var(--mimi-ring-soft),var(--mimi-slider-thumb-shadow,var(--mimi-shadow-neutral)))]',
    'not-aria-disabled:not-aria-readonly:active:shadow-[shadow:var(--mimi-slider-thumb-active-shadow,0_0_0_8px_var(--mimi-ring-soft),var(--mimi-slider-thumb-shadow,var(--mimi-shadow-neutral)))]',
  ],
  Checkbox: [choicePressStyles],
  Switch: [choicePressStyles],
  'Toggle Group': ['in-data-readonly:cursor-default'],
  Button: [controlDisabledStyles],
};

const FIELD_TEXT = 'text-[length:var(--mimi-field-text,0.875rem)]';

describe('lo que los componentes llevan puesto', { timeout: 20_000 }, () => {
  async function setup() {
    const fixture = TestBed.createComponent(Host);
    document.body.appendChild(fixture.nativeElement);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    const elements = (name: string) => {
      const box = root.querySelector(`[data-test="${name}"]`)!;
      return Array.from(box.querySelectorAll<HTMLElement>('[class]'));
    };
    /** De esas clases, las que le faltan al elemento que más lleva. */
    const missing = (name: string, classes: string) =>
      elements(name)
        .map((el) => classes.split(' ').filter((token) => !el.classList.contains(token)))
        .reduce((a, b) => (b.length < a.length ? b : a));
    return { elements, missing };
  }

  afterEach(() => document.querySelectorAll('[ng-version]').forEach((el) => el.remove()));

  it('los 18 controles, su juego de estados común', async () => {
    const { missing } = await setup();
    expect(Object.keys(WORN).length).toBe(18);
    // El borde y el fondo en reposo los puede cambiar cada control (Select): no son estados.
    const base = /^(bg|border)-\[color:/;
    const wrong = Object.entries(WORN).flatMap(([name, pieces]) =>
      pieces.flatMap((piece) =>
        missing(name, piece)
          .filter((token) => !base.test(token))
          .map((token) => `${name}: ${token}`),
      ),
    );
    expect(wrong).toEqual([]);
  });

  it('al presionar se hunde y le crece el halo a un solo elemento de cada control', async () => {
    const { elements } = await setup();
    const sinks = (name: string) =>
      elements(name).filter((el) => /active\]?:scale-/.test(el.className));
    for (const name of ['Number Input', 'File Upload', 'Toggle Group', 'Select', 'Date Picker']) {
      // En Number Input, la caja entera (el número, − y +): los botones no se hunden aparte.
      expect(sinks(name).length, name).toBe(1);
      expect(sinks(name)[0].className, name).toMatch(/active\]?:ring-\[length:/);
    }
  });

  it('la luz, en la zona de File Upload, en Command y en Color Picker', async () => {
    const { elements } = await setup();
    for (const name of ['File Upload', 'Command', 'Panel de color'])
      expect(
        elements(name).some((el) => el.classList.contains('mimi-light')),
        name,
      ).toBe(true);
  });

  it('la letra de los campos sale de la escala, con su alto de línea', async () => {
    const { missing } = await setup();
    for (const name of [
      'Select',
      'Combobox',
      'Combobox múltiple',
      'Number Input',
      'Input Mask',
      'Tags Input',
      'Date Picker',
      'Date Range',
      'Color Picker',
    ])
      expect(missing(name, `${FIELD_TEXT} leading-5`), name).toEqual([]);
  });

  it('Textarea, Badge y Toggle Group: el token del tema va antes que la escala', async () => {
    const { missing } = await setup();
    const texts = {
      Textarea:
        'text-[length:max(var(--mimi-touch-text,0rem),var(--mimi-input-font-size,var(--mimi-field-text,0.875rem)))]',
      Badge: 'text-[length:var(--mimi-badge-font-size,var(--mimi-badge-text,0.75rem))]',
      'Toggle Group':
        'text-[length:var(--mimi-toggle-group-font-size,var(--mimi-toggle-group-text,0.84375rem))]',
    };
    for (const [name, text] of Object.entries(texts)) expect(missing(name, text), name).toEqual([]);
  });
});
