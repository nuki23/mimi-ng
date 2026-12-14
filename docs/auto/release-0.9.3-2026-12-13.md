# Preparación de la 0.9.3 (13/12/2026)

Rama `auto/release-0.9.3-2026-12-13`, creada desde `main` en `e884ad1` (la fusión del PR #39, la tanda de calidad), con Node 24.18.0. Un commit por tarea. **No se publicó nada, no se creó ninguna etiqueta, no se desplegó el sitio y no se abrió ningún PR.**

Entra lo fusionado desde la 0.9.2: la tanda de calidad (`docs/auto/calidad-2026-12-09.md`), con la revisión del usuario. Versión de parche: **sin rupturas** (D2). Entre `v0.9.2` y `main`, en `packages/` cambian (sin las pruebas):

- `command/command.ts` y `option-list/option-list.ts`;
- `dropdown-menu/dropdown-menu.ts`, `context-menu/context-menu.ts` y `select/select.ts`;
- los nueve campos de M.34, `badge/badge.variants.ts` y `toggle-group/toggle-group.ts`;
- `button/button.variants.ts`, `utils/field-styles.ts`, `theme/theme-base.css` y `theme/types.ts`;
- `packages/cli/src/testing/harness.ts`, que no se copia.

Ninguna entrada, salida, selector, exportación pública ni valor por defecto cambia ni se quita: solo se añaden.

## Commits

| Commit          | Tarea                                                                                    |
| --------------- | ---------------------------------------------------------------------------------------- |
| `8baaf0f`       | Aparte: el render de las guías con 20 s en `guide-pages.spec.ts` (ver «Puertas», abajo). |
| `ab94fab`       | 1. Versión 0.9.3 y su CHANGELOG.                                                         |
| `c0c73d1`       | 2 y 3. Este informe, con la prueba del paquete.                                          |
| `54ec303`       | Aparte: el campo del buscador, oculto en el teléfono desde que se crea (ver «CI»).       |
| `a5abe74`       | La primera CI (iPhone en rojo) y su arreglo, en el informe.                              |
| `6e1768b`       | La segunda CI, en verde, en el informe.                                                  |
| (antes de este) | Aparte: `motion-vars.spec.ts` espera el valor final, no 400 ms (ver «CI»).               |
| (este)          | La tercera CI (WebKit en rojo) y su arreglo, en el informe.                              |

## 1. Versión y CHANGELOG

- **`packages/cli/package.json`:** `"version": "0.9.3"`. El sitio la lee de ahí (`SITE.version`) y el build la copia a `dist/registry.json`.
- **Escritos a mano:**
  - en `guides/installation.es.ts`: el `mimi.json` de ejemplo (`"button": { "version": "0.9.3" }`) y «button actualizado de 0.9.2 a 0.9.3»;
  - en `docs/proceso/release.md`: los ejemplos `X.Y.Z` / `X.Y.W`, que pasan a 0.9.3 / 0.9.2.
- **Sin cambiar:**
  - las menciones a la 0.9.0 y a la 0.9.2 como historia (comentarios; `field-styles.ts`: «se ve como en la 0.9.2»);
  - en `release.md`, la línea «así se publicaron la 0.9.0 y la 0.9.1» del título del release. No comprobé cómo se tituló la release de la 0.9.2: `gh release` no se usa en este modo.
- **CHANGELOG**, sección nueva `## 0.9.3 (13/12/2026): variables de movimiento, \`sheetClass\` en los menús y \`sm\` coherente`. **Subtítulo propuesto:** nombra lo que más se nota al actualizar. Command (`current`, `escape`) y Select centrado van en el cuerpo. Si prefieres otro, solo cambia esa línea.
- **Partes de la sección:**
  - «Cómo actualizar desde la 0.9.2», con los dos casos (nada modificado; un componente o el tema modificado). Con `--partial` y el tema de la 0.9.2, los componentes usan el respaldo de cada variable nueva, por ejemplo `var(--mimi-field-text,0.875rem)` y `var(--mimi-badge-text,0.75rem)`, y se ven como en la 0.9.2;
  - «Componentes», con Añadido, Cambiado y un Aviso (la sombra interior propia);
  - «Documentación».
- **De dónde sale:** de R6 («Para el CHANGELOG», repaso completo) del informe de la tanda de calidad, más los detalles del sitio de sus puntos 9, 10, R2 y R3.

## 2. Prueba con el paquete real

Todo en `C:\t\prueba-0.9.3\`, fuera del repo, con `timeout` en cada comando y `NG_CLI_ANALYTICS=false`: Angular CLI 22 (`npx -y @angular/cli@22`) y npm.

**El paquete:**

- `pnpm build:cli` (salida 0) y `pnpm pack --pack-destination C:/t/prueba-0.9.3` en `packages/cli` (salida 0) dan `mimi-ng-cli-0.9.3.tgz`.
- **195 archivos**, como la 0.9.2, y 392 041 bytes.
- `tar -tzf`: **0** `.spec.`, `testing/` o `.modificado`.
- Descomprimido:
  - sin rutas personales ni el nombre de usuario (0 coincidencias);
  - el único texto con forma de correo es el ejemplo `name@example.com` (3 veces, en login-02 y signup-01);
  - `author` sin correo.

### 2.1 Proyecto nuevo (`nuevo`)

```sh
npx -y @angular/cli@22 new nuevo --style=tailwind --skip-git --defaults --ssr=false --ai-config=none --package-manager=npm --skip-install
npm install --no-audit --no-fund
npx ng add "C:/t/prueba-0.9.3/mimi-ng-cli-0.9.3.tgz" --skip-confirmation
npx ng g mimi select dropdown-menu command input badge button   # button, para el disparador del menú
npx ng build
```

- Todos con salida 0. En `mimi.json`, los siete (con `dialog`, que trae Command) en `0.9.3`.
- **La página** (`src/app/app.ts`) lleva:
  - `mimi-select`;
  - `mimi-dropdown-menu` con `sheetClass` (la hoja flotante) y radios;
  - `mimi-command` con `current: 'page'` y `(escape)`, la API nueva;
  - dos `input[mimiInput]`, uno con `bg-[url(/lupa.svg)] bg-no-repeat`;
  - un `mimiBadge`.
- `ng build` **en verde**. Solo da el aviso del presupuesto por defecto de un proyecto nuevo de Angular (500 kB; 665,96 kB), que es del proyecto de prueba, no de Mimi.
- **CSS con las utilidades de Tailwind:**
  - `.border-input`, `.bg-no-repeat` y `bg-[url(/lupa.svg)]`;
  - `rounded-b-[var(--mimi-radius-card)]` y `--mimi-sheet-inset: .5rem`, del `sheetClass` de la página;
  - `--mimi-field-line: inset 0 calc(var(--mimi-input-focus-line) * -1) …`;
  - `--tw-inset-shadow: var(--mimi-field-line,0 0 #0000)` (5 estados);
  - `--mimi-field-text` y `safe-area-inset-bottom`.
- **A 390 px:**
  - la hoja del menú flota, a 8 px de los bordes y con esquinas redondeadas, gracias a `sheetClass`;
  - Command muestra la marca de la página actual en «Inicio»;
  - 0 errores de consola.

### 2.2 Actualización desde la 0.9.2 de npm, sin modificar (`actualiza`)

```sh
npx -y @angular/cli@22 new actualiza … --skip-install && npm install --no-audit --no-fund
npx ng add @mimi-ng/cli@0.9.2 --skip-confirmation          # de npm
npx ng g mimi select dropdown-menu command input badge button
npx ng build                                               # verde, con la página de prueba (solo API de la 0.9.2)
# copia de src/, .mimi/ y mimi.json en ..\base-092
npm i -D "C:/t/prueba-0.9.3/mimi-ng-cli-0.9.3.tgz" --no-audit --no-fund
npx ng g mimi select dropdown-menu command input badge button --dry-run
npx ng g mimi select dropdown-menu command input badge button
npx ng build
```

- **`--dry-run`** (salida 0): ocho líneas «actualizado de 0.9.2 a 0.9.3» (option-list, utils/field-styles, select, dropdown-menu, command, badge, button y **theme**) y «no changes were made». `diff -rq` contra la base: **ningún cambio**.
- **En serio** (salida 0):
  - las mismas ocho líneas, y los `UPDATE` de esos archivos, de su copia en `.mimi/base/`, del manifiesto y de `mimi.json` (los siete en `0.9.3`);
  - el tema se actualiza solo (`theme-base.css` y `types.ts`), como dice el CHANGELOG;
  - `input` no cambia de archivo: lo que cambia de los campos está en `utils/field-styles.ts`;
  - `ng build` **en verde** (solo el aviso de 500 kB del proyecto de prueba).

### 2.3 Actualización con un componente modificado

Desde la misma base de la 0.9.2, ya con la 0.9.3 instalada, con una línea añadida al final de `src/app/components/ui/select/select.ts` (copia en `..\base-mod`):

- `ng g mimi … --dry-run` y `ng g mimi …` **salen con código 1 y no cambian nada**: `diff -rq` de `src/` y `.mimi/`, y `diff` de `mimi.json`, contra la base: **ningún cambio**.
- El mensaje:

  ```
  No se cambió nada: actualizar ahora dejaría tu proyecto con piezas de versiones que no encajan, y podría no compilar.
    - select se quedaría en la 0.9.2 (lo modificaste), pero option-list, utils/field-styles y el tema pasarían a la 0.9.3.
  Si sigues, se actualizarían: option-list, utils/field-styles, dropdown-menu, command, badge, button y el tema.
  Salidas:
    1. ng g mimi select --overwrite: …
    2. Adapta tu copia a mano a la 0.9.3 …
    3. ng g mimi select dropdown-menu command input badge button --partial: …
  ```

  Es el «aviso de siempre» del CHANGELOG. Después se devolvió `select.ts` a la base, y con eso se hizo la 2.2.

### 2.4 Un campo con un fondo propio, igual que en la 0.9.2

En el proyecto `actualiza`, el mismo `input[mimiInput]` con `class="bg-[url(/lupa.svg)] bg-no-repeat"` (sin tamaño ni posición), medido antes de actualizar (0.9.2) y después (0.9.3). Chromium, 390 × 844, táctil, y el estilo calculado del campo:

| Estado      | 0.9.2                                                                 | 0.9.3                               |
| ----------- | --------------------------------------------------------------------- | ----------------------------------- |
| En reposo   | `size: auto`, `position: 0% 0%`, `repeat: no-repeat`, `url(lupa.svg)` | **igual**                           |
| Con el foco | lo mismo, más el anillo (`oklch(0.64 0.2 292 / 0.32) 0 0 0 3px`)      | **igual** (también la `box-shadow`) |

- Las capturas del campo (`v092-campo-fondo-{reposo,foco}.png` y `v093-…`) son **idénticas byte a byte** en los dos estados (`cmp`).
- El proyecto nuevo (2.1) da los mismos valores.

### 2.5 Capturas

En `C:\t\capturas\2026-12-13\release-0.9.3\`:

- `nuevo-*`: la página, el campo con fondo en reposo y con el foco, la hoja de Select y la hoja del menú con `sheetClass`;
- `v092-*` y `v093-*`: el proyecto `actualiza` antes y después de actualizar.

Cada medición levantó su servidor en el puerto 4393 (`apps/docs/e2e/serve.mjs`, con `timeout`) y lo cerró al terminar; `netstat` dejó el puerto libre.

## Puertas

Antes del commit de la tarea 1, la primera vuelta dio `pnpm format:check` 0 y `pnpm build` 0, pero **`pnpm test` 1**: «Test timed out in 5000ms» en `guide-pages.spec.ts`, «/docs/states › se pinta…», con un render de 8.1 s. **No se hizo commit.**

- Es la misma prueba que falló igual en el cierre de la tanda de calidad (8.5 s; allí la anoté como alerta). Son dos de las tres últimas vueltas completas. Sola pasa: 38 de 38.
- **Arreglo, en un commit aparte (`8baaf0f`):** esa prueba con `{ timeout: 20_000 }`, como `block-pages.spec.ts` (`describe(…, { timeout: 20_000 })`), con un comentario del porqué. No cambia lo que comprueba.
- **Segunda vuelta:** `pnpm format:check` 0, `pnpm build` 0 y `pnpm test` 0 (docs 805, ui-core 1304, CLI 229). Con las tres terminadas, los dos commits.

Antes del commit `c0c73d1` (este informe): `pnpm format:check` 0, `pnpm build` 0 y `pnpm test` 0 (805, 1304 y 229).

## Bundle

`apps/docs/scripts/check-initial-js.mjs` (crudo / gzip). Esta rama no cambia código de los componentes. Del sitio, solo el arreglo del buscador (una clase fija en la cabecera: +0,02 kB de JS inicial crudo), además del número de versión, textos y pruebas.

|            | 0.9.2             | `main` (antes)    | 0.9.3 (después)   |
| ---------- | ----------------- | ----------------- | ----------------- |
| JS inicial | 306,54 / 97,50 kB | 306,66 / 97,54 kB | 306,68 / 97,54 kB |
| CSS global | 174,15 / 24,91 kB | 178,83 / 25,45 kB | 178,83 / 25,45 kB |

Presupuestos sin cambio: JS, aviso 345 y error 360 kB; CSS, aviso 180 y error 195 kB. Frente a la 0.9.2, el crecimiento es de la tanda de calidad, informado en su rama.

## CI

**Primera vuelta, sobre `c0c73d1`** (`gh run watch 49204573283`, tope de 40 minutos): **falló**. 7 de 8 trabajos en verde; «CLI en proyectos limpios» también en verde.

- **Qué falló:** Playwright (iphone), `pages.spec.ts › abre sin errores ni scroll lateral: /`: «la página no se desplaza de lado», recibido **50** (se esperaba ≤ 0). Los otros 263 pasaron.
- **Por qué** (el artefacto `playwright-iphone`, bajado a `C:\t\capturas\2026-12-13\release-0.9.3\ci-iphone\`):
  - en la captura, el campo del buscador de la cabecera se ve **sin estilos**, con la lupa a todo el ancho y el texto «Buscar componentes…»;
  - el buscador va en `@defer (on idle)`, y ya estaba en la página (su `role="status"` sale en el árbol);
  - un bloque diferido se crea antes de aplicar sus enlaces, y el campo lleva todas sus clases en `[class]`, incluida `max-lg:hidden`;
  - si la medida cae entre la creación y la detección de cambios siguiente, el campo está visible y sin estilos.
  - No viene de esta rama: la portada solo cambia «v0.9.2» por «v0.9.3», del mismo ancho. La CI de `main` sobre el mismo código pasó. Es intermitente.
- **Arreglo** (`54ec303`, solo el sitio): `class="max-lg:hidden"` fijo en el campo, además de `[class]`, en `site-search.ts` y en su marcador de `site-header.html`. Angular junta la clase fija con la del enlace, así que el campo está oculto en el teléfono desde que se crea.
- **Rojo → verde** (`site-search.spec.ts`, prueba nueva): crea `SiteSearch` sin detección de cambios y exige `max-lg:hidden` en el campo.
  - **Rojo:** «expected "" to contain "max-lg:hidden"».
  - **Verde:** 37 de 37 en `layout/`.
  - Con el build nuevo, `pages.spec.ts` en `/` y en `/docs/installation`, `--repeat-each=5` en android, chromium y firefox: **30 de 30**. iPhone (WebKit) no está instalado aquí: lo comprueba la CI siguiente.
- **Puertas antes de `54ec303`:** `pnpm format:check` 0, `pnpm build` 0 y `pnpm test` 0 (806, 1304 y 229).

**Segunda vuelta, sobre `a5abe74`** (con el arreglo; `gh run watch 49207088731`, tope de 40 minutos): salida 0 y **los 8 trabajos en verde** en unos 12 minutos:

- «¿Corre la CI?», formato y build, y pruebas (docs, ui-core y CLI);
- Playwright en chromium, firefox, webkit, android e **iphone**;
- «CLI en proyectos limpios» (`49207088855`), también en verde.

**Tercera vuelta, sobre `6e1768b`** (solo este informe; `gh run watch 49208844894`): **falló**, con 7 de 8 en verde (iPhone también) y «CLI en proyectos limpios» en verde.

- **Qué falló:** Playwright (webkit), `motion-vars.spec.ts › un tema que las define…`: `translate` esperado `0px -2px`, recibido **`0px -1.949895px`**. Los otros 197 pasaron.
- **Por qué:** la prueba es de la tanda de calidad. Esperaba 400 ms fijos a una transición de 0.15 s y leía el valor. Con el equipo de la CI cargado, WebKit aún no había llegado al final. El código no cambió entre la segunda vuelta (verde) y esta, así que es intermitente.
- **Arreglo** (commit aparte, solo la prueba): `expect.poll` hasta el valor final, en vez del tiempo fijo. Vale para la subida del campo, su sombra (la línea y el `-6px`) y la subida del botón. Lo que comprueba no cambia.
- **Verde:** con `--repeat-each=10`, esa prueba 20 de 20 en chromium y firefox, y el archivo entero 26 de 26. WebKit no está instalado aquí: lo comprueba la CI siguiente.
- **Riesgo que queda:** las pruebas «sin las variables, se ve igual…» del mismo archivo también esperan 400 ms. Comparan dos lecturas del mismo elemento y han pasado en todas las vueltas; no las cambié.

El commit de esta línea lanza otra CI; su resultado va en el mensaje final al usuario.

## Alertas

- **La fecha de la 0.9.3** en el CHANGELOG es la de la preparación (13/12/2026). Si publicas otro día, cámbiala.
- **El subtítulo** es una propuesta (ver el punto 1).
- **`guide-pages.spec.ts`:** el tope de 20 s es para la máquina cargada. Si vuelve a fallar con 20 s, ya no es carga, y hay que mirar el render de `/docs/states`.

## NO COMPROBADO

- **pnpm o yarn** en los proyectos de prueba: solo se probó npm.
- **Las salidas `--overwrite` y `--partial`** con `select.ts` modificado: no se probaron en esta versión. Sí en la 0.9.1, y el código de la transacción no cambió desde la 0.9.2.
- **Select centrado en la hoja:** con 5 opciones caben todas, así que la captura no lo muestra. Lo cubren las pruebas de la tanda de calidad (punto 4).
- **Escape en Command** (`(escape)`): solo compila en el proyecto nuevo. Lo cubren las pruebas de M.36.
- **WebKit e iPhone** en local: los cubre la CI.

## Para publicar

Como en la 0.9.2 (`docs/proceso/release.md`):

1. la etiqueta `v0.9.3` sobre el commit de fusión de esta rama en `main`;
2. `npm publish` desde `packages/cli`;
3. la release de GitHub con el título «v0.9.3»;
4. el despliegue.

Los proyectos de prueba y el `.tgz` siguen en `C:\t\prueba-0.9.3\`; ningún servidor quedó levantado.
