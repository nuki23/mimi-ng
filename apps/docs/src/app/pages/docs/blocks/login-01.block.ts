import type { BlockPage } from './block-page.types';
import { pageFiles, pageInfo } from './page-code';
// Los archivos reales del Block, como texto (spec 10: TypeScript no tipa los import attributes).
// @ts-expect-error
import tsSource from '@/blocks/login-01/login-01' with { loader: 'text' };
// @ts-expect-error
import htmlSource from '@/blocks/login-01/login-01.html' with { loader: 'text' };

/** El Block login-01 (B.2), como configuración (1.0-20; D-6). */
export const LOGIN_01_BLOCK: BlockPage = {
  name: 'login-01',
  kind: 'page',
  description:
    'Inicio de sesión centrado: correo, contraseña con mostrar u ocultar, «recordarme» y botones de Google y GitHub. Listo para enchufar a tu autenticación con una salida.',
  purpose: 'Da la pantalla para entrar con correo y contraseña, o con otra cuenta',
  whenToUse: [
    'El acceso de una aplicación, en una tarjeta centrada',
    'Una pantalla sobria, sin imagen de marca',
  ],
  whenNotToUse: [
    { when: 'Un acceso con imagen y testimonio al lado', use: ['login-02'] },
    { when: 'Crear una cuenta nueva', use: ['signup-01'] },
    { when: 'Solo el campo de la contraseña', use: ['password'] },
  ],
  keywords: ['inicio de sesión', 'login', 'acceso', 'entrar', 'google', 'github'],
  usage: {
    note: 'Es tu página: pega la línea en tus rutas y conecta el envío con tu autenticación en `login.ts` (o úsala dentro de otra página, con sus entradas y salidas). Los textos están en inglés y en la plantilla (`login.html`): cámbialos ahí. El formulario usa Signal Forms; los mensajes de error salen de `provideMimiErrorMessages`.',
    code: [
      '// app.routes.ts (la línea que te da ng g mimi)',
      pageInfo('login-01').routeLine,
      '',
      '// O dentro de otra página tuya, con tu autenticación:',
      '<app-login-page',
      '  [loading]="auth.loading()"',
      '  [error]="auth.error()"',
      '  signupHref="/signup"',
      '  (submitted)="auth.signIn($event)"',
      '  (provider)="auth.signInWith($event)"',
      '/>',
    ].join('\n'),
  },
  accessibility: [
    'Un solo `h1`, que da nombre al formulario.',
    'Al enviar con errores, se marcan todos los campos y el foco va al primero con error.',
    'El error de tu servidor sale en un `role="alert"` que está siempre en la página, encima del botón.',
    'Cargando: el botón dice «Signing in…», lleva `aria-busy` y `aria-disabled` (sigue enfocable) y el giro se detiene con «reducir movimiento».',
    'La trama de puntos y los íconos de las redes son decorativos.',
  ],
  components: ['card', 'input', 'password', 'checkbox', 'button', 'form-field', 'separator'],
  // Como los genera ng g mimi login-01 (B.11).
  files: pageFiles('login-01', tsSource as string, htmlSource as string),
  states: [
    { id: 'loading', label: 'Cargando' },
    { id: 'error', label: 'Con error' },
  ],
  inputs: [
    {
      name: 'loading',
      type: 'boolean',
      default: 'false',
      description: 'Mientras compruebas las credenciales: «Signing in…» y no reenvía.',
    },
    {
      name: 'error',
      type: 'string | null',
      default: 'null',
      description: 'Error de tu servidor, en un role="alert" encima del botón.',
    },
    { name: 'forgotHref', type: 'string', default: "'#'", description: 'Enlace «Forgot it?».' },
    { name: 'signupHref', type: 'string', default: "'#'", description: 'Enlace «Sign up».' },
    { name: 'class', type: 'string', default: "''", description: 'Se mezcla con cn().' },
  ],
  outputs: [
    {
      name: 'submitted',
      type: '{ email, password, remember }',
      default: '—',
      description: 'Formulario válido enviado (LoginPageValue).',
    },
    {
      name: 'provider',
      type: "'google' | 'github'",
      default: '—',
      description: 'Se pulsó el botón de una red.',
    },
  ],
};
