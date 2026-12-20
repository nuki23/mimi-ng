import type { BlockPage } from './block-page.types';
import { pageFiles, pageInfo } from './page-code';
// Los archivos reales del Block, como texto (spec 10: TypeScript no tipa los import attributes).
// @ts-expect-error
import tsSource from '@/blocks/signup-01/signup-01' with { loader: 'text' };
// @ts-expect-error
import htmlSource from '@/blocks/signup-01/signup-01.html' with { loader: 'text' };

/** El Block signup-01, como configuración (1.0-20; D-6). */
export const SIGNUP_01_BLOCK: BlockPage = {
  name: 'signup-01',
  kind: 'page',
  description:
    'Registro que guía mientras escribes: mensajes al salir de cada campo, el medidor de Password con sus reglas, confirmación de la contraseña y un botón que dice qué falta.',
  purpose: 'Da la pantalla para crear una cuenta, con ayuda en cada campo mientras se escribe',
  whenToUse: [
    'El registro de una aplicación con correo y contraseña',
    'Contraseñas que deben cumplir unas reglas',
  ],
  whenNotToUse: [
    { when: 'Entrar con una cuenta que ya existe', use: ['login-01', 'login-02'] },
    { when: 'Un registro largo, dividido en pasos', use: ['stepper'] },
  ],
  keywords: ['registro', 'crear cuenta', 'signup', 'alta', 'contraseña segura', 'formulario'],
  usage: {
    note: 'Es tu página: pega la línea en tus rutas y conecta `submitted` con tu registro. Escribe en la vista previa para ver los mensajes: aparecen al salir de cada campo y, una vez tocado, cambian mientras escribes. «Fuerte» son las cuatro reglas del medidor; el Block las pasa a `mimi-password` y las usa para su validador (una sola lista, con los textos de `provideMimiPasswordText`).',
    code: [
      '// app.routes.ts (la línea que te da ng g mimi)',
      pageInfo('signup-01').routeLine,
      '',
      '// O dentro de otra página tuya:',
      '<app-signup-page',
      '  [loading]="auth.loading()"',
      '  [error]="auth.error()"',
      '  termsHref="/terms"',
      '  privacyHref="/privacy"',
      '  signinHref="/login"',
      '  (submitted)="auth.signUp($event)"',
      '/>',
    ].join('\n'),
  },
  accessibility: [
    '«Create account» no usa `disabled`: con `aria-disabled` sigue enfocable y su nota (lo que falta) está en su `aria-describedby`. Al pulsarlo incompleto, marca todo y lleva el foco al primer campo con error.',
    'Los mensajes de error y de «válido» describen su campo; el medidor anuncia el nivel.',
    'Las dos contraseñas llevan `autocomplete="new-password"`, para que el gestor proponga una.',
  ],
  components: ['input', 'password', 'checkbox', 'button', 'form-field'],
  // Como los genera ng g mimi signup-01 (B.11).
  files: pageFiles('signup-01', tsSource as string, htmlSource as string),
  states: [
    { id: 'loading', label: 'Cargando' },
    { id: 'error', label: 'Con error' },
  ],
  inputs: [
    {
      name: 'loading',
      type: 'boolean',
      default: 'false',
      description: 'Mientras creas la cuenta: «Creating account…» y no reenvía.',
    },
    {
      name: 'error',
      type: 'string | null',
      default: 'null',
      description: 'Error de tu servidor (correo ya registrado…), en un role="alert".',
    },
    { name: 'termsHref', type: 'string', default: "'#'", description: 'Enlace «Terms».' },
    {
      name: 'privacyHref',
      type: 'string',
      default: "'#'",
      description: 'Enlace «Privacy Notice».',
    },
    { name: 'signinHref', type: 'string', default: "'#'", description: 'Enlace «Sign in».' },
    { name: 'class', type: 'string', default: "''", description: 'Se mezcla con cn().' },
  ],
  outputs: [
    {
      name: 'submitted',
      type: '{ name, email, password }',
      default: '—',
      description: 'Formulario completo enviado (SignupPageValue).',
    },
  ],
};
