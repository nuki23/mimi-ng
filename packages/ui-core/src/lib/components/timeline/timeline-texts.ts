import { InjectionToken, type Provider } from '@angular/core';

/** Textos de Timeline: el estado de cada paso, solo para los lectores de pantalla. */
export interface MimiTimelineText {
  done: string;
  current: string;
  upcoming: string;
}

/** Textos predeterminados (inglés). */
export const MIMI_TIMELINE_TEXT_EN: MimiTimelineText = {
  done: 'Completed',
  current: 'Current step',
  upcoming: 'Upcoming',
};

/** Textos en español: `provideMimiTimelineText(MIMI_TIMELINE_TEXT_ES)`. */
export const MIMI_TIMELINE_TEXT_ES: MimiTimelineText = {
  done: 'Hecho',
  current: 'Paso actual',
  upcoming: 'Pendiente',
};

/** Textos activos. Sin `provideMimiTimelineText`, los predeterminados en inglés. */
export const MIMI_TIMELINE_TEXT = new InjectionToken<MimiTimelineText>('MIMI_TIMELINE_TEXT', {
  providedIn: 'root',
  factory: () => MIMI_TIMELINE_TEXT_EN,
});

/** Cambia los textos de Timeline. Lo que no definas sigue en inglés. */
export function provideMimiTimelineText(text: Partial<MimiTimelineText>): Provider {
  return { provide: MIMI_TIMELINE_TEXT, useValue: { ...MIMI_TIMELINE_TEXT_EN, ...text } };
}
