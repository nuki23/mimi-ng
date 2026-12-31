import type { GuidePage } from '../../../guide-page/guide-page.types';
import {
  TESTING_CONFIRM,
  TESTING_DIALOG,
  TESTING_SELECT,
  TESTING_SETUP,
  TESTING_SETUP_ANGULAR,
} from './testing.data';

/** La guía «Pruebas» (0.13.0, F 7.10): cómo probar una pantalla que usa Mimi. */
export const TESTING_ES: GuidePage = {
  group: 'Guías',
  name: 'Pruebas',
  lead: 'Cómo probar una pantalla que usa Mimi con `ng test` (Vitest y jsdom): qué preparar una vez, y cómo abrir un Select, una confirmación y un diálogo.',
  sections: [
    {
      id: 'setup',
      title: 'Preparar jsdom',
      blocks: [
        {
          kind: 'text',
          text: 'jsdom no es un navegador: le falta `scrollIntoView`, que las listas (Select, Combobox, Command) llaman al mover la opción activa. Sin él, la prueba escribe «scrollIntoView is not a function». Se arregla una vez, en un archivo de preparación:',
        },
        { kind: 'code', code: TESTING_SETUP, lang: 'typescript', label: 'src/test-setup.ts' },
        { kind: 'code', code: TESTING_SETUP_ANGULAR, lang: 'json', label: 'angular.json' },
        {
          kind: 'text',
          text: 'jsdom tampoco calcula tamaños ni posiciones: para comprobar dónde se abre un panel o cómo se ve, usa un navegador de verdad (por ejemplo, con Playwright).',
        },
      ],
    },
    {
      id: 'panels',
      title: 'Paneles: Select, menús y Popover',
      blocks: [
        {
          kind: 'text',
          text: 'Los paneles se pintan al final del `<body>`: búscalos en `document` y no en `fixture.nativeElement`. Búscalos por su rol (`option`, `menuitem`, `dialog`), que no cambia entre versiones; las clases sí pueden cambiar.',
        },
        { kind: 'code', code: TESTING_SELECT, lang: 'angular-ts', label: 'Elegir en un Select' },
      ],
    },
    {
      id: 'confirm',
      title: 'Confirmaciones',
      blocks: [
        {
          kind: 'text',
          text: 'La función de `injectMimiConfirm()` responde cuando el diálogo termina de cerrarse, y `whenStable()` no espera ese momento. Espera el resultado con `vi.waitFor`:',
        },
        { kind: 'code', code: TESTING_CONFIRM, lang: 'angular-ts', label: 'Aceptar un Confirm' },
      ],
    },
    {
      id: 'dialog-content',
      title: 'El contenido de un diálogo',
      blocks: [
        {
          kind: 'text',
          text: 'Un componente que usa piezas de Dialog (`mimiDialogTitle`, `mimiDialogClose`) no se puede crear solo: Angular responde «No provider found for `MimiDialogRef`» (NG0201). Créalo dentro de un diálogo abierto:',
        },
        { kind: 'code', code: TESTING_DIALOG, lang: 'angular-ts', label: 'Un diálogo abierto' },
      ],
    },
  ],
};
