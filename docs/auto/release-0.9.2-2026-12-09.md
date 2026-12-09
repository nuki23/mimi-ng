# Preparación de la 0.9.2 (09/12/2026)

Rama `auto/release-0.9.2-2026-12-09`, creada desde `main` en `d8c2730` (la fusión del PR #37), con Node 24.18.0. Un commit por tarea. **No se publicó nada, no se creó ninguna etiqueta, no se desplegó el sitio y no se abrió ningún PR.**

Entra lo fusionado desde la 0.9.1: la tanda 3A (M.35: las hojas del teléfono en Select, Dropdown Menu y Context Menu, y `align="end"` como atributo) y la 3B (el sitio con la plantilla nueva). Versión de parche: **sin rupturas** (D2). Entre `v0.9.1` y `main`, en `packages/` cambian solo `utils/sheet.ts` (constantes nuevas `@internal`), `menu/menu.ts` (`data-slot` nuevos), `select/select.ts`, `dropdown-menu/dropdown-menu.ts` y `context-menu/context-menu.ts`, más pruebas; ninguna entrada, salida, selector, exportación pública ni valor por defecto cambia.

## Commits

| Commit    | Tarea                                                                  |
| --------- | ---------------------------------------------------------------------- |
| `d655d74` | 1. Versión 0.9.2 y CHANGELOG; la fecha de la 0.9.1                     |
| `26e4267` | 2. `docs/proceso/release.md`: título del release y «Para el CHANGELOG» |
| `19c3461` | 4. Este informe, con la prueba del paquete (punto 3)                   |
| (este)    | El resultado de la CI en el informe                                    |

## 1. Versión y CHANGELOG

- `packages/cli/package.json`: `"version": "0.9.2"`. El sitio la lee de ahí (`SITE.version`) y el build la copia a `dist/registry.json`.
- **Escritos a mano.** En la 0.9.1 estaban en `installation-page.ts` y `installation-page.html`; con la plantilla nueva (3A) la guía de Instalación pasó a `guides/installation.es.ts`, y ahí están los dos: el `mimi.json` de ejemplo (`"button": { "version": "0.9.2" }`) y «button actualizado de 0.9.1 a 0.9.2». En `docs/proceso/release.md`, los ejemplos `X.Y.Z`/`X.Y.W` pasan a 0.9.2/0.9.1.
- **Sin cambiar:** las menciones a la 0.9.0 como historia (comentarios del sitio) y la declaración de accesibilidad («versión 0.9.0, 02/12/2026»), igual que en la 0.9.1.
- **CHANGELOG:** sección nueva `## 0.9.2 (09/12/2026): hojas del teléfono en Select y menús, y el sitio nuevo`, con «Cómo actualizar desde la 0.9.1», «Componentes» (solo lo que cambia en lo que copia la CLI) y «Documentación» (el sitio), a partir de «Para el CHANGELOG» de los informes de la 3A y la 3B. La 0.9.1 pasa de «07/12/2026» a «08/12/2026» en su título; nada más de esa sección cambió.
- **Una diferencia con la nota de la 3A:** decía «Para volver a la hoja flotante, `class` en el panel o `--mimi-sheet-inset`». No lo copié así: `--mimi-sheet-inset:0px` va como clase en la propia hoja, así que una variable definida más arriba no la cambia; en Select, `panelClass` sí gana (`cn(MIMI_SHEET_EDGE_CLASSES, panelClass())`), pero en Dropdown Menu y Context Menu la `class` del usuario va al panel de dentro, no a la hoja. El CHANGELOG dice solo lo de Select. Ver «Alertas».

Antes del commit: `pnpm format:check` **0**, `pnpm build` **0**, `pnpm test` **0** (docs 97 archivos / 803 pruebas, ui-core 123 / 1274, CLI 7 / 223; con `MIMI_TEST_WORKERS=2`).

## 2. `docs/proceso/release.md`

- **Título del release de GitHub:** «vX.Y.Z», el nombre de la etiqueta (así se hicieron la 0.9.0 y la 0.9.1). Quitados el ejemplo «0.2.0 — overlays y navegación» y la línea PENDIENTE de la 0.2.0.
- **«Antes de publicar», paso 2:** el CHANGELOG no tiene «Sin publicar»; los cambios se anotan en «Para el CHANGELOG» del informe de cada tanda (`docs/auto/…`) y la preparación de la versión los pasa a la sección nueva.

Antes del commit: `pnpm format:check` **0**, `pnpm build` **0**, `pnpm test` **0** (803 / 1274 / 223).

## 3. Prueba con el paquete real

Todo en `C:\t\prueba-0.9.2\`, fuera del repo, con `timeout` en cada comando y `NG_CLI_ANALYTICS=false`. Angular CLI 22 (`npx -y @angular/cli@22`), npm.

**El paquete:** `pnpm build:cli` (salida 0) y `pnpm pack --pack-destination C:/t/prueba-0.9.2` en `packages/cli` (salida 0) → `mimi-ng-cli-0.9.2.tgz`, **195 archivos** (como la 0.9.1), 389.508 bytes. `tar -tzf`: **0** `.spec.`, `testing/` o `.modificado`. Descomprimido: sin rutas personales (`C:\Users`, `/Users/`, el nombre de usuario: 0 coincidencias); el único texto con forma de correo es el ejemplo `name@example.com` de los campos de login-02 y signup-01.

### 3.1 Proyecto nuevo (`nuevo`)

```sh
npx -y @angular/cli@22 new nuevo --style=tailwind --skip-git --defaults --ssr=false --ai-config=none --package-manager=npm --skip-install
npm install --no-audit --no-fund
npx ng add "C:/t/prueba-0.9.2/mimi-ng-cli-0.9.2.tgz" --skip-confirmation
npx ng g mimi select dropdown-menu context-menu
npx ng g mimi button          # para el disparador del menú en la página
npx ng build
```

- Todos con salida 0. `mimi.json`: select, dropdown-menu y context-menu en `0.9.2`.
- Página (`src/app/app.ts`) con un `mimi-select`, un `mimi-dropdown-menu align="end"` (etiqueta, casilla, radios, separadores e ítem destructivo) y un `mimi-context-menu`: `ng build` **en verde**. Solo el aviso del presupuesto por defecto de un proyecto nuevo de Angular (500 kB; 628,93 kB con los cuatro componentes y el CDK), que es del proyecto de prueba, no de Mimi.
- **CSS con las utilidades de Tailwind:** `.border-input{border-color:var(--mimi-input)}`, `.rounded-b-none{…}` (de la hoja nueva), `safe-area-inset-bottom` y `text-align:left` presentes.

### 3.2 Actualización desde la 0.9.1, sin modificar (`actualiza`)

```sh
npx -y @angular/cli@22 new actualiza … --skip-install && npm install --no-audit --no-fund
npx ng add @mimi-ng/cli@0.9.1 --skip-confirmation     # de npm
npx ng g mimi select dropdown-menu
npx ng build                                          # verde, con una página que usa los dos
# copia de src/, .mimi/ y mimi.json en ..\base-091
npm i -D "C:/t/prueba-0.9.2/mimi-ng-cli-0.9.2.tgz" --no-audit --no-fund
npx ng g mimi select dropdown-menu --dry-run
npx ng g mimi select dropdown-menu
npx ng build
```

- `--dry-run` (salida 0): «utils/sheet actualizado de 0.9.1 a 0.9.2», lo mismo para select, menu y dropdown-menu, y «no changes were made»; `diff -rq` contra la base: **ningún cambio**.
- En serio (salida 0): las mismas cuatro líneas «actualizado de 0.9.1 a 0.9.2» y los `UPDATE` de esos archivos, de su copia en `.mimi/base/`, del manifiesto y de `mimi.json` (select y dropdown-menu en `0.9.2`). El tema no cambia entre las dos versiones y no se toca. `ng build` **en verde** (solo el aviso de 500 kB del proyecto de prueba).

### 3.3 Actualización con `menu.ts` modificado

Desde la misma base de la 0.9.1, con una línea añadida al final de `src/app/components/ui/menu/menu.ts` (copia en `..\base-mod`):

- `ng g mimi select dropdown-menu --dry-run` y `ng g mimi select dropdown-menu`: los dos **salen con código 1 y no cambian nada**: `diff -rq` de `src/` y `.mimi/`, y `diff` de `mimi.json`, contra la base: **ningún cambio**. El mensaje:

  ```
  No se cambió nada: actualizar ahora dejaría tu proyecto con piezas de versiones que no encajan, y podría no compilar.
    - dropdown-menu se quedaría en la 0.9.1 (necesita menu, que modificaste), pero utils/sheet pasaría a la 0.9.2.
  Si sigues, se actualizarían: utils/sheet y select.
  Salidas:
    1. ng g mimi select dropdown-menu --overwrite: …
    2. Adapta tu copia a mano a la 0.9.2 …
    3. ng g mimi select dropdown-menu --partial: …
  ```

  Es la actualización transaccional de la 0.9.0, el «aviso de siempre» del CHANGELOG.

### 3.4 Capturas a 390 px

Con Playwright (Chromium, 390 × 844, táctil), sobre `dist/nuevo/browser` servido en el puerto 4392 por un servidor propio del script, que se cierra al terminar (`netstat`: el puerto queda libre). En `C:\t\capturas\2026-12-09\release-0.9.2\`: `select-hoja-390-{light,dark}.png` y `dropdown-menu-hoja-390-{light,dark}.png`.

| Hoja                         | Ancho (vista 390) | Distancia al borde de abajo | Alto de opción o ítem | `text-align` | Errores de consola |
| ---------------------------- | ----------------- | --------------------------- | --------------------- | ------------ | ------------------ |
| Select (claro y oscuro)      | 390 px            | 0 px                        | 44 px                 | left         | 0                  |
| Dropdown Menu, `align="end"` | 390 px            | 0 px                        | 44 px                 | left         | 0                  |

En la captura del menú en oscuro: título «Ver», etiquetas «Paneles» y «Ordenar por», la marca de la casilla y del radio a la derecha, los separadores de borde a borde y «Eliminar» en rojo.

## Bundle

`apps/docs/scripts/check-initial-js.mjs` (crudo / gzip). Esta rama no cambia código del sitio ni de los componentes; solo el número de versión y textos.

|            | 0.9.1             | `main` (antes)    | 0.9.2 (después)   |
| ---------- | ----------------- | ----------------- | ----------------- |
| JS inicial | 295,66 / 94,11 kB | 306,54 / 97,50 kB | 306,54 / 97,50 kB |
| CSS global | 157,24 / 22,49 kB | 174,15 / 24,91 kB | 174,15 / 24,91 kB |

Presupuestos sin cambio (JS: aviso 345, error 360 kB; CSS: aviso 180, error 195 kB). Frente a la 0.9.1, el crecimiento es de las tandas 3A y 3B, informado en sus ramas.

## CI

`gh run watch 48426870618` (run de push sobre `19c3461`, que contiene la versión, el CHANGELOG y este informe; tope de 40 minutos): salida 0, **los 7 checks en verde**: Formato y build, Pruebas (docs, ui-core y CLI) y Playwright en chromium, firefox, webkit, android e iphone (más el paso previo «¿Corre la CI?»). Ningún Playwright falló por la máquina. El commit de esta línea (solo el informe) lanza otra CI.

## Alertas

- **Volver a la hoja flotante en los menús:** en Dropdown Menu y Context Menu no hay una forma de cambiar las clases de la hoja (la `class` del usuario va al panel de dentro, y `--mimi-sheet-inset:0px` va como clase en la hoja). La nota de la 3A decía lo contrario; el CHANGELOG no lo promete. Si hace falta, sería una entrada nueva (por ejemplo, `sheetClass`), sin ruptura, para otra tanda.
- La fecha de la 0.9.2 en el CHANGELOG es la de la preparación (09/12/2026): si publicas otro día, cámbiala.

## NO COMPROBADO

- **pnpm o yarn** en los proyectos de prueba (solo npm).
- **Las salidas `--overwrite` y `--partial`** con `menu.ts` modificado: no se probaron en esta versión (sí en la 0.9.1, con el tema); el comportamiento es el mismo código.
- **Context Menu en el teléfono** en el proyecto de prueba (solo compila; su hoja la cubren las pruebas de la 3A).
- **WebKit e iPhone** en local (los cubre la CI).

## Para publicar

Como en la 0.9.1: la etiqueta `v0.9.2` sobre el commit de fusión de esta rama en `main`, `npm publish` desde `packages/cli`, la release de GitHub con el título «v0.9.2» y el despliegue (`docs/proceso/release.md`). Los proyectos de prueba y el `.tgz` siguen en `C:\t\prueba-0.9.2\`; ningún servidor quedó levantado.
