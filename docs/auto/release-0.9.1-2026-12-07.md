# Preparación de la 0.9.1 (07/12/2026)

Rama `auto/release-0.9.1-2026-12-07`, creada desde `main` en `f2dfc7d` (la fusión del PR #34), con Node 24.18.0. Un commit por tarea. **No se publicó nada, no se creó ninguna etiqueta, no se desplegó el sitio y no se abrió ningún PR.**

Entra lo fusionado desde la 0.9.0: D1 en el tema por defecto y en `MIMI_THEME_NEUTRAL`, los grosores y la sombra de los campos por variables, los comentarios sin referencias internas, el README al día, los arreglos del sitio M2 a M5 y M.22, y el plan al día. Versión de parche: **sin rupturas** (D2); ningún nombre público cambia.

## Commits

| Commit    | Tarea                                                                               |
| --------- | ----------------------------------------------------------------------------------- |
| `3debfa5` | 1. Versión 0.9.1 y CHANGELOG                                                        |
| `6e13d5e` | 2. «Cómo actualizar desde la 0.9.0» en el CHANGELOG, según la prueba con el paquete |
| `7501e90` | 3. Este informe (CI en verde sobre él)                                              |
| (este)    | El resultado de la CI en el informe                                                 |

## 1. Versión y CHANGELOG (`3debfa5`)

- `packages/cli/package.json`: `"version": "0.9.1"`. El sitio la lee sola de ahí (`SITE.version`, también la hoja de los Blocks de M.22); el build la copia a `dist/registry.json`.
- **Escritos a mano, como en la 0.9.0 (`88795d5`):** el `mimi.json` de ejemplo de `installation-page.ts` (`"button": { "version": "0.9.1" }`), «button actualizado de 0.9.0 a 0.9.1» en `installation-page.html`, y `docs/proceso/release.md` (los ejemplos `X.Y.Z`/`X.Y.W` pasan a 0.9.1/0.9.0; las 0.9.x no tienen puerta de grupo; su registro de publicación va en `docs/plan/version-1.0.md`, una sección por versión: **decisión mía, revísala**).
- **Sin cambiar:** las menciones a la 0.9.0 como historia, y la declaración de accesibilidad («Declaración parcial (versión 0.9.0, 02/12/2026)», en `accessibility.guide.ts`): es la fecha y la versión de la declaración, que no se volvió a revisar; la 0.9.0 no la cambiaba en cada versión.
- **CHANGELOG:** «Sin publicar» pasa a `## 0.9.1 (07/12/2026): campos con más contraste`, con una entrada de que es la primera 0.9.x sin rupturas, y una sección nueva «Documentación» con M2 a M5 y M.22 (del sitio, sin efecto en lo que copia la CLI). **La fecha es la de la preparación**: si publicas otro día, cámbiala.
- **Subtítulo propuesto: «campos con más contraste».**

## 2. Prueba con el paquete (`6e13d5e`)

Todo en `C:\t\prueba-0.9.1\`, fuera del repo, con `timeout` en cada comando y `NG_CLI_ANALYTICS=false`. Angular CLI 22 (`npx -y @angular/cli@22`), npm.

**El paquete:** `pnpm build:cli` (salida 0) y `pnpm pack --pack-destination C:/t/prueba-0.9.1` en `packages/cli` → `mimi-ng-cli-0.9.1.tgz`, **195 archivos**, 388.508 bytes (como la 0.9.0: 195). `tar -tzf`: **0** `.spec.`, `testing/` o `.modificado`; descomprimido, sin correos ni rutas personales. `theme-base.css` del paquete: `--mimi-input: oklch(0.65 0.014 292)` (línea 56) y `oklch(1 0.007 292 / 35%)` (línea 552, `.dark`).

### 2.1 Proyecto nuevo (`nuevo`)

```sh
npx -y @angular/cli@22 new nuevo --style=tailwind --skip-git --defaults --ssr=false --ai-config=none --package-manager=npm
# la instalación de ng new agotó su timeout de 540 s; se terminó con: npm install --no-audit --no-fund (salida 0)
npx ng add "C:/t/prueba-0.9.1/mimi-ng-cli-0.9.1.tgz" --skip-confirmation
npx ng g mimi input select textarea
npx ng build
```

- `mimi.json`: input, select y textarea en `0.9.1`.
- Tema copiado: `--mimi-input: oklch(0.65 0.014 292)` en `:root` y `oklch(1 0.007 292 / 35%)` en `.dark`; idéntico (`cmp`) al que deja la actualización del punto 2.2.
- Con una página que usa `input[mimiInput]`, `mimi-select` y `textarea[mimiTextarea]`: `ng build` **en verde**. El CSS lleva `--mimi-input` con los dos valores nuevos y las utilidades de Tailwind (`.border-input{border-color:var(--mimi-input)}`, `--mimi-control-height` 15 veces; Tailwind 4.3.5 cargó bien esta vez). Solo el aviso del presupuesto por defecto de un proyecto nuevo de Angular (500 kB; 554 kB con los tres componentes y el CDK), que es del proyecto de prueba, no de Mimi.

### 2.2 Quien actualiza desde la 0.9.0 (`actualiza`)

```sh
npx -y @angular/cli@22 new actualiza --style=tailwind --skip-git --defaults --ssr=false --ai-config=none --package-manager=npm --skip-install
npm install --no-audit --no-fund
npx ng add @mimi-ng/cli@0.9.0 --skip-confirmation     # de npm
npx ng g mimi input
npx ng build                                          # verde, con una página que usa mimiInput
# copia de src/, .mimi/ y mimi.json en ..\base-090 como base (el git del proyecto no se usó: `git add .` está denegado)
npm i -D "C:/t/prueba-0.9.1/mimi-ng-cli-0.9.1.tgz" --no-audit --no-fund
npx ng g mimi input --dry-run
npx ng g mimi input
npx ng build
```

**Tema sin modificar:** con la 0.9.0, `--mimi-input` era `oklch(0.88 0.014 292)` / `oklch(1 0.007 292 / 15%)`.

- `--dry-run`: lista `utils/control-styles`, `utils/field-state`, `utils/field-styles`, `utils/size`, `input` y `theme` «actualizado de 0.9.0 a 0.9.1», 20 líneas `UPDATE` y «no changes were made»; `diff -rq` contra la base: **ningún cambio**.
- En serio: lo mismo. **El tema se actualiza solo y entero**, no solo el borde: el `theme-base.css` (58 líneas distintas: el borde y las tres variables nuevas), `types.ts`, `provider.ts` y `neutral.ts`; el manifiesto queda en `0.9.1`. `ng build` **en verde**. No hay que hacer nada a mano.

**Tema modificado** (desde la misma base de la 0.9.0, con `--mimi-primary: oklch(0.55 0.2 150)` en `:root` del `theme-base.css`; copia en `..\base-mod`):

- `ng g mimi input --dry-run` y `ng g mimi input`: los dos **salen con código 1 y no cambian nada** (`diff -rq` contra la base: ningún cambio, tampoco en `input` ni en las utilidades). El mensaje:

  ```
  No se cambió nada: actualizar ahora dejaría tu proyecto con piezas de versiones que no encajan, y podría no compilar.
    - el tema se quedaría en la 0.9.0 (lo modificaste), pero input pasaría a la 0.9.1.
  Si sigues, se actualizarían: utils/control-styles, utils/field-state, utils/field-styles, utils/size y input.
  Salidas:
    1. ng g mimi input --overwrite: reemplaza tu copia por la 0.9.1; …
    2. Adapta tu copia a mano a la 0.9.1 …
    3. ng g mimi input --partial: aplica lo posible, como hasta la 0.8.0; …
  ```

  Es la actualización transaccional de la 0.9.0 (decidida por el usuario el 02/12/2026), **no un fallo de la CLI**: no se arregló nada.

- **Salida 1, `ng g mimi input --overwrite`:** reemplaza el tema («Reemplazado (--overwrite): ~ src/app/components/ui/theme/theme-base.css»), actualiza todo a la 0.9.1 (borde nuevo) y guarda la copia del usuario en `.mimi/base/theme/theme-base.css.modificado` (idéntica a la modificada, `diff`). **El primario propio se pierde del tema** y hay que volver a ponerlo a mano. Después, `ng g mimi input` responde «Nada que hacer»; `ng build` en verde.
- **Salida 3, `ng g mimi input --partial`** (desde la base modificada otra vez): actualiza input y las utilidades y deja el tema en la 0.9.0 (el primario propio y el **borde viejo**), con el aviso «El tema no se actualizó a 0.9.1 porque modificaste … Los componentes de la 0.9.1 usan tokens nuevos del tema: sin ellos, algunos estilos no se generan…». `ng build` **en verde**. Los tokens nuevos tienen valor por defecto en los componentes (`var(--mimi-input-border-width,var(--mimi-border-width,1px))`, `var(--mimi-shadow-field,0_0_transparent)`, `var(--mimi-focus-ring-width,3px)`), así que los campos se ven como en la 0.9.0. Para el borde nuevo, dos líneas a mano.

**Respuesta a la pregunta:** si no tocaste el tema, se actualiza solo (todo el tema, no solo el borde). Si lo tocaste, no se actualiza nada hasta que eliges: `--overwrite` (tema nuevo, y vuelves a aplicar tus cambios desde el `.modificado`) o `--partial` (te quedas con tu tema y el borde viejo; el nuevo, a mano). Nunca se queda el borde viejo sin avisar.

**CHANGELOG:** sección «Cómo actualizar desde la 0.9.0» con esos casos (y el de `MIMI_THEME_NEUTRAL`) y cómo volver al borde viejo; la entrada de D1 remite a ella.

## 3. Comprobaciones

- `pnpm format:check`: **verde** (salida 0).
- `pnpm build`: **verde** (salida 0), sin avisos de presupuesto.
- `pnpm test`: la primera corrida **falló** con salida 1: `packages/cli/src/init.spec.ts` > «proyecto limpio…» agotó sus 5 s (la primera prueba del archivo, que crea el workspace; 222 de 223), mientras la máquina tenía cargados los proyectos de prueba. Sola, `pnpm test:cli`: 223/223 (salida 0). Segunda corrida completa de `pnpm test`: **verde** (salida 0): **docs 663, ui-core 1273, CLI 223**. Esta rama no toca código de la CLI. No se cambió el tiempo de la prueba.

**Bundle** (`check-initial-js.mjs`; crudo / gzip), sin cambio frente a `main`:

|            | 0.9.0             | `main` (antes)    | 0.9.1 (después)   |
| ---------- | ----------------- | ----------------- | ----------------- |
| JS inicial | 295,45 / 94,04 kB | 295,66 / 94,11 kB | 295,66 / 94,11 kB |
| CSS global | 154,46 / 22,23 kB | 157,24 / 22,49 kB | 157,24 / 22,49 kB |

Presupuestos sin cambio (JS: aviso 345, error 360 kB; CSS: aviso 180, error 195 kB). Frente a la 0.9.0, el CSS crece por las variables de grosor y sombra y el borde nuevo, y el JS por M3 y M5 (ya informados en sus ramas).

**CI** (`gh run watch 47982177048`, run de push sobre `7501e90`, que contiene la versión y el CHANGELOG): **los 7 checks en verde**: Formato y build, Pruebas (docs, ui-core y CLI) y Playwright en chromium, firefox, webkit, android e iphone (más el paso previo «¿Corre la CI?»). Ningún Playwright falló por la máquina. El primer `gh run watch` se cortó por un error de red local («error connecting to api.github.com»), no de la CI; el segundo terminó con salida 0. El commit de esta línea (solo el informe) lanza otra CI.

## NO VERIFICADO

- **El aspecto en un navegador** de los dos proyectos de prueba (solo `ng build` y el CSS generado; el contraste de D1 lo comprueban `contrast.spec.ts` y la CI con axe).
- **pnpm o yarn** en los proyectos de prueba (solo npm).
- **La salida 2** («adapta tu copia a mano»): no se probó; es manual.
- **La decisión del lugar del registro de las 0.9.x** (`docs/plan/version-1.0.md`): mía, pendiente de que la revises.

## Para publicar

La etiqueta `v0.9.1`: como la `v0.9.0`, que va sobre la fusión del PR en `main` (`be7890d`), ponla sobre el commit de fusión de esta rama en `main`; su contenido es el del último commit de la rama. Si prefieres etiquetar antes de fusionar, el último commit de la rama (el de esta línea): el código y el CHANGELOG son los de `7501e90`, con la CI en verde. Después, `docs/proceso/release.md`: `npm publish` desde `packages/cli`, la etiqueta, la release de GitHub y el despliegue. Si publicas otro día, cambia la fecha del CHANGELOG.

Limpieza: los proyectos de prueba y el `.tgz` siguen en `C:\t\prueba-0.9.1\` por si quieres verlos; ningún servidor quedó levantado.
