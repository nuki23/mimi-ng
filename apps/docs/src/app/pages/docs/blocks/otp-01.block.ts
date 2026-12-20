import type { BlockPage } from './block-page.types';
import { pageFiles, pageInfo } from './page-code';
// Los archivos reales del Block, como texto (spec 10: TypeScript no tipa los import attributes).
// @ts-expect-error
import tsSource from '@/blocks/otp-01/otp-01' with { loader: 'text' };
// @ts-expect-error
import htmlSource from '@/blocks/otp-01/otp-01.html' with { loader: 'text' };

/** El Block otp-01, como configuración (1.0-20; D-6). */
export const OTP_01_BLOCK: BlockPage = {
  name: 'otp-01',
  kind: 'page',
  description:
    'Verificación con un código de 6 dígitos (Input OTP), con reenvío y cuenta regresiva. Encaja después del registro o del inicio de sesión.',
  purpose: 'Da la pantalla para confirmar un código de 6 dígitos, con reenvío y cuenta regresiva',
  whenToUse: [
    'El segundo paso del inicio de sesión',
    'Confirmar el correo o el teléfono después del registro',
  ],
  whenNotToUse: [
    { when: 'Solo el campo del código, en un formulario tuyo', use: ['input-otp'] },
    { when: 'Entrar con correo y contraseña', use: ['login-01'] },
  ],
  keywords: ['verificación', 'código', 'otp', '2fa', 'reenviar código', 'doble factor'],
  usage: {
    note: '`verify` sale con el código al completar los dígitos o al pulsar «Verify», una sola vez por código. Tu app lo comprueba y responde con `status` (vale para ese código: al escribir otro, vuelve a «idle»). En la vista previa, una verificación de mentira acepta `246810`.',
    code: [
      '// app.routes.ts (la línea que te da ng g mimi)',
      pageInfo('otp-01').routeLine,
      '',
      '// O dentro de otra página tuya, con tu verificación:',
      '<app-otp-page',
      '  [destination]="otp.maskedEmail()"',
      '  [status]="otp.status()"',
      '  [loading]="otp.checking()"',
      '  (verify)="otp.check($event)"',
      '  (resend)="otp.send()"',
      '  (changeDestination)="router.navigate([\'/signup\'])"',
      '/>',
    ].join('\n'),
  },
  accessibility: [
    'El foco empieza en el código, salvo que ya esté en otro lugar (por ejemplo, si el Block está en un diálogo); `[autofocus]="false"` lo apaga.',
    'El mensaje del código es un `role="status"` que describe el campo.',
    'El botón de reenvío lleva el tiempo en su texto; la cuenta no se anuncia cada segundo, solo cuando se puede pedir otro código.',
    'El código se puede pegar entero y el sistema puede proponerlo desde el SMS (`one-time-code`, de Input OTP).',
  ],
  components: ['input-otp', 'button', 'card'],
  // Como los genera ng g mimi otp-01 (B.11).
  files: pageFiles('otp-01', tsSource as string, htmlSource as string),
  states: [{ id: 'resend', label: 'Reenvío disponible' }],
  inputs: [
    {
      name: 'destination',
      type: 'string',
      default: "'a••••@example.com'",
      description: 'El correo o teléfono, ya enmascarado, que se muestra.',
    },
    { name: 'length', type: 'number', default: '6', description: 'Dígitos del código.' },
    {
      name: 'resendSeconds',
      type: 'number',
      default: '60',
      description: 'Segundos hasta poder pedir otro código.',
    },
    {
      name: 'status',
      type: "'idle' | 'error' | 'success'",
      default: "'idle'",
      description:
        'El resultado del último código enviado por verify. Tras un error se puede reintentar el mismo código; si respondes otra vez con el mismo status, pon loading mientras compruebas (así el error viejo no se ve antes de tu respuesta).',
    },
    {
      name: 'loading',
      type: 'boolean',
      default: 'false',
      description: 'Mientras compruebas el código: «Verifying…» y no envía otro.',
    },
    {
      name: 'autofocus',
      type: 'boolean',
      default: 'true',
      description: 'Foco en el código al aparecer (no si el foco ya está en otro lugar).',
    },
    { name: 'class', type: 'string', default: "''", description: 'Se mezcla con cn().' },
  ],
  outputs: [
    {
      name: 'verify',
      type: 'string',
      default: '—',
      description: 'El código completo, una sola vez por código.',
    },
    { name: 'resend', type: 'void', default: '—', description: 'Se pidió otro código.' },
    {
      name: 'changeDestination',
      type: 'void',
      default: '—',
      description: 'Se pulsó «Use another email».',
    },
  ],
};
