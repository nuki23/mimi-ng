import type { BlockPage } from './block-page.types';
import { pageFiles, pageUsage } from './page-code';
// Los archivos reales del Block, como texto (spec 10: TypeScript no tipa los import attributes).
// @ts-expect-error
import tsSource from '@/blocks/login-02/login-02' with { loader: 'text' };
// @ts-expect-error
import htmlSource from '@/blocks/login-02/login-02.html' with { loader: 'text' };

/** El Block login-02 (B.3), como configuración (1.0-20; D-6). */
export const LOGIN_02_BLOCK: BlockPage = {
  name: 'login-02',
  kind: 'page',
  description:
    'Inicio de sesión en dos columnas: el formulario a un lado y tu imagen con un testimonio en vidrio al otro. En móvil, la imagen es un banner arriba.',
  purpose: 'Da una pantalla de acceso a dos columnas, con tu imagen y un testimonio',
  whenToUse: [
    'Productos que quieren mostrar su marca al entrar',
    'Tener una buena imagen para ocupar media pantalla',
  ],
  whenNotToUse: [
    { when: 'Un acceso sencillo y centrado, sin imagen', use: ['login-01'] },
    { when: 'Crear una cuenta nueva', use: ['signup-01'] },
  ],
  keywords: ['inicio de sesión', 'login', 'dos columnas', 'imagen', 'testimonio', 'marca'],
  usage: {
    note: 'Es tu página: pega la línea en tus rutas y da tu imagen con `imageSrc`. Si ya tienes `login-01` en `pages/login`, ponle otro nombre: `ng g mimi login-02 --name sign-in`. Sin imagen se ve un degradado neutro. El testimonio está escrito en la plantilla: cámbialo ahí. El Block no trae archivos de imagen (la CLI solo copia texto).',
    code: pageUsage('login-02', 'Auth', [
      'imageSrc="/img/login.jpg"',
      '[loading]="auth.loading()"',
      '[error]="auth.error()"',
      '(submitted)="auth.signIn($event)"',
      '(sso)="auth.signInWithSso()"',
    ]),
  },
  accessibility: [
    'La imagen es decorativa (`alt=""`) salvo que des `imageAlt`.',
    'El testimonio es un `figure` con `blockquote` y `figcaption`. Con «reducir transparencia», el vidrio pasa a un fondo sólido. Comprueba el contraste del texto sobre tu imagen, en claro y en oscuro.',
    'Como login-01: foco al primer error, error en un `role="alert"` y `aria-busy` al cargar.',
  ],
  components: ['input', 'button', 'form-field', 'avatar'],
  // Como los genera ng g mimi login-02 (B.11).
  files: pageFiles('login-02', tsSource as string, htmlSource as string),
  states: [
    { id: 'image', label: 'Con imagen' },
    { id: 'loading', label: 'Cargando' },
    { id: 'error', label: 'Con error' },
  ],
  inputs: [
    {
      name: 'imageSrc',
      type: 'string | null',
      default: 'null',
      description: 'Tu imagen. Sin ella, un degradado neutro.',
    },
    {
      name: 'imageAlt',
      type: 'string',
      default: "''",
      description: 'Texto alternativo; vacío: la imagen es decorativa.',
    },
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
    {
      name: 'signupHref',
      type: 'string',
      default: "'#'",
      description: 'Enlace «Create an account».',
    },
    { name: 'class', type: 'string', default: "''", description: 'Se mezcla con cn().' },
  ],
  outputs: [
    {
      name: 'submitted',
      type: '{ email, password }',
      default: '—',
      description: 'Formulario válido enviado (LoginPageValue).',
    },
    { name: 'sso', type: 'void', default: '—', description: 'Se pulsó «Sign in with SSO».' },
  ],
};
