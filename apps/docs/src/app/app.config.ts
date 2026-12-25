import {
  ApplicationConfig,
  ErrorHandler,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { APP_BASE_HREF, ViewportScroller } from '@angular/common';
import { provideRouter, withInMemoryScrolling } from '@angular/router';
import {
  MIMI_ERROR_MESSAGES_ES,
  provideMimiErrorMessages,
} from '@/components/ui/form-field/error-messages';
import { MIMI_TOAST_TEXT_ES, provideMimiToastText } from '@/components/ui/toast/toast-texts';
import { MIMI_OVERLAY_TEXT_ES, provideMimiOverlayText } from '@/components/ui/utils/overlay-config';
import { MIMI_SIZE } from '@/components/ui/utils/size';
import { routes } from './app.routes';
import { SiteErrorHandler } from './core/asset-recovery';
import { SiteSizeService } from './core/site-size.service';
import { SITE_LOCALE, baseHrefFor, bootLocale } from './i18n/locale';
import { SiteLocaleService } from './i18n/site-locale.service';

/** El idioma de esta carga de la página (no cambia sin recargar: ver `switchLocale`). */
const BOOT_LOCALE = bootLocale();

/** Alto del header fijo (60px) más 16px, para que los anclas no queden debajo del header. */
const ANCHOR_OFFSET = 76;

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    { provide: ErrorHandler, useClass: SiteErrorHandler },
    provideRouter(
      routes,
      withInMemoryScrolling({ anchorScrolling: 'enabled', scrollPositionRestoration: 'enabled' }),
    ),
    provideAppInitializer(() => inject(ViewportScroller).setOffset([0, ANCHOR_OFFSET])),
    // El idioma (1.0-22): en inglés, las rutas de Angular van bajo /en/ (ver `baseHrefFor`), y
    // `SiteLocaleService` pone <html lang> y los hreflang de cada página.
    { provide: APP_BASE_HREF, useFactory: () => baseHrefFor(inject(SITE_LOCALE)) },
    provideAppInitializer(() => inject(SiteLocaleService).start()),
    // En español, los mensajes de error, de los toasts y de la hoja de los paneles en español; en
    // inglés, los predeterminados de Mimi. Archivos concretos: ni form-field (@angular/forms), ni
    // Toast, ni @angular/cdk en el bundle inicial.
    ...(BOOT_LOCALE === 'es'
      ? [
          provideMimiErrorMessages(MIMI_ERROR_MESSAGES_ES),
          provideMimiToastText(MIMI_TOAST_TEXT_ES),
          provideMimiOverlayText(MIMI_OVERLAY_TEXT_ES),
        ]
      : []),
    // Tamaño del sitio (sm por defecto, menú «Tema»): el contenedor `mimiSize` de toda la app.
    { provide: MIMI_SIZE, useExisting: SiteSizeService },
  ],
};
