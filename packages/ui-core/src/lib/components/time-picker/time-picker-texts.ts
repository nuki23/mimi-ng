import { InjectionToken, type Provider } from '@angular/core';

/** Textos de Time Picker, en archivo propio: se proveen sin llevar el componente al chunk inicial. */
export interface MimiTimePickerText {
  /** Nombre del panel. */
  pickTime: string;
  /** Nombres de las columnas. */
  hours: string;
  minutes: string;
  period: string;
  /** Descripción del disparador de un campo obligatorio (un `<button>` no admite `aria-required`). */
  required: string;
}

/** Textos predeterminados (inglés). */
export const MIMI_TIME_PICKER_TEXT_EN: MimiTimePickerText = {
  pickTime: 'Choose time',
  hours: 'Hours',
  minutes: 'Minutes',
  period: 'AM or PM',
  required: 'required',
};

/** Textos en español: `provideMimiTimePickerText(MIMI_TIME_PICKER_TEXT_ES)`. */
export const MIMI_TIME_PICKER_TEXT_ES: MimiTimePickerText = {
  pickTime: 'Elegir hora',
  hours: 'Horas',
  minutes: 'Minutos',
  period: 'a. m. o p. m.',
  required: 'obligatorio',
};

/** Textos activos. Sin `provideMimiTimePickerText`, los predeterminados en inglés. */
export const MIMI_TIME_PICKER_TEXT = new InjectionToken<MimiTimePickerText>(
  'MIMI_TIME_PICKER_TEXT',
  { providedIn: 'root', factory: () => MIMI_TIME_PICKER_TEXT_EN },
);

/** Cambia los textos de Time Picker. Lo que no definas sigue en inglés. */
export function provideMimiTimePickerText(text: Partial<MimiTimePickerText>): Provider {
  return { provide: MIMI_TIME_PICKER_TEXT, useValue: { ...MIMI_TIME_PICKER_TEXT_EN, ...text } };
}
