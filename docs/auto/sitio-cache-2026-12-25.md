# El sitio durante un despliegue: caché y recuperación (25/12/2026)

Rama `auto/sitio-cache-2026-12-25`, desde `main` en `30294b6c`. Modo autónomo, un solo push. Solo el sitio: nada de `packages/` ni de la versión de la CLI.

**El problema** (comprobado por el usuario en ng.mimiworks.dev): a mitad de un despliegue, Cloudflare contesta `index.html` con 200 por un archivo con hash que no tiene, y `_headers` le ponía a esa respuesta un año de caché. La página quedaba sin estilos o en blanco, y recargar no la arreglaba.

## Qué cambia

1. **`_headers`:** los archivos con hash pasan a `public, max-age=0, must-revalidate`. Lo comprueba `public-files.spec.ts`.
2. **`index.html`:** el primer script, en línea, detecta un JS o CSS del sitio que no carga, vuelve a pedir sin caché los que la página intentó cargar y recarga una sola vez. Si vuelve a fallar, muestra un aviso con un botón.
3. **`core/asset-recovery.ts`, `app.ts` y `app.config.ts`:** pasan al script lo que Angular captura: la ruta que no carga (`NavigationError`) y el `@defer` que falla (NG0750).
4. **`docs/proceso/release.md`:** después de fusionar, esperar a que Cloudflare termine antes de abrir el sitio.

`vite:preloadError` no aplica: el build es de esbuild y no lo emite.

## Primera carga

|              | Antes                     | Después                   | Diferencia    |
| ------------ | ------------------------- | ------------------------- | ------------- |
| JS inicial   | 308,07 kB / 99,41 kB gzip | 308,47 kB / 99,56 kB gzip | +0,40 / +0,15 |
| CSS global   | 167,57 kB / 25,90 kB gzip | 167,57 kB / 25,90 kB gzip | 0 / 0         |
| `index.html` | 45,03 kB / 8,34 kB gzip   | 51,73 kB / 10,69 kB gzip  | +6,71 / +2,35 |

El crecimiento de `index.html` es el script: Angular no reduce los scripts en línea.

**Costo de la caché nueva:** quien vuelve pregunta por cada archivo en vez de usar el guardado. En la portada son 67 archivos con hash, contando los diferidos y los precargados. Sin cambios, cada respuesta es un 304 sin cuerpo.

## Lo que apareció al probar

- **Chrome no avisa si una hoja de estilos llega como HTML:** ni `error` ni `load`. El script mira además el tipo de la respuesta (`PerformanceObserver`).
- **Safari, tras recargar:** el Angular de la página anterior seguía avisando de sus `import()` cortados, y el aviso llegaba a la página nueva, que mostraba el mensaje sin motivo. Corregido: cada página se queda con su propio script.
- **Safari no siempre dice qué archivo falló.** Sin ese dato, solo cuenta lo que avisa Angular.
- **En un teléfono y sin estilos**, el aviso abajo y centrado quedaba cortado. Va arriba y a la izquierda.

## Decisiones por defecto

- **Cuándo se borra la marca.** Con un fallo de `main`, de la hoja global o de la ruta, al arrancar la app. Con un `@defer` o `components.css`, a los 10 minutos: la app arranca bien aunque sigan fallando, y borrarla al arrancar haría un bucle.
- **Si falla la página de un enlace**, se carga la página pedida, no la anterior.

## Alternativa: un Worker con código (no se hizo)

Un Worker con `not_found_handling: "none"` se ejecutaría solo cuando ningún archivo coincide con la ruta. A `/main-*`, `/chunk-*`, `/polyfills-*` y `/styles-*` les contestaría **404 con `no-store`**; a lo demás, `index.html`.

- **Ventajas:** corrige la causa, porque el HTML nunca se guarda como JS o CSS. Los archivos con hash recuperarían `immutable`, sin las preguntas de cada visita. También permitiría un 404 real para las páginas que no existen.
- **Costo:** código propio que mantener y probar en el despliegue. Cada página que se abre directamente, salvo la portada, contaría como una ejecución (100.000 al día en el plan gratis; los archivos estáticos son gratis e ilimitados). `_headers` no se aplica a lo que contesta el Worker: sus cabeceras irían en el código.
- **La recuperación seguiría haciendo falta** para quien ya tiene una respuesta mala guardada y para un archivo que desaparece a mitad de una visita.

Sale de la documentación de Cloudflare ([rutas](https://developers.cloudflare.com/workers/static-assets/routing/worker-script/), [cabeceras](https://developers.cloudflare.com/workers/static-assets/headers/) y [costos](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/)); no está probado.

## Pruebas

`e2e/asset-recovery.spec.ts`, 16 pruebas en los cinco navegadores, con su propio servidor (`bad-deploy.ts`) y la caché encendida:

- **Una sola recarga y la página bien:** la hoja global, `main`, los dos ya guardados por un año, `components.css`, el chunk de una ruta (al abrirla y desde un enlace) y el de un `@defer`.
- **Siempre falla:** aviso, sin bucle, con `main`, la hoja global, una ruta, un `@defer` y `components.css`. El botón recarga una vez por clic y arregla la página cuando el servidor se arregla. También en inglés y sin `sessionStorage`.
- **No actúa:** sin conexión, ni con archivos de otro dominio.

**Con el sitio de antes, en Chromium, fallan 14 de las 16.** Las otras dos son las de «no actúa», que no pueden fallar porque ahí no había nada que actuara.

**Con el nuevo:** `pnpm format:check`, `pnpm build` y `pnpm test` en 0 (1205 de docs, 1494 de ui-core y 245 de la CLI). Las de recuperación pasan tres veces seguidas en los cinco navegadores. El resto de Playwright lo corre la CI: la corrida local de las demás páginas la cortó mi límite de tiempo, sin fallos hasta ahí.

- **Omitida en WebKit y iPhone:** la de las respuestas ya guardadas. El WebKit de Playwright no las conserva entre páginas.
- **Firefox en este equipo:** con varios a la vez, una recarga tarda a veces de 8 a 15 s, también en el sitio de antes y sin fallos. Estas pruebas esperan hasta 20 s.

**Capturas del aviso:** `C:\t\capturas\2026-12-25\recuperacion\`.

## Límites y NO COMPROBADO

- **Los `import()` que el sitio captura** (el resaltado de código y la precarga de rutas) no disparan la recuperación: la página sigue sin ellos.
- **Si el despliegue tarda**, la recarga puede llegar demasiado pronto; entonces sale el aviso.
- **NO COMPROBADO (usuario):** un despliegue real en Cloudflare, el 304 de los archivos con hash en ng.mimiworks.dev, Safari en un iPhone real y el aviso con un lector de pantalla.
