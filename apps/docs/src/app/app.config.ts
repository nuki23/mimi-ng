import {
  ApplicationConfig,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { ViewportScroller } from '@angular/common';
import { provideRouter, withInMemoryScrolling } from '@angular/router';
import {
  MIMI_ERROR_MESSAGES_ES,
  provideMimiErrorMessages,
} from '@/components/ui/form-field/error-messages';
import { MIMI_TOAST_TEXT_ES, provideMimiToastText } from '@/components/ui/toast/toast-texts';
import { MIMI_OVERLAY_TEXT_ES, provideMimiOverlayText } from '@/components/ui/utils/overlay-config';
import { MIMI_SIZE } from '@/components/ui/utils/size';
import { routes } from './app.routes';
import { SiteSizeService } from './core/site-size.service';

/** Alto del header fijo (60px) más 16px, para que los anclas no queden debajo del header. */
const ANCHOR_OFFSET = 76;

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(
      routes,
      withInMemoryScrolling({ anchorScrolling: 'enabled', scrollPositionRestoration: 'enabled' }),
    ),
    provideAppInitializer(() => inject(ViewportScroller).setOffset([0, ANCHOR_OFFSET])),
    // El showcase muestra los mensajes de error en español (los predeterminados son en inglés).
    // Se importa el archivo concreto para no traer form-field (ni @angular/forms) al bundle inicial.
    provideMimiErrorMessages(MIMI_ERROR_MESSAGES_ES),
    // Los toasts viven en la raíz: el nombre de su región se lee aquí. Archivo concreto, sin Toast
    // ni @angular/cdk.
    provideMimiToastText(MIMI_TOAST_TEXT_ES),
    // La X y «Atrás» de la hoja de los paneles en el teléfono (R.34). Archivo sin @angular/cdk.
    provideMimiOverlayText(MIMI_OVERLAY_TEXT_ES),
    // Tamaño del sitio (sm por defecto, menú «Tema»): el contenedor `mimiSize` de toda la app.
    { provide: MIMI_SIZE, useExisting: SiteSizeService },
  ],
};
