# Checklist de release

Lo ejecuta **el usuario** (el dueño del proyecto). Claude prepara la versión, comprueba lo que puede (`/cerrar-grupo`) y da estos comandos, pero no publica nada (`CLAUDE.md`, «Forma de trabajar», «Commit y push»). Aquí no hay tokens ni claves: cada servicio usa su propio inicio de sesión.

En los comandos, `X.Y.Z` es la versión (por ejemplo, `0.10.0`) y `X.Y.W` la anterior (por ejemplo, `0.9.9`).

## Antes de publicar

1. La puerta del grupo (`G<n>.P`; en la 0.4.0, la de los Blocks, `B.P`; en la 0.5.0, la `G3.P`; en la 0.6.0, la del refinamiento, `R.P6`; en la 0.7.0, `R.P7`; en la 0.8.0, `G4.P`; en la 0.9.0, `1.0-P9`; las 0.9.x no tienen puerta: basta lo demás de esta lista) recorrida, con `/cerrar-grupo`, y todo lo suyo hecho: spec, CHANGELOG, conteos, `pnpm build`, `pnpm test` y `pnpm format:check` en verde.
2. La versión en `packages/cli/package.json` (`"version": "X.Y.Z"`) y la sección `## X.Y.Z (DD/MM/AAAA): …` en `CHANGELOG.md`. El CHANGELOG no tiene sección «Sin publicar»: lo que cambia entre versiones se anota en la sección «Para el CHANGELOG» del informe de cada tanda (`docs/auto/…`), y la preparación de la versión lo pasa de ahí a la sección nueva.
3. **`NEXT_VERSION` vacía** (`apps/docs/src/app/next-version.ts`, `''`): quita el aviso de arriba de la cabecera, el de `mimi.json` y el de `llms.txt`, que dicen que el sitio va por delante de npm. Va en el mismo commit que la versión; si se olvida, falla `site-notice.spec.ts`. Si después el sitio vuelve a adelantarse, se escribe la versión siguiente.
4. El commit de la versión hecho y subido (`git status --short` sin cambios pendientes). La etiqueta va sobre ese commit.
5. La CI de ese commit en verde, con los siete checks. Si un trabajo de Playwright falla por la máquina (se cancela al llegar al límite, no descarga el contenedor o el artefacto `sitio`, se queda sin memoria) y no por una prueba, no es un fallo de Mimi: se vuelve a correr como dice `docs/proceso/e2e.md`, «Si un trabajo de Playwright falla por la máquina». No se publica con un check en rojo ni saltándolo.

## Publicar en npm

1. Comprobar la sesión de npm:

   ```sh
   npm whoami
   ```

   Si responde con un error (por ejemplo, `401`), la sesión caducó:

   ```sh
   npm login
   ```

2. Publicar desde `packages/cli`, con **npm**, no con pnpm (tarea 0.1.1-3: `pnpm publish` da 404 con pnpm 12, que no usa la sesión de `npm login`):

   ```sh
   cd packages/cli
   npm publish
   ```

   `prepublishOnly` compila la CLI antes de publicar (`scripts/build.mjs`), así que se publica un `dist/` recién compilado. npm pide el código de la verificación en dos pasos (spec 3, «Publicación»).

3. Confirmar que la versión está en npm, sin la caché local (la caché puede mostrar versiones viejas):

   ```sh
   npm view @mimi-ng/cli versions --prefer-online
   npm view @mimi-ng/cli dist-tags --prefer-online
   ```

   `X.Y.Z` tiene que aparecer en la lista y como `latest`.

## Etiqueta y release de GitHub

1. Etiqueta anotada sobre el commit de la versión, y subirla. **El commit es el que da `git log -1 --oneline` justo después del `git pull`** (la fusión del PR de la versión): sin el `pull`, `main` sigue en la versión anterior y la etiqueta cae ahí (pasó con la `v0.9.5`).

   ```sh
   git switch main
   git pull
   git log -1 --oneline              # el SHA de la fusión de X.Y.Z
   git tag -a vX.Y.Z -m "X.Y.Z" <ese SHA>
   git push origin vX.Y.Z
   ```

   Comprobarlo, con la versión anterior al lado: los dos SHA tienen que ser **distintos**, y el de `vX.Y.Z^{}` (el commit de una etiqueta anotada), el del paso anterior.

   ```sh
   git ls-remote --tags origin "vX.Y.Z*" "v<anterior>*"
   ```

2. Release en GitHub (en el repositorio, «Releases» → «Draft a new release»):
   - Etiqueta: `vX.Y.Z`.
   - Título: «vX.Y.Z», el nombre de la etiqueta (así se publicaron la 0.9.0 y la 0.9.1). El subtítulo del CHANGELOG no va en el título.
   - Descripción: la sección `## X.Y.Z …` de `CHANGELOG.md` pegada **sin su título** (desde la primera línea debajo del `##` hasta antes de la sección de la versión anterior).
   - Marcar «Set as the latest release» («Latest»).

## Desplegar el sitio de documentación

**El despliegue es automático.** El Worker `mimi-ng-docs` está conectado a `nuki23/mimi-ng` con Cloudflare Workers Builds (confirmado por el usuario el 09/12/2026): **cada push a `main` compila y despliega el sitio solo**, también la fusión del PR de la versión. No se ejecuta nada a mano (tampoco `wrangler`: lo corre Workers Builds en Cloudflare, con el comando de su panel).

Datos de `wrangler.jsonc` (raíz del repositorio), que lee Workers Builds: el Worker sirve solo archivos estáticos de `./dist/docs/browser` (la salida de `pnpm build:docs`), en modo SPA (`not_found_handling: "single-page-application"`), y solo en el dominio propio, ng.mimiworks.dev (`workers_dev: false`, `preview_urls: false`).

1. **Después de fusionar, no abrir el sitio todavía.** Esperar en Cloudflare (Workers & Pages → `mimi-ng-docs` → «Deployments») a que el último despliegue sea el del commit de la versión y diga que terminó bien. A mitad del despliegue, el servidor puede contestar `index.html` por un JS o CSS que todavía no tiene o ya no tiene. Desde el 25/12/2026 la página se recupera sola con una recarga o avisa con un botón «Recargar» (spec 10, «Caché»), pero mientras el despliegue no termine puede volver a fallar.
2. Si el build falló, abrir su registro en el mismo panel, arreglar la causa en una rama (con su PR) o, si fue algo pasajero de Cloudflare, usar «Retry build».
3. Comprobar el sitio en el navegador con **Ctrl+F5** (recarga sin caché): la versión nueva en la landing y en la página de Instalación, y una página de un componente nuevo. `index.html` no tiene caché larga, pero el navegador puede mostrar la versión anterior hasta recargar.

## Probar desde npm

En un proyecto limpio, **fuera del repositorio**, en una **ruta corta** (por ejemplo, una carpeta en la raíz del disco): en Windows, el límite de 260 caracteres de las rutas rompió `ng serve` con pnpm en la 0.2.0. Los 4 escenarios (puerta del grupo, punto 5), más los de los Blocks desde la 0.4.0 (abajo):

1. **npm, proyecto nuevo:**

   ```sh
   npx @angular/cli@22 new app-npm --style=tailwind
   cd app-npm
   npx ng add @mimi-ng/cli
   npx ng g mimi button
   npx ng build
   ```

2. **pnpm, proyecto nuevo:** lo mismo con `pnpm dlx @angular/cli@22 new app-pnpm --style=tailwind --package-manager=pnpm` y `pnpm ng …`.
3. **Actualización sin cambios:** un proyecto con la versión anterior (`ng add @mimi-ng/cli@X.Y.W` y algunos componentes), y después la nueva, como dice el CHANGELOG de la 0.2.0:

   ```sh
   npm i -D @mimi-ng/cli@X.Y.Z
   npx ng g mimi <componentes que usa el proyecto>
   ```

   (con pnpm: `pnpm add -D @mimi-ng/cli@X.Y.Z` y `pnpm ng g mimi …`). La CLI tiene que decir «actualizado de X.Y.W a X.Y.Z» (spec 5, «Qué hace `mimi`»).

4. **Actualización con un archivo modificado:** como el 3, pero cambiando antes un archivo de un componente (y, si la versión trae tokens nuevos, el `theme-base.css`). La CLI tiene que bloquear ese ítem con su aviso y no tocar sus archivos (todo o nada, spec 5).

**Desde la 0.4.0, también los Blocks** (en los escenarios de arriba y uno más):

- En el 1 y el 2, agrega un Block (`ng g mimi login-01`, y `settings-01`, el que más componentes trae) y ponlo en `app.routes.ts` (la CLI no toca las rutas): `mimi.json` tiene `aliases.blocks`, la pantalla queda en `src/app/blocks/` y se ve con sus estilos.
  - **Desde la B.11** (la versión siguiente a la 0.4.0): las páginas (`login-01`, `settings-01`…) quedan en `src/app/pages/<nombre>/` (`login.ts`, `login.html`, `login.routes.ts`, `LoginPage`); pega en `app.routes.ts` la línea que imprime `ng g mimi`. `mimi.json` tiene `aliases.pages`. Agrega también una sección (`pricing-01`, a `src/app/blocks/`) y, con la página de `login-01` ya generada, `ng g mimi login-02` tiene que fallar sin escribir nada (carpeta ocupada) y `ng g mimi login-02 --name sign-in` generar `sign-in/`.
  - **Desde la B.11, en el 3 y el 4:** desde la versión anterior con pantallas de la 0.4.0 (una modificada): siguen en `src/app/blocks/` y se actualizan ahí (la modificada, bloqueada con su aviso), con el aviso de que ahora se generan como páginas; una página nueva escribe `aliases.pages`; al borrar la carpeta de una pantalla y volver a ejecutar, pasa a página. En el 5, una página nueva agrega `@source "./app/pages";`.
- En el 3, `ng g mimi login-01` en el proyecto de la versión anterior: escribe `aliases.blocks` en `mimi.json` la primera vez, y avisa si falta `@source not "../.mimi";` en el CSS global.
- **5. Proyecto con `source(none)`:** como el 3, pero con `@import "tailwindcss" source(none);` en el CSS global antes de `ng add @mimi-ng/cli@X.Y.W`. Con la nueva, `ng g mimi login-01` tiene que agregar `@source "./app/pages";` (con `pricing-01`, `@source "./app/blocks";`; lo dice en el resumen) y la pantalla tiene que verse con sus estilos.

En cada uno: `ng build` sin avisos y `ng serve` abre la página.

**Antes de publicar, con el `.tgz` real** (lo que hizo la preparación de la 0.5.0, `docs/auto/release-0.5.0-2026-11-09.md`): `npm pack --pack-destination C:\t\rXYZ` en `packages/cli` y, en lugar de `ng add @mimi-ng/cli`, `npx ng add "C:\t\rXYZ\mimi-ng-cli-X.Y.Z.tgz" --skip-confirmation` (y `npm i -D "<ruta del .tgz>"` para actualizar). La versión anterior sale de npm (`ng add @mimi-ng/cli@X.Y.W`). Proyectos nuevos con `npx @angular/cli@22 new <nombre> --style=tailwind --skip-git --defaults --ssr=false --ai-config=none --package-manager=npm`. Comprueba también el contenido del `.tgz` (`tar -tzf`): sin `.spec.`, sin `testing/`, sin rutas personales ni correos. Con servidores y esperas, siempre con `timeout`, y se mata solo el PID del puerto que se usó.

**El CSS tiene que traer las utilidades de Tailwind.** En «se ve con sus estilos», no basta con que `ng build` termine bien: comprueba que `dist/<proyecto>/browser/styles-*.css` contiene clases de la pantalla (por ejemplo, `grep -cF 'gap-\[18px\]'` y `bg-background`; un CSS de unos 30 kB sin utilidades es el síntoma). En la preparación de la 0.5.0, los proyectos nuevos instalaron Tailwind 4.3.5 y Windows (Control de aplicaciones) bloqueó su binario nativo (`@tailwindcss/oxide-win32-x64-msvc`, `ERR_DLOPEN_FAILED`): Tailwind cae al respaldo WASI, no escanea nada y `ng build` termina «bien» con el CSS vacío de utilidades. Es del equipo, no de Mimi. Para esa prueba se fijó `tailwindcss` y `@tailwindcss/postcss` a 4.3.3 (la del repositorio, que sí carga) con `npm i -D --save-exact` (con pnpm, editar `package.json` sin el `^` y `pnpm install`). La política no se desactiva.

## Dónde se anota el resultado

En el historial del grupo, `docs/historial/plan-grupo-<n>.md` (la 0.4.0, en `docs/historial/plan-blocks.md`; la 0.5.0, en `docs/historial/plan-grupo-3.md`, que se crea sin esa sección: agrégala al registrar; la 0.6.0, en `docs/historial/plan-refinamiento-0.6.0.md`; la 0.7.0, en `docs/historial/plan-refinamiento-0.7.0.md`; la 0.8.0, en `docs/historial/plan-grupo-4.md`, que ya tiene la sección vacía; la 0.9.0, en `docs/historial/plan-0.9.0.md`, que se crea sin esa sección: agrégala al registrar; las 0.9.x, sin puerta de grupo, en `docs/plan/version-1.0.md`, una sección por versión debajo del plan de la 0.9.x), en una sección «Publicación de la X.Y.Z (registro)» como la de la 0.2.0 en `plan-grupo-1.md`: fecha y hora de `npm publish`, que es `latest`, la etiqueta y su commit, si hubo release en GitHub, el despliegue y los escenarios con su resultado. Lo escribe Claude con los datos que dé el usuario, al cerrar la puerta.

## Si algo sale mal

- **`pnpm publish` da 404** aunque `npm whoami` funciona: pnpm 12 no usa la sesión de `npm login` (tarea 0.1.1-3). Publicar con `npm publish` desde `packages/cli`.
- **401 de npm** (en `npm publish` o `npm whoami`): la sesión de `npm login` caducó. Volver a entrar con `npm login` y repetir.
- **E404 o versiones viejas en `npm view`** justo después de publicar: es la caché de npm. Repetir con `--prefer-online`.
- **`ng serve` falla con pnpm en Windows** en el proyecto de prueba: la ruta es demasiado larga (límite de 260 caracteres). Mover el proyecto a una ruta corta y repetir.
