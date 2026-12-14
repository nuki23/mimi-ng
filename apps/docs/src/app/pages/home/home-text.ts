import { inject } from '@angular/core';
import { SITE_LOCALE } from '../../i18n/locale';

export interface HomeFeature {
  icon: 'git-merge' | 'layers' | 'arrow-left-right' | 'list-checks';
  title: string;
  body: string;
  /**
   * Etiqueta para lo que todavía no existe (del todo): «Próximamente», o qué parte falta.
   * Ninguna tarjeta enlaza a una página.
   */
  badge?: string;
}

/** Los textos de la portada en los dos idiomas (1.0-22). La vitrina tiene los suyos. */
const HOME_TEXT = {
  es: {
    preview: 'Vista previa',
    title: 'Los componentes son tuyos. Las actualizaciones también.',
    lead: [
      'Componentes para Angular 22 y Tailwind CSS 4 que una CLI copia a tu proyecto. Todo usa un solo prefijo,',
      ', el tema es opcional y tipado, y cuando actualizas, Mimi respeta los cambios que hiciste.',
    ],
    start: 'Empezar',
    components: 'Componentes',
    why: 'Por qué Mimi',
    features: [
      {
        icon: 'git-merge',
        title: 'Actualiza sin perder tus cambios',
        body: 'Los componentes que modificaste nunca se sobrescriben, y los que no tocaste se actualizan solos al volver a ejecutar ng g mimi. La actualización es de todo o nada: --dry-run te muestra el plan antes de escribir.',
      },
      {
        icon: 'layers',
        title: 'Un solo prefijo, cero capas',
        body: 'Todo se llama mimi: mimiBtn, mimiInput, mimiCard. Sin wrappers ni dependencias ocultas: el código que ves es el que corre.',
      },
      {
        icon: 'arrow-left-right',
        title: '¿Vienes de PrimeNG o NG-ZORRO? Te sentirás en casa',
        body: 'Los mismos conceptos, presets de tema tipados y una tabla de equivalencias para migrar componente por componente.',
        badge: 'Próximamente',
      },
      {
        icon: 'list-checks',
        title: 'Formularios listos: errores automáticos',
        body: 'mimi-form-field lee el estado del FormControl y muestra el mensaje correcto sin escribir un solo @if.',
      },
    ] as HomeFeature[],
    showcase: 'Hecho con Mimi',
    showcaseLead:
      'Un formulario real con Card, FormField, Input, Switch, Checkbox, Avatar, Badge, Button y Toast. Pruébalo.',
    blocks: [
      '¿Pantallas enteras? Mira los',
      ': inicio de sesión, registro, verificación, ajustes y precios.',
    ],
    footer: 'Mimi · Licencia MIT · Hecho para Angular',
  },
  en: {
    preview: 'Preview',
    title: 'The components are yours. So are the updates.',
    lead: [
      'Components for Angular 22 and Tailwind CSS 4 that a CLI copies into your project. Everything uses a single prefix,',
      ', the theme is optional and typed, and when you update, Mimi keeps the changes you made.',
    ],
    start: 'Get started',
    components: 'Components',
    why: 'Why Mimi',
    features: [
      {
        icon: 'git-merge',
        title: 'Update without losing your changes',
        body: 'Components you modified are never overwritten, and the ones you did not touch update themselves when you run ng g mimi again. The update is all or nothing: --dry-run shows you the plan before writing.',
      },
      {
        icon: 'layers',
        title: 'One prefix, zero layers',
        body: 'Everything is called mimi: mimiBtn, mimiInput, mimiCard. No wrappers and no hidden dependencies: the code you see is the code that runs.',
      },
      {
        icon: 'arrow-left-right',
        title: 'Coming from PrimeNG or NG-ZORRO? You will feel at home',
        body: 'The same concepts, typed theme presets and a table of equivalents to migrate one component at a time.',
        badge: 'Coming soon',
      },
      {
        icon: 'list-checks',
        title: 'Forms ready to go: automatic errors',
        body: 'mimi-form-field reads the FormControl state and shows the right message without writing a single @if.',
      },
    ] as HomeFeature[],
    showcase: 'Made with Mimi',
    showcaseLead:
      'A real form with Card, FormField, Input, Switch, Checkbox, Avatar, Badge, Button and Toast. Try it.',
    blocks: ['Whole screens? See the', ': sign in, sign up, verification, settings and pricing.'],
    footer: 'Mimi · MIT License · Made for Angular',
  },
};

export type HomeText = (typeof HOME_TEXT)['es'];

export function injectHomeText(): HomeText {
  return HOME_TEXT[inject(SITE_LOCALE)];
}
