import { InjectionToken, type Provider } from '@angular/core';

/** Textos de Rating, en archivo propio (como Slider). */
export interface MimiRatingText {
  /** Nombre de cada estrella del control editable: «3 estrellas». */
  star: (count: number) => string;
  /** Nombre de la calificación de solo lectura: «3,5 de 5 estrellas». */
  value: (value: number, max: number) => string;
  /** Sin calificación (solo lectura). */
  none: string;
}

/** Textos predeterminados (inglés). */
export const MIMI_RATING_TEXT_EN: MimiRatingText = {
  star: (count) => `${count} ${count === 1 ? 'star' : 'stars'}`,
  value: (value, max) => `${value.toLocaleString('en')} out of ${max} stars`,
  none: 'No rating',
};

/** Textos en español: `provideMimiRatingText(MIMI_RATING_TEXT_ES)`. */
export const MIMI_RATING_TEXT_ES: MimiRatingText = {
  star: (count) => `${count} ${count === 1 ? 'estrella' : 'estrellas'}`,
  value: (value, max) => `${value.toLocaleString('es')} de ${max} estrellas`,
  none: 'Sin calificación',
};

/** Textos activos. Sin `provideMimiRatingText`, los predeterminados en inglés. */
export const MIMI_RATING_TEXT = new InjectionToken<MimiRatingText>('MIMI_RATING_TEXT', {
  providedIn: 'root',
  factory: () => MIMI_RATING_TEXT_EN,
});

/** Cambia los textos de Rating. Lo que no definas sigue en inglés. */
export function provideMimiRatingText(text: Partial<MimiRatingText>): Provider {
  return { provide: MIMI_RATING_TEXT, useValue: { ...MIMI_RATING_TEXT_EN, ...text } };
}
