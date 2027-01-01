# Pruebas de extremo a extremo (Playwright) y CI

Desde la 0.9.0 (tanda 1, M.15, M.18 y 1.0-5). Lo vigente de la arquitectura está en la spec 10, «Pruebas de extremo a extremo y CI».

## Correrlas en tu equipo

```bash
pnpm install
pnpm exec playwright install chromium firefox webkit   # una vez: los navegadores de Playwright
pnpm build:docs                                         # el sitio compilado, en dist/docs/browser
pnpm e2e                                                # los cinco proyectos
pnpm e2e --project=android                              # uno solo
pnpm e2e apps/docs/e2e/axe.spec.ts --project=chromium   # un archivo
pnpm e2e:report                                         # el informe HTML de la última corrida
```

`pnpm e2e` levanta su propio servidor (`apps/docs/e2e/serve.mjs`, puerto 4310; `MIMI_E2E_PORT` lo cambia) y lo cierra al terminar. Si el puerto ya está ocupado por un servidor tuyo del mismo sitio, lo reutiliza (fuera de la CI).

Lo que dejan (resultados, capturas y trazas de un fallo, el informe y la auditoría) va a `tmp/e2e/`, que no entra en git. Las capturas de una comprobación a mano van fuera del repo (`C:\t\capturas\<fecha>\`, CLAUDE.md, A10).

## Proyectos

| Proyecto         | Motor    | Ventana                       |
| ---------------- | -------- | ----------------------------- |
| `chromium`       | Chromium | 1280 × 900                    |
| `firefox`        | Firefox  | 1280 × 900                    |
| `webkit`         | WebKit   | 1280 × 900                    |
| `android`        | Chromium | 360 × 780, táctil (Pixel 7)   |
| `iphone`         | WebKit   | 360 × 780, táctil (iPhone 13) |
| `temas`          | Chromium | 1280 × 900                    |
| `webkit-aparte`  | WebKit   | 1280 × 900                    |
| `android-aparte` | Chromium | 360 × 780, táctil (Pixel 7)   |

**Lo que va aparte (0.13.0).** Los trabajos de Chromium, WebKit y Android de la CI rozan los 22 de sus 30 minutos. Por eso `window-fit.spec.ts`, `accessibility.spec.ts`, `gestures.spec.ts` y las pruebas con la etiqueta `@aparte` no corren en esos tres proyectos, sino en `temas` (con `six-themes.spec.ts`), `webkit-aparte` y `android-aparte`. En `firefox` e `iphone`, que tienen margen, corren con el resto.

## Qué prueba cada archivo

- `pages.spec.ts`: cada página del menú (y la portada) abre sin errores en la consola ni scroll lateral; la 404.
- `axe.spec.ts` (Chromium y Android): axe-core en cada página, en claro y en oscuro, con WCAG 2.0 a 2.2 A y AA. Las reglas desactivadas están en `axe.ts`, cada una con su motivo; el contraste no mira lo que tiene `data-disabled` (texto de un componente inactivo, exento por el 1.4.3).
- `panels.spec.ts`: Select, Combobox, Date Picker, Date Range, Color Picker, Dropdown Menu, Popover, Dialog y Sheet abiertos desde la demo con el teclado: en el teléfono, la hoja inferior o la pantalla completa con su X de 40 px como mínimo; axe con el panel abierto; Escape lo cierra y el foco vuelve al disparador.
- `layout.spec.ts`: las líneas del Stepper (de círculo a círculo, mismo hueco), el Sheet (la página no se mueve ni se desplaza, el mismo margen, al cerrar nada salta) y, en los teléfonos, los estados de los Blocks que caben en su botón.
- `audit.spec.ts` (los teléfonos; M.18): la auditoría a 360 px de cada página con `audit.ts`. Falla si algo se sale de la pantalla a lo ancho; los controles de menos de 24 px y de menos de 44 px se guardan en `tmp/e2e/audit/<proyecto>/<página>.json` (y en el adjunto de cada prueba) para revisarlos.
- `asset-recovery.spec.ts` (25/12/2026): un JS o CSS que llega como `index.html`, como en un despliegue a medias: una sola recarga y, si sigue mal, el aviso. No usa `fixtures.ts`: necesita la caché del navegador, que `page.route` apaga, y levanta su propio servidor por prueba (`bad-deploy.ts`).
- `window-fit.spec.ts` (0.13.0): cada panel cabe entero en la ventana, arriba, abajo y al cambiar de tamaño.
- `accessibility.spec.ts` (0.13.0): lo que la revisión de accesibilidad encontró y solo se ve en un navegador (letra grande, foco, anuncios).
- `gestures.spec.ts` (0.13.0): arrastrar en Sortable List, bajar la hoja con el puntero y hundirse al presionar.
- `six-themes.spec.ts` (0.13.0): todos los componentes en los seis temas. Abajo.

## Los seis temas

Qué mide, en la spec 6.8. `pnpm e2e --project=temas -g " select: "` corre un solo componente (unos 40 s); todos, de 6 a 12 minutos con cinco procesos. Lo medido queda en `tmp/e2e/themes/<componente>-<colores|movimiento|medidas>.txt`.

- **Falla con «nada por debajo de lo que se pide»:** arréglalo. Solo si es de una tanda ya planeada va a `theme-exceptions.ts`, con sus temas, su motivo y su tanda.
- **Falla con «excepciones que ya cumplen»:** quita ese tema de la excepción, o la excepción entera.
- **Pasa aquí y falla en la CI (o al revés):** en Linux la letra mide distinto y mueve las cajas. Una medida (`salido`, `cortado`) suele ser un fallo real: repítelo aquí con una letra más ancha. Un color que está en el límite de 3:1 va a las excepciones con `varies: true`. Lo que midió la CI está en el artefacto `playwright-temas-<parte>`, en `themes/`.
- **Falla con «un panel que esta prueba no sabe abrir»:** el componente nuevo se abre de otra manera; agrégalo a `OPENERS`.

`node apps/docs/e2e/looks.mjs sheets dist/docs/browser <carpeta>` hace doce láminas, una por tema y modo, con el primer ejemplo de cada componente. `node apps/docs/e2e/looks.mjs compare <sitio de main> dist/docs/browser <carpeta>` hace la misma imagen de cada ejemplo en los dos sitios y guarda solo las distintas, con un `resumen.md`. Las carpetas, siempre fuera del repo.

## SSR e hidratación (`pnpm ssr`)

Aparte de Playwright Test: compila `apps/ssr` y corre `apps/ssr/check.mjs` con Chromium (0.13.0; la spec 10 dice qué comprueba). `node apps/ssr/check.mjs c/tabs` mira solo las páginas que contienen ese texto. En la CI es un paso de «Playwright (firefox)»: es el trabajo más corto, y la imagen trae Chromium en todos.

## Listas y tablas largas (`pnpm bench`)

También aparte: compila `apps/bench` y corre `apps/bench/measure.mjs` con Chromium (0.13.0; spec 6.10). Mide cuánto tardan Select, Combobox, Command, Data Table, `mimiTableState` y Tree con 1.000 y 10.000 filas, falla si algo pasa de su tope y comprueba el desplazamiento de una lista de 10.000 (`scroll.mjs`). `node apps/bench/measure.mjs select 3000` mide solo un caso y un tamaño.

## Reglas

- Sin tiempos fijos: se espera una condición (`expect(...).toBeVisible()`, `expect.poll`). Sin reintentos, tampoco en la CI: una prueba inestable tiene que verse.
- Sin recursos externos: `fixtures.ts` corta toda petición fuera del sitio (las fuentes de Google caen a la de respaldo) y fija la fecha (`FIXED_NOW`).
- Lo que falle solo en Firefox o WebKit: se arregla con su prueba si es de Mimi; si es del navegador, se deja escrito en la prueba y en el informe, sin desactivarla en silencio.

## La CI

Dos workflows desde la 0.9.7 (M.53, decisión del usuario):

- **«CI»** (`.github/workflows/ci.yml`), en cada PR y en cada push a `main`, **siempre completa**: sus trabajos son los checks que exige `main` («Formato y build», «Pruebas» y los cinco «Playwright (…)»). Los nombres son fijos, sin expresiones (M.51: GitHub no evalúa el `name` de un trabajo que se omite).
- **«CI · rama»** (`.github/workflows/ci-rama.yml`), en cada push a una rama `auto/…` **sin PR abierto** (una sola corrida por commit; tanda 2 de la 0.9.0). Su trabajo «Rama» llama a `ci.yml` (`workflow_call`: los mismos pasos, sin copiarlos), así que sus checks salen como «Rama / Formato y build», «Rama / Pruebas» y «Rama / Playwright (chromium)». **Por qué aparte:** GitHub cuenta como aprobado un check obligatorio que se omite, y hasta la 0.9.6 un push omitido de la rama tenía el mismo nombre que el check del PR; con dos nombres distintos, solo el PR puede cumplir la regla. Lo vigila `apps/docs/src/app/ci-filters.spec.ts`: falla si un workflow de los push a ramas tiene un trabajo con el nombre de un check obligatorio.

Los pasos:

0. **Rama · ¿Corre?** (solo en `ci-rama.yml`): busca un PR abierto de esa rama (`gh pr list`, con permiso de solo lectura); si lo hay, «Rama» no corre (lo corre `ci.yml` en el evento del PR). Al abrir el PR, el evento del PR vuelve a correr el último commit (una vez).
   - **Solo documentos** (desde el 14/12/2026): en un push a `auto/…` sin PR abierto, si desde la última corrida en verde de «CI · rama» en la rama (o desde `main`, si no hay ninguna) solo cambiaron documentos que nada lee, «Rama» tampoco corre. El veredicto lo da `.github/scripts/solo-documentos.mjs`, con los archivos de la API de comparación de GitHub. Cuentan como código los documentos que lee una prueba o el build (`CLAUDE.md`, `.claude/agents/`, los dos README, `docs/spec.md`, `docs/spec/api-1.0.md` y `docs/brand/`), y lo prueba `apps/docs/src/app/ci-filters.spec.ts`. En los PR y en `main`, sin filtro.
   - **«CLI en proyectos limpios»** (`cli-clean-projects.yml`, que no es un check obligatorio) corre en los push y los PR solo si cambian `packages/**`, `pnpm-lock.yaml`, `package.json` o el propio workflow. El cron semanal y el manual, siempre.
   - **«Actualizar con la CLI»** (`cli-actualiza.yml`, 0.13.0; tampoco es obligatorio), con el mismo filtro, en Linux y en Windows: una app nueva con la última versión publicada en npm, lo que le pasa a un proyecto real (CRLF, archivos que no son UTF-8, un componente modificado, un tema) y la actualización con el paquete del commit. Termina con `ng build` de los 55 componentes y los 9 Blocks. En local: `pnpm build:cli`, `npm pack` en `packages/cli` y `node .github/scripts/cli-actualiza.mjs <paquete.tgz>` (unos 6 minutos; usa una carpeta temporal y la borra).
1. **Formato y build**: `pnpm install --frozen-lockfile`, `pnpm format:check`, `pnpm build` (con los presupuestos de `check-initial-js.mjs`); sube el sitio como artefacto.
2. **Pruebas**: `pnpm test` (docs, ui-core y la CLI), en paralelo con el build.
3. **Playwright**: un trabajo por proyecto, con el sitio del paso 1, dentro del contenedor oficial `mcr.microsoft.com/playwright:v<versión>-noble`, que ya trae los cinco navegadores y sus dependencias (sin `apt` ni `playwright install`; desde el 06/12/2026, porque en el PR #32 la instalación de WebKit se quedó 20 min en un espejo de Ubuntu lento). Corre con `--user 1001` (el usuario del runner: el espacio de trabajo y `HOME` son suyos, y Firefox no arranca si `HOME` es de otro) y `--ipc=host` (lo que recomienda Playwright para Chromium en Docker). Si falla, el artefacto `playwright-<proyecto>` trae el informe, las capturas y las trazas.
   - **El iPhone, en dos partes** (decidido por el usuario el 28/12/2026: entero llegó a 29 de sus 30 minutos): «Playwright por partes (iphone, 1)» y «(iphone, 2)», con `--shard=1/2` y `--shard=2/2`, cada una con sus 30 minutos y su artefacto (`playwright-iphone-1` y `playwright-iphone-2`). Entre las dos corren las mismas pruebas, una vez cada una. `PWTEST_SHARD_WEIGHTS` las reparte 70:30: Playwright cuenta también las pruebas que se saltan, y casi todas están en los primeros archivos. Si una parte se acerca a los 30 minutos y la otra no, se cambia ese número.
   - **«Playwright (iphone)»**, el check obligatorio, es un trabajo aparte que corre siempre y solo pasa si las dos partes terminaron bien. Si está en rojo, el registro que hay que mirar es el de las partes.
   - **WebKit, igual** (31/12/2026; entero llegó a 25 de sus 30 minutos): «Playwright por partes (webkit, 1)» y «(webkit, 2)», con el mismo 70:30, y el check obligatorio «Playwright (webkit)» las reúne.
4. **Aparte, sin ser obligatorios en `main`** (0.13.0): si fallan se ven en rojo y hay que mirarlos, pero no impiden fusionar. Para que lo impidan, el usuario los agrega a la regla de la rama.
   - **«Ventanas, accesibilidad y gestos (webkit-aparte)» y «(android-aparte)»**: lo que no cabe en los trabajos de WebKit y Android.
   - **«Seis temas (temas, 1)», «(temas, 2)» y «(temas, 3)»**: el proyecto `temas`, en tres partes. El artefacto `playwright-temas-<parte>` trae el informe si falla.
   - **«Listas y tablas largas»**: `pnpm bench`, con sus topes.
   - **«Peso por componente»** (protección 9): `pnpm weight`. Por cada componente hace una app con lo que copia la CLI, la compila y resta la app vacía; compara con `apps/weight/baseline.json` y falla si algo creció más de 0,5 kB (0,25 en gzip) o un 1 %. Mide también `components.css` y `blocks.css` del sitio. Si el aumento vale la pena, `pnpm weight --save` guarda la medida nueva y entra en el commit; `pnpm weight <componente>` mide solo ese. Un componente nuevo se mide sin tocar nada (todo lo que exporta); su uso mínimo se puede escribir en `apps/weight/cases.mjs`.
   - **«Aspecto frente a main»**: compila `main`, compara los ejemplos y deja la lista en el resumen de la corrida y las imágenes en el artefacto `aspecto` (7 días). Informa: nunca pone la corrida en rojo.

Lo que hace el usuario en GitHub (el agente no puede): en **Settings → Branches**, una regla para `main` que exija los checks «Formato y build», «Pruebas» y los cinco «Playwright (…)» antes de fusionar (hecho por el usuario el 26/11/2026; es el ruleset `proteger-main`; «Pruebas» se llamaba «Pruebas (docs, ui-core y CLI)» hasta la M.51, y el usuario lo cambió en la regla el 17/12/2026). Con la M.53 la regla no cambia: los checks de las ramas («Rama / …») no están en ella. **No se cambian esos nombres** sin avisar al usuario: la regla dejaría de reconocerlos.

Las acciones van en sus versiones con Node 24 (`actions/checkout`, `actions/setup-node` y `pnpm/action-setup`, la 6; `actions/upload-artifact` y `actions/download-artifact`, la 7): con las v4, GitHub avisaba en cada trabajo que Node 20 está obsoleto.

### Subir una acción

Cada `uses:` lleva el SHA de su commit y la versión en un comentario (0.13.0): una etiqueta se puede mover, un SHA no. Para subirla:

1. Lee qué cambia en la página de sus releases.
2. Busca el SHA de la etiqueta: `git ls-remote --tags https://github.com/actions/checkout "v6.1.0*"`. Si sale una línea con `^{}`, el SHA es el de esa línea.
3. Cámbialo en todos los workflows, con su comentario. `ci-filters.spec.ts` falla si uno se queda en otra versión, si falta el SHA o si un checkout no lleva `persist-credentials: false`.

### Subir Playwright

La versión de la imagen sale del lockfile: «Formato y build» lee la versión de `@playwright/test` instalada (`node_modules/@playwright/test/package.json`) y los trabajos de Playwright la usan como etiqueta. El único sitio donde se fija es `package.json` (versión exacta, sin `^`) con su `pnpm-lock.yaml`:

1. Cambia la versión en `package.json` y corre `pnpm install` (actualiza el lockfile).
2. En tu equipo, `pnpm exec playwright install chromium firefox webkit` (los navegadores de la versión nueva).
3. Comprueba que existe la imagen `v<versión>-noble` (Microsoft la publica con cada versión; la lista está en `https://mcr.microsoft.com/v2/playwright/tags/list`). Si todavía no está, espera o quédate en la anterior: la CI fallaría al descargar el contenedor.
4. Nada que cambiar en `ci.yml`. Si un día se pasa a otra base de Ubuntu (`-noble`), se cambia en `container.image` del trabajo `e2e`.

### Si un trabajo de Playwright falla por la máquina

Primero, distinguir la máquina del código. En el registro del trabajo (Actions → la corrida → el trabajo):

- **Es la máquina** si no llegó a correr ninguna prueba o se cortó sin un error de prueba: «The job running on runner … has exceeded the maximum execution time of 30 minutes» (30 desde el 24/12/2026, decidido por el usuario; antes, 20: Chromium ya tardaba 19) o «The operation was canceled» en un paso que no es `pnpm e2e`; «Initialize containers» que falla al descargar la imagen (`toomanyrequests`, `TLS handshake timeout`, `manifest unknown`); `pnpm install` o `download-artifact` con un error de red o «Artifact not found»; «The runner has received a shutdown signal» o se quedó sin memoria o disco (`ENOSPC`, `Killed`).
- **Es el código** si `pnpm e2e` terminó con pruebas en rojo (`✘`, «N failed» y la anotación de la prueba en el PR). Eso se arregla como cualquier fallo: el artefacto `playwright-<proyecto>` trae el informe, las capturas y las trazas, y se reproduce en local (`pnpm e2e <archivo> --project=<proyecto>`; Firefox, WebKit y los teléfonos, si no arrancan en Windows, en la CI). No se reintenta hasta que pase: una prueba inestable es un fallo («Reglas», arriba).

Si es la máquina:

1. **Re-run failed jobs** (o «Re-run job» en ese trabajo): vuelve a correr solo lo que falló, con el mismo sitio (ver «Volver a correr la CI», abajo, si el artefacto caducó).
2. Si vuelve a fallar igual, mira <https://www.githubstatus.com> (Actions, Packages) y el estado del registro de contenedores de Microsoft (`mcr.microsoft.com`); espera y vuelve a intentarlo más tarde. Lo que queda fuera de la CI no se arregla subiendo el `timeout-minutes` ni quitando el trabajo.
3. Si falla siempre en el mismo paso de la máquina durante días (por ejemplo, la imagen de la versión del lockfile no existe, o el contenedor dejó de servir para un proyecto), es un cambio en la CI: se trabaja como tarea, con su commit, sin desactivar el check. El plan B documentado es volver a instalar el navegador en el runner con caché de `~/.cache/ms-playwright` y un `timeout-minutes` propio en el paso de instalación.
4. Los siete checks son obligatorios en `main` (regla de la rama, arriba): un trabajo de la máquina en rojo bloquea la fusión hasta que se vuelva a correr en verde. Nunca se fusiona saltándolo.

Antes del contenedor (hasta el 06/12/2026), la causa típica era `playwright install --with-deps`, que descarga paquetes de `apt` de un espejo de Ubuntu: en el PR #32, «Playwright (iphone)» se canceló dos veces a los 20 min en ese paso sin correr ninguna prueba. Con el contenedor, ese paso ya no existe; lo que queda es la descarga de la imagen (unos 2 GB, desde la red de Azure, normalmente en menos de un minuto).

### Volver a correr la CI

El sitio compilado pasa de «Formato y build» a los trabajos de Playwright como el artefacto `sitio`, que se guarda **14 días** (`retention-days` en `ci.yml`; eran 3 hasta el 06/12/2026, y en el PR #32 un «Re-run failed jobs» unos días después falló porque ya había caducado).

- **Re-run failed jobs** vuelve a correr solo los trabajos que fallaron y reutiliza el artefacto `sitio` de la corrida original: sirve mientras el artefacto exista (14 días desde la corrida).
- **Re-run all jobs**, si el artefacto caducó (el paso «download-artifact» falla con «Artifact not found») o si pasó tiempo y quieres todo comprobado de nuevo: vuelve a compilar y sube un `sitio` nuevo. Tarda unos minutos más.

Coste: el sitio son unos 4,4 MB sin comprimir (170 archivos) y el artefacto, comprimido, unos 1,1 MB (medido el 06/12/2026). Con unas 40 corridas en dos semanas, unos 45 MB como máximo a la vez. El repositorio es público, y GitHub no cobra ni cuenta el almacenamiento de artefactos de los repositorios públicos; si fuera privado, contaría contra la cuota de almacenamiento de Actions de la cuenta (500 MB en el plan gratuito).
