import { ErrorHandler, Injectable } from '@angular/core';

/**
 * Recuperación de un JS o CSS del sitio que no carga (25/12/2026). Durante un despliegue,
 * Cloudflare puede contestar `index.html` (200) por un archivo con hash que todavía no tiene o ya
 * no tiene, y el navegador guarda ese HTML como si fuera el archivo.
 *
 * Lo hace el primer script de `index.html`, en línea, porque también tiene que funcionar cuando lo
 * que falla es `main`:
 *
 * 1. **Ve el fallo:** el evento `error` de un `<script>` o un `<link>` del sitio, el
 *    `unhandledrejection` de un `import()` y, en Chrome, que no avisa si una hoja llega como HTML,
 *    el tipo de la respuesta (`PerformanceObserver`). Lo que Angular captura se lo pasa este archivo: la ruta
 *    que no carga (`NavigationError`, en `app.ts`, con la página pedida, porque la barra de
 *    direcciones todavía tiene la anterior) y el bloque `@defer` sin `@error` (NG0750).
 * 2. **Pide otra vez** con `cache: 'reload'` los JS y CSS del sitio que la página intentó cargar
 *    (cambia lo que el navegador guardó) y **recarga una vez**. Antes espera a que la página termine
 *    de leerse, para no dejar fuera un archivo que todavía no apareció.
 * 3. **Sin bucles:** antes de recargar deja una marca en `sessionStorage` (una por iframe). Con la
 *    marca puesta no recarga: muestra un aviso con un botón. Sin `sessionStorage`, solo avisa.
 *
 * La marca lleva de qué fue el fallo. `start` (los archivos de `index.html` y la ruta): que la app
 * arranque prueba que ya cargan, y se borra. `part` (un `@defer`, `components.css`, otro
 * `import()`): la app arranca bien aunque sigan fallando, así que borrarla ahí haría un bucle;
 * caduca a los 10 minutos.
 *
 * No hace nada sin conexión, ni si nadie contesta, ni con archivos de otro dominio. Los `import()`
 * que el sitio captura (el resaltado de código, la precarga de rutas) no cuentan: la página sigue.
 */
interface AssetRecovery {
  /** `page`: la dirección que se estaba abriendo, si falló una navegación. */
  failed(error: unknown, page?: string): void;
  /** La app arrancó: la primera página ya está. */
  started(): void;
}

/**
 * El script de `index.html`; no está en las pruebas unitarias. Se lee una vez, al cargar: al
 * recargar, Safari corta los `import()` de esta página cuando `globalThis` ya es la página nueva,
 * y leerlo en ese momento le pasaría a ella un fallo que no es suyo.
 */
export const assetRecovery = (globalThis as { mimiRecovery?: AssetRecovery }).mimiRecovery;

/** El de Angular, que además le pasa los errores a la recuperación (ella elige los de carga). */
@Injectable()
export class SiteErrorHandler extends ErrorHandler {
  override handleError(error: unknown): void {
    super.handleError(error);
    assetRecovery?.failed(error);
  }
}
