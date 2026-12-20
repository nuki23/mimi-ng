import type { BlockPage } from './block-page.types';
import { pageFiles, pageInfo } from './page-code';
// Los archivos reales del Block, como texto (spec 10: TypeScript no tipa los import attributes).
// @ts-expect-error
import tsSource from '@/blocks/settings-01/settings-01' with { loader: 'text' };
// @ts-expect-error
import htmlSource from '@/blocks/settings-01/settings-01.html' with { loader: 'text' };

/** El Block settings-01, como configuración (1.0-20; D-6). */
export const SETTINGS_01_BLOCK: BlockPage = {
  name: 'settings-01',
  kind: 'page',
  description:
    'Ajustes de cuenta de un producto SaaS: perfil, notificaciones, seguridad y facturación, con navegación lateral (pestañas verticales; píldoras en móvil) y una barra de «cambios sin guardar».',
  purpose: 'Da la pantalla de ajustes de una cuenta, con secciones y aviso de cambios sin guardar',
  whenToUse: [
    'El perfil, las notificaciones, la seguridad y la facturación de un producto SaaS',
    'Ajustes que se guardan todos juntos',
  ],
  whenNotToUse: [
    { when: 'Uno o dos ajustes sueltos, con efecto inmediato', use: ['switch'] },
    { when: 'Editar pocos datos sin salir de la página', use: ['dialog', 'sheet'] },
  ],
  keywords: ['ajustes', 'configuración', 'cuenta', 'perfil', 'preferencias', 'facturación'],
  usage: {
    note: 'Dale tus datos con `profile`, `preferences`, `sessions` y `plan` (sin ellos, los del ejemplo). La barra aparece cuando el formulario es distinto de esos datos y se va al volver a ellos, al descartar o al guardar. «Delete account» y «Save» son salidas: el Block no confirma ni avisa; aquí, cómo enchufarle `mimi-confirm` y un Toast.',
    code: [
      '// app.routes.ts (la línea que te da ng g mimi)',
      pageInfo('settings-01').routeLine,
      '',
      '// Conecta tus datos en settings.ts, o úsala dentro de otra página tuya:',
      "import { SettingsPage, type SettingsPageValue } from './pages/settings/settings';",
      "import { injectMimiConfirm } from '@/components/ui/confirm';",
      "import { injectMimiToast } from '@/components/ui/toast';",
      '',
      '@Component({',
      '  imports: [SettingsPage],',
      '  template: `<app-settings-page',
      '    [profile]="account.profile()"',
      '    [saving]="saving()"',
      '    (saved)="save($event)"',
      '    (deleteAccount)="remove()"',
      '  />`,',
      '})',
      'export class AccountPage {',
      '  private readonly confirm = injectMimiConfirm();',
      '  private readonly toast = injectMimiToast();',
      '  readonly saving = signal(false);',
      '',
      '  async save(value: SettingsPageValue) {',
      '    this.saving.set(true);',
      '    await this.account.update(value);',
      '    this.saving.set(false);',
      "    this.toast.success('Changes saved');",
      '  }',
      '',
      '  async remove() {',
      '    const ok = await this.confirm({',
      "      title: 'Delete your account?',",
      "      description: 'Your data is deleted after 30 days.',",
      "      tone: 'danger',",
      '    });',
      '    if (ok) await this.account.delete();',
      '  }',
      '}',
    ].join('\n'),
  },
  accessibility: [
    'Una sola lista de pestañas: vertical en escritorio (↑/↓) y horizontal en móvil (←/→); cambia en vivo con el ancho.',
    'Cada interruptor se nombra con su título y su descripción lo describe (`aria-describedby`).',
    'El contador de la biografía describe el campo y no se anuncia con cada tecla. La barra de cambios es un `role="status"`.',
    'La barra de asientos es un Progress con su nombre («Seats used»).',
  ],
  components: [
    'tabs',
    'input',
    'textarea',
    'switch',
    'avatar',
    'badge',
    'progress',
    'button',
    'card',
    'separator',
    'form-field',
  ],
  // Como los genera ng g mimi settings-01 (B.11).
  files: pageFiles('settings-01', tsSource as string, htmlSource as string),
  states: [
    { id: 'notifications', label: 'Notificaciones' },
    { id: 'security', label: 'Seguridad' },
    { id: 'billing', label: 'Facturación' },
    { id: 'saving', label: 'Guardando' },
  ],
  inputs: [
    {
      name: 'profile',
      type: 'SettingsPageProfile',
      default: 'el del ejemplo',
      description: 'Nombre, usuario, biografía, iniciales y foto (avatarSrc).',
    },
    {
      name: 'preferences',
      type: 'SettingsPagePreferences',
      default: 'el del ejemplo',
      description: 'Los interruptores de las tres secciones.',
    },
    {
      name: 'sessions',
      type: 'SettingsPageSession[]',
      default: 'dos de ejemplo',
      description: 'Dispositivo, lugar y hora; current marca «This session».',
    },
    {
      name: 'plan',
      type: 'SettingsPagePlan',
      default: 'el del ejemplo',
      description: 'Plan, precio por persona (con Intl y LOCALE_ID), asientos, tarjeta y factura.',
    },
    {
      name: 'saving',
      type: 'boolean',
      default: 'false',
      description: 'Mientras guardas: «Saving…».',
    },
    {
      name: 'tab',
      type: "'profile' | 'notifications' | 'security' | 'billing'",
      default: "'profile'",
      description: 'La sección elegida. Admite [(tab)].',
    },
    { name: 'class', type: 'string', default: "''", description: 'Se mezcla con cn().' },
  ],
  outputs: [
    {
      name: 'saved',
      type: 'SettingsPageValue',
      default: '—',
      description: 'El formulario válido al pulsar «Save».',
    },
    { name: 'avatarChange', type: 'void', default: '—', description: '«Change photo».' },
    { name: 'avatarRemove', type: 'void', default: '—', description: '«Remove».' },
    {
      name: 'sessionEnd',
      type: 'string',
      default: '—',
      description: '«Sign out» en una sesión: su id.',
    },
    {
      name: 'deleteAccount',
      type: 'void',
      default: '—',
      description: '«Delete account». Confírmalo en tu app.',
    },
    { name: 'changePlan', type: 'void', default: '—', description: '«Change plan».' },
  ],
};
