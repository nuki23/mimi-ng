import { inject } from '@angular/core';
import { SITE_LOCALE } from '../../i18n/locale';

/** Los textos de la vitrina de la portada en los dos idiomas (1.0-22). */
const SHOWCASE_TEXT = {
  es: {
    preferences: {
      title: 'Preferencias del proyecto',
      description: 'Elige cómo te avisamos de los cambios.',
      name: 'Nombre del proyecto',
      nameValue: 'panel-ventas',
      email: 'Correo de avisos',
      placeholder: 'equipo@empresa.com',
      verify: 'Verificar',
      weekly: 'Resumen semanal',
      weeklyHint: 'Un correo cada lunes con los cambios.',
      notify: 'Avisarme cuando haya una versión nueva de Mimi',
      cancel: 'Cancelar',
      save: 'Guardar cambios',
      valid: 'El correo es válido.',
      saved: 'Cambios guardados.',
    },
    team: {
      title: 'Equipo',
      description: (n: number) => `${n} personas con acceso.`,
      invite: 'Invitar persona',
      read: 'Lectura',
    },
    toasts: {
      title: 'Avisos',
      description: 'Toast en tres tamaños: pruébalos.',
      button: 'Aviso',
      saved: 'Preferencias guardadas',
      size: (size: string) => `Un aviso de tamaño ${size}.`,
    },
  },
  en: {
    preferences: {
      title: 'Project preferences',
      description: 'Choose how we notify you of changes.',
      name: 'Project name',
      nameValue: 'sales-dashboard',
      email: 'Notification email',
      placeholder: 'team@company.com',
      verify: 'Verify',
      weekly: 'Weekly summary',
      weeklyHint: 'An email every Monday with the changes.',
      notify: 'Notify me when there is a new Mimi version',
      cancel: 'Cancel',
      save: 'Save changes',
      valid: 'The email is valid.',
      saved: 'Changes saved.',
    },
    team: {
      title: 'Team',
      description: (n: number) => `${n} people with access.`,
      invite: 'Invite someone',
      read: 'Read-only',
    },
    toasts: {
      title: 'Notifications',
      description: 'Toast in three sizes: try them.',
      button: 'Toast',
      saved: 'Preferences saved',
      size: (size: string) => `A ${size} toast.`,
    },
  },
};

export type ShowcaseText = (typeof SHOWCASE_TEXT)['es'];

export function injectShowcaseText(): ShowcaseText {
  return SHOWCASE_TEXT[inject(SITE_LOCALE)];
}
