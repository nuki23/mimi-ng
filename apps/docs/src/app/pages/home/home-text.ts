import { inject } from '@angular/core';
import { SITE_LOCALE } from '../../i18n/locale';

/**
 * Cuántos componentes y Blocks tiene Mimi: los del menú de la documentación (`home-page.spec.ts`
 * comprueba que coinciden). Como número fijo para que el menú entero no vaya en la portada.
 */
export const HOME_COUNTS = { components: 54, blocks: 9 } as const;

/**
 * Los textos del primer bloque de la portada, en los dos idiomas (1.0-16). Los de las secciones de
 * abajo, en `sections-text.ts`, y los de la app de ejemplo, en `live/demo-text.ts`: cada uno llega
 * con lo suyo, después del título.
 */
const HOME_TEXT = {
  es: {
    changelog: 'versiones y cambios',
    title: ['Los componentes son tuyos.', 'Las actualizaciones también.'],
    lead: `${HOME_COUNTS.components} componentes accesibles para Angular que se copian a tu proyecto. Cámbialos como quieras; al actualizar, Mimi respeta lo que hiciste.`,
    start: 'Empezar',
    components: 'Ver los componentes',
    demo: 'Ejemplo de una app hecha con Mimi',
  },
  en: {
    changelog: 'versions and changes',
    title: ['The components are yours.', 'So are the updates.'],
    lead: `${HOME_COUNTS.components} accessible components for Angular that are copied into your project. Change them however you like; when you update, Mimi respects what you did.`,
    start: 'Get started',
    components: 'See the components',
    demo: 'Example of an app made with Mimi',
  },
};

export type HomeText = (typeof HOME_TEXT)['es'];

export function injectHomeText(): HomeText {
  return HOME_TEXT[inject(SITE_LOCALE)];
}
