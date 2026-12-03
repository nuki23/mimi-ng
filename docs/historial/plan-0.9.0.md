# Historial: la 0.9.0 (tandas 1 a 4)

[← Plan hasta la 1.0](../plan/version-1.0.md)

Texto de `docs/plan/version-1.0.md`, sección «0.9.0», tal como quedó al cerrar la puerta 1.0-P9 (02/12/2026, rama `auto/release-0.9.0-2026-12-02`, informe `docs/auto/release-0.9.0-2026-12-02.md`). Lo que no se terminó pasó a la 0.9.x en el plan: la 1.0-11 (en curso hasta la M.20) y DP.6 y DP.P.

## Publicación de la 0.9.0 (registro)

La hizo el usuario (`docs/proceso/release.md`). Datos del usuario, anotados el 02/12/2026; los de npm y de git, comprobados también por Claude ese día:

- `@mimi-ng/cli@0.9.0` publicada en npm el `2026-12-03T01:41:13.462Z` (UTC; las 20:41 del 02/12/2026 en Colombia, UTC−5), según `npm view @mimi-ng/cli time --json`.
- `dist-tags`: `{ latest: '0.9.0' }`.
- Paquete publicado: 195 archivos, 1 446 458 bytes sin empaquetar, shasum `8079f2b17e3b5cd1c559b78f2e381b3a6cc3c682` (`npm view @mimi-ng/cli@0.9.0 dist`): el mismo shasum y los mismos 195 archivos que el `npm pack` de la preparación (`docs/auto/release-0.9.0-2026-12-02.md`).
- Etiqueta anotada `v0.9.0` (objeto `c76e996`) sobre `be7890d` (`Merge pull request #29 from nuki23/auto/release-0.9.0-2026-12-02`, la fusión en `main`, hecha con «Create a merge commit»; el último commit de la rama es `88cf925`), según `git log -1 --oneline v0.9.0`; `git ls-remote --tags origin` la confirma.
- Release de GitHub «0.9.0 — la API que queda fija, CI, accesibilidad y actualización transaccional», creada desde la etiqueta, con la sección del CHANGELOG y marcada como «Latest» (dato del usuario).
- Despliegue: ng.mimiworks.dev muestra la v0.9.0 (comprobado por el usuario).
- Prueba limpia desde npm, en `C:\t\prueba-090` (dato del usuario): proyecto nuevo de Angular 22, `ng add @mimi-ng/cli@0.9.0`, `ng g mimi button` y `ng build` en verde. Initial: `main` 219,15 kB (60,11 kB transferidos), `styles` 63,28 kB (7,57 kB), total 282,44 kB (67,68 kB). Los escenarios con el `.tgz` real, antes de publicar, están en `docs/auto/release-0.9.0-2026-12-02.md`.

## 0.9.0

### Tanda 1: CI y pruebas fiables

Primero, porque la CI vigila todo lo demás.

- [x] **M.17** (hecha el 23/11/2026) Pruebas de docs independientes del `localStorage` de Node 26 (en `mantenimiento.md`). Una CI no puede depender de la versión de Node de la máquina.
- [x] **M.12** (hecha el 23/11/2026) Pruebas deterministas con temporizadores y animaciones (en `mantenimiento.md`), y las que caducan con la máquina cargada (`pages.spec.ts` de la CLI, `components-styles.spec.ts`): en la CI la máquina es más lenta y compartida.
- [x] **M.18** (hecha el 23/11/2026) Los guiones de Playwright al repo (en `mantenimiento.md`): el de medición a 360 px y los que hoy viven fuera (scroll del Sheet, líneas del Stepper, estados de los Blocks, escenarios del navegador), en una carpeta de pruebas de extremo a extremo del showcase. Necesita la decisión sobre Playwright de la 1.0-5.
- [x] **1.0-5** CI en GitHub Actions.
  - **Hecha el 23/11/2026** (rama `auto/0.9.0-tanda1-2026-11-23`, informe `docs/auto/0.9.0-tanda1-2026-11-23.md`, puntos 3 y 4): `.github/workflows/ci.yml` (también en los push a `auto/**`) y `apps/docs/e2e/`. Corrida 45290625519 en verde en **6 min 56 s**; con una prueba rota (rama temporal, corrida 45291896814), en rojo. Una vez, instalar WebKit con sus dependencias tardó 10 min (14 min 50 s en total). Queda para el usuario: exigir los checks en `main`.
  - Depende de: M.12, M.17, M.18.
  - En cada PR y en cada push a `main`: `pnpm install --frozen-lockfile`, `pnpm build` (sin avisos de presupuesto), `pnpm test`, `pnpm format:check`, y Playwright contra el sitio compilado en **Chromium, Firefox y WebKit**, con los navegadores instalados por Playwright en la CI.
  - **Decidido por el usuario (23/11/2026): Playwright como devDependency.** `@playwright/test` (opción (a), la recomendada) **solo como `devDependency` de la raíz**: no entra en `packages/cli`, ni en el registro, ni en las peers de `ui-core` (comprobado con `npm pack --dry-run` de `packages/cli`: el mismo shasum, `22a84602…`, y los mismos 193 archivos antes y después de instalarlo). En la spec 2. Antes, los guiones de las puertas usaban un `playwright-core` instalado fuera, con el Chrome del sistema.
  - **Pedido del usuario (23/11/2026):** además de los tres motores de escritorio, dos proyectos de móvil emulado (un Android en Chromium y un iPhone en WebKit), que usa la revisión móvil de la tanda 1.
  - Node 24.18.0 (el de `.node-version`); pnpm por `packageManager` (12.5.1).
  - Las capturas de un fallo, como artefacto de la ejecución (nunca en el repo, A10).
  - Lo que falle en Firefox o WebKit y no en Chromium: se arregla en la tanda, o se anota como fallo conocido con su tarea, sin desactivar la prueba en silencio.
  - Criterios de hecho: el flujo pasa en un PR de prueba; un PR con un test roto queda en rojo; el tiempo total, medido (objetivo: menos de 15 minutos).
  - Trampa: el agente no puede cambiar la configuración del repositorio en GitHub (proteger `main`, exigir la CI): lo hace el usuario; el informe dice qué marcar.
- [x] **M.15** (hecha el 23/11/2026) Pruebas de accesibilidad con axe (en `mantenimiento.md`; `axe-core` aprobado como devDependency del repo): todas las páginas del showcase, en claro y oscuro, con los paneles flotantes abiertos donde se pueda; en la CI desde el primer día. Las reglas que no apliquen se desactivan una por una con su motivo escrito.

### Tanda 2: la API que queda fija (últimas rupturas)

- [x] **1.0-6** Revisión completa de la API pública.
  - **Hecha el 26/11/2026** (rama `auto/0.9.0-tanda2-2026-11-26`, informe punto 2): `docs/spec/api-1.0.md` (la convención, los cambios C1 a C9, lo pendiente de decidir P1 a P6 y el inventario, escrito antes de cambiar nada con cada inconsistencia marcada); `packages/ui-core/src/lib/api-1.0.spec.ts` compara los exports de cada `index.ts` con el documento. P1 a P6 **decididas por el usuario el 29/11/2026** y aplicadas (una por commit).
  - Recorrido de los 45 componentes y 9 Blocks, `utils` y el tema: entradas, salidas, `model()`, tipos y funciones exportados, `Mimi*Text`, tokens del tema y variables `--mimi-*`, selectores y atributos `data-*`.
  - Entrega: `docs/spec/api-1.0.md`, la lista de lo que queda fijo en la 1.0, componente por componente, y la lista de cambios (cada uno con su motivo).
  - Criterios: nombres coherentes entre componentes parecidos (`tone`, `size`, `disabled`, `readonly`, textos, `min`/`max`); nada interno exportado sin querer (como el `MimiSelectList` de la 0.7.0); cada tipo público con nombre `Mimi*` o del componente; una prueba que compare los exports del `index.ts` de cada componente con la lista de `api-1.0.md`, para que nada entre ni salga sin pasar por la lista.
  - Las decisiones de nombres que no sean obvias van al usuario en una tabla (opción y recomendación), como en el refinamiento; en modo autónomo, A3.
- [x] **1.0-7** (hecha el 26/11/2026: C1 a C6, C8 y C9 de `api-1.0.md`, cada una en el CHANGELOG «Por publicar» con su «Cómo actualizar»; C7 se anuló al revisar el inventario; `success` de Input OTP queda como P2, pendiente de decidir) Nombres inconsistentes (de `docs/auto/decisiones-por-defecto.md`, «Para la revisión de la 0.9.9»; se adelantan a la 0.9.0 porque son rupturas). **RUPTURA.**
  - Depende de: 1.0-6.
  - `success` de Input OTP frente a `tone`; `min`/`max` (Date Picker) frente a `minDate`/`maxDate` (Date Range); el selector `mimi-date-range` y la clase `MimiDateRangePicker`; `MIMI_DATE_PICKER_TEXT`, que vive en `calendar/`; y lo que encuentre la 1.0-6.
  - Cada una, con su «Cómo actualizar» en el CHANGELOG y una prueba.
- [x] **1.0-8** (hecha el 29/11/2026) Data Table: `density` y `size`. **Decidido por el usuario (29/11/2026), P1 (b) de `api-1.0.md`:** los dos, sin pisarse: `size` fija la base (texto, controles y alto de fila) y `density` solo ajusta el relleno vertical sobre ella (compacta resta, cómoda suma); ningún modo con alto fijo. Prueba de las seis combinaciones en `apps/docs/e2e/layout.spec.ts`. **RUPTURA** (los tokens `*-comfortable`).
  - Depende de: 1.0-6.
  - Se solapan (decidido conservar los dos el 10/11/2026, «si molesta, se resuelve en la 0.9.9»). Unir en `size` (y `density` desaparece, **RUPTURA**) o documentar los dos ejes con lo que hace cada uno. Recomendación: unir en `size`, como el resto de los componentes; decide el usuario (o A3).
- [x] **M.24** (hecha el 26/11/2026) Data Table: `pr-3`, `pl-4` y `-ml-1.5` físicos (RTL), junto a la 1.0-8 (en `mantenimiento.md`).
- [x] **M.16** (hecha el 26/11/2026) Auditoría de `readonly`, `aria-labelledby` y `aria-describedby` en todos los controles (en `mantenimiento.md`): puede añadir entradas, así que va con la API.
- [x] **M.21** (hecha el 26/11/2026) Switch con `aria-describedby` (en `mantenimiento.md`).
- [x] **M.8** (hecha el 26/11/2026) La CLI y los bloqueos de «todo o nada» (en `mantenimiento.md`): un Block que no se puede instalar no debe dejar sus dependencias copiadas a medias. **Decidido por el usuario (23/11/2026):** va en esta tanda, con la revisión de la API y la CLI (antes, en la 0.9.x).
- [x] (hechas el 26/11/2026) **M.1** Confirm con acción asíncrona; **M.3** rodeos de aria 22.2; **M.6** Select con una letra estando cerrado; **M.14** los dos ejes del área de Color Picker (en `mantenimiento.md`): cambian o añaden API, así que entran antes de congelarla.

### Tanda 3: documentación y declaración de accesibilidad

- [x] **1.0-9** (hecha el 02/12/2026, `/docs/customization` con la plantilla de guías nueva; informe `docs/auto/0.9.0-tanda2-2026-11-26.md`, sesión del 29/11) Página «Personalización»: el preset, los tokens y la cascada (`--mimi-control-height` → `--mimi-button-height`), `class` con `cn()`, el tamaño heredado (`mimiSize`), con ejemplos.
- [x] **1.0-10** (hecha el 02/12/2026, `/docs/icons`) Página «Iconos»: Lucide por `ng-content`, tamaños con `[&_svg]:size-4`, íconos internos en línea, otros paquetes de íconos.
- [x] **5.5** (hecha el 02/12/2026, `/docs/migration`) Página «Migrar desde PrimeNG / NG-ZORRO» (en `plataforma.md`).
- [x] **5.13** (hecha el 02/12/2026, `/docs/compatibility`; política de Angular aceptada por el usuario el 02/12/2026: una versión menor de Mimi adopta la siguiente mayor) Tabla de compatibilidad, con la política de qué versiones de Angular se soportan.
- [~] **1.0-11** Declaración de accesibilidad: publicada como «parcial» (decidido por el usuario el 02/12/2026); **sigue en el plan, en la 0.9.x**, hasta la M.20.
- [ ] **DP.6** y **DP.P** (plantilla de páginas: Blocks, portada y la puerta): **pasan a la 0.9.x** (no bloquean la 0.9.0: son del sitio, no del paquete).
- [x] README raíz y de la CLI al día (hecho el 02/12/2026, en la puerta: la actualización transaccional, `--partial`, `.modificado` y «Angular 22» según la política; los 45 componentes y 9 Blocks los comprueba `registry.spec.ts`).

### Tanda 4: puerta de la 0.9.0

- [x] **1.0-P9** (cerrada el 02/12/2026, rama `auto/release-0.9.0-2026-12-02`, informe `docs/auto/release-0.9.0-2026-12-02.md`) Puerta de la 0.9.0.
  - Depende de: 1.0-5 a 1.0-11 y lo de la 0.9.0 en «Mantenimiento», «Plataforma» y «Páginas».
  - La lista de «Puerta del grupo» (`/cerrar-grupo`), más: la CI en verde en los tres motores; axe sin fallos (o cada excepción escrita); `docs/spec/api-1.0.md` igual a los exports; todas las rupturas de la 0.9.0 en el CHANGELOG con su «Cómo actualizar»; los escenarios del `.tgz` (npm, pnpm, actualización desde la 0.8.0 real con un componente y una página modificados, `source(none)`); el revisor sobre toda la 0.9.0.
  - Además (decidido por el usuario el 02/12/2026): la actualización transaccional de la CLI.
  - Lo publica el usuario.
