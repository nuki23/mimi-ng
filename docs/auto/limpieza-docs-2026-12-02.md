# Limpieza de docs (modo autónomo, 02/12/2026)

Rama `auto/limpieza-docs-2026-12-02`, desde `main` en `77ff352` (con la fusión de `auto/registro-0.9.0-2026-12-02` y `640b777`). Node `v24.18.0`. Un commit por paso; solo documentación, pruebas que citan documentos y comentarios del sitio. Fuera de esta tanda (sin tocar): los comentarios de `packages/ui-core/src/lib/components`, `blocks` y `utils` (tanda B), el CHANGELOG, el contenido anterior de `docs/auto/` y lo que ya estaba en `docs/historial/` (allí solo se agregan archivos).

Ninguna regla de la comprobación se pasó por una tubería: cada `pnpm format:check`, `pnpm build` y prueba se corrió sin `| tail`/`| head`/`| grep`, con el código de salida a la vista (regla del paso 0).

## Paso 0: regla de los códigos de salida

- **Plan:** una viñeta en `CLAUDE.md`, paso e de «Al terminar una tarea»: las comprobaciones no se canalizan por `tail`, `head` ni `grep` sin mirar su código de salida; si fallan, no hay commit.
- **Hecho:** `CLAUDE.md`, con la fecha (02/12/2026) y el origen (el `format:check` de la rama de registro de la 0.9.0).
- **Evidencia:** `pnpm exec prettier --check CLAUDE.md` → exit 0.

## Paso 1: decisiones del usuario

- **Hecho:** D4 a D8 en `docs/plan/version-1.0.md` («Decidido por el usuario el 02/12/2026», debajo de D1 a D3), y una línea `[x]` en `docs/plan/decisiones.md` que remite a ellas (en el paso 5 pasa al historial con lo demás decidido). En `version-1.0.md` también: la lista de lo menor de la 0.9.x deja solo M.22, 5.12 y 5.14; la tabla de versiones y «Después de la 1.0.0» sin 5.3 ni 5.4, con un enlace a `ideas-ia.md` (se crea en el paso 6).
- No se usó «Decidido por defecto»: todas son del usuario.
- **Evidencia:** `pnpm exec prettier --check docs/plan/version-1.0.md docs/plan/decisiones.md` → exit 0.

## Paso 2: Theme Studio fuera

- **Borrado:** `git rm docs/futuro/theme-studio.md`; `docs/futuro/` queda vacía y desaparece.
- **Menciones quitadas:**
  - `docs/spec.md`: «Tema» (sección 4; los tokens son «el contrato público del tema»), la fila «Entradas avanzadas» del catálogo (`selection`), «Página "Tema"» (sección 11), la lista de entradas avanzadas y el «Motivo» de las reglas de la sección 13, y la nota de `Mimi Theme Studio.dc.html` en «Correcciones pendientes del diseño».
  - `docs/plan.md`: regla 4 (T.2 a T.5 siguen sin reutilizarse, ahora junto con los IDs quitados el 02/12/2026) y la línea D2 de «Terminado» (sin el archivo del Studio ni el enlace).
  - `CLAUDE.md`: la línea de `docs/futuro/`.
  - `.claude/commands/componente.md`: el motivo de los tokens.
  - `packages/ui-core/src/lib/theme/group2-tokens.spec.ts`: solo el nombre de la prueba de `--mimi-corner-shape` («no es un token de Mimi»); lo que comprueba no cambia.
- La página «Tema» del sitio (`/docs/theme`) no se tocó. En `apps/docs` no había textos visibles del Studio (`git grep -i studio` solo da «Estudio Norte», un dato de ejemplo).
- Quedan, a propósito, las dos menciones del registro de la decisión (D7 en `version-1.0.md` y su línea en `decisiones.md`).
- **Evidencia:** `pnpm ng test ui-core --watch=false --include=packages/ui-core/src/lib/theme/group2-tokens.spec.ts` → exit 0, 36 de 36. `git grep -n -i "studio\|docs/futuro"` fuera de `docs/auto`, `docs/historial` y el CHANGELOG: solo las dos del registro.

## Paso 3: `docs/design/` fuera

**Búsqueda antes de borrar** (`git grep` de `docs/design`, `dc.html`, `tokens-mimi`, `mimi-variables`, `LEEME` y `correcciones-pendientes`, fuera de componentes, Blocks y `utils`): **ningún código ni prueba lee archivos de `docs/design/`**; solo lo citan comentarios y documentos.

**Pruebas:**

- `packages/ui-core/src/lib/theme/group2-tokens.spec.ts`: **se queda.** Ya no leía `docs/design/` desde la PD-5 (14/11/2026): compara `theme-base.css` con los valores escritos en la prueba, y eso sigue valiendo (el código es la fuente de verdad). Solo cambia el comentario de cabecera, que nombraba `docs/design/`, `tokens-mimi.css` y `F5 Estructura` (y, en el paso 2, el nombre de una prueba).
- `apps/docs/src/app/design-source.spec.ts`: **se queda sin cambios.** No lee `docs/design/`: comprueba que ni el sitio ni ui-core presentan algo como «provisional» o pendiente de la D6 (M.26), lo que sigue valiendo con el código como fuente de verdad.
- `apps/docs/src/app/public-files.spec.ts`: el `LEEME` que nombra es de `apps/docs/public`, no de `docs/design/`; sin cambios.
- Ninguna prueba se quitó.

**Cambiado:**

- `CLAUDE.md`: la línea de `docs/design/` pasa a «Diseños nuevos» (D8: sistema de diseño «Mimi», solo lo aprobado, en una carpeta nueva).
- `.claude/commands/componente.md`, `cerrar-grupo.md` y `tarea.md`: sin `docs/design/` ni `correcciones-pendientes.md`; «Diseño:» es el diseño aprobado de la tarea.
- `docs/plan.md`: reglas 6 y 7, la plantilla («Diseño:»), «Diseño», y en «Terminado» la 0.2, la D6 y el encabezado de «Tandas de diseño» (con la fecha en que se quitó la carpeta).
- `docs/plan/grupo-5.md` (sin los «Diseño: `F5 …`» de cada línea; una nota común), `mimi-effects.md` y `plataforma.md` (la 5.16 quitada).
- `docs/spec.md`: árbol del monorepo (sección 3), Blocks (sección 4), «Textos del sitio y de los diseños» (sección 5), «Fuente de verdad del diseño» y el origen de `theme-base.css` (sección 6), el diseño del sitio y la landing (sección 10), la sección 11 y la subsección «Correcciones pendientes del diseño» de la 13, **quitada** (eran textos de los diseños borrados que contradecían la spec).
- `README.md` (árbol del repo) y `.prettierignore` (sin la línea `docs/design`).
- Comentarios del sitio: `apps/docs/src/app/dev/theme-page.ts`, `pages/docs/introduction-page.ts`, `pages/home-page.ts` y `pages/docs/theme/theme-page.ts`.
- Borrado: `git rm -r docs/design` (44 archivos).

**Para la tanda B (sin tocar):** citan `docs/design/` en comentarios, y los copia la CLI:

- `packages/ui-core/src/lib/blocks/`: `dashboard-01`, `login-01`, `login-02`, `otp-01`, `pricing-01`, `settings-01`, `signup-01` y `table-01` (el `.ts` de cada uno; 8).
- `packages/ui-core/src/lib/components/` (44): accordion/accordion.ts, avatar/avatar.variants.ts, badge/badge.variants.ts, button/button.variants.ts, calendar/calendar.ts, checkbox/checkbox.ts, color-picker/color-picker.ts, combobox/combobox.ts, command/command.ts, confirm/confirm.ts, context-menu/context-menu.ts, data-table/data-table.ts, date-picker/date-picker.ts, date-range/date-range.ts, dialog/dialog.ts, dropdown-menu/dropdown-menu.ts, file-upload/file-upload.ts, form-field/form-error.ts, form-field/form-field.ts, input-mask/input-mask.ts, input-otp/input-otp.ts, input/input.variants.ts, menu/menu.ts, number-input/number-input.ts, pagination/pagination.ts, password/password.ts, popover/popover.ts, progress/progress.ts, select/select.ts, separator/separator.variants.ts, sheet/sheet.ts, skeleton/skeleton.ts, slider/slider.ts, sortable-list/sortable-list.ts, stepper/stepper.ts, switch/switch.ts, tabs/tabs.ts, tags-input/tags-input.ts, textarea/textarea.variants.ts, toast/toast.ts, toggle-group/toggle-group.ts, toolbar/toolbar.ts, tooltip/tooltip.ts y tree/tree.ts.
- `packages/ui-core/src/lib/utils/control-styles.ts`.
- **Alerta:** también `packages/ui-core/src/lib/theme/theme-base.css` (línea 2, «Valores tomados de docs/design/tokens-mimi.css»). No está en `components`, `blocks` ni `utils`, pero la CLI lo copia igual: cambiar el comentario cambia lo que reciben los usuarios (todo o nada, spec 5). Se dejó para la tanda B, con los demás.

Las menciones de `docs/design/` que quedan en `CLAUDE.md`, `.claude/commands/`, `docs/plan.md`, `docs/plan/version-1.0.md`, `docs/plan/decisiones.md` y `docs/spec.md` son a propósito: dicen que se quitó el 02/12/2026.

- **Evidencia:** `pnpm ng test docs --watch=false` con `design-source`, `introduction-page`, `theme/theme-page`, `home-page` y `public-files` → exit 0, 33 de 33; `group2-tokens.spec.ts` → exit 0, 36 de 36.

## Paso 4: mantenimiento

- **Cómo:** `git mv docs/plan/mantenimiento.md docs/historial/mantenimiento.md` (el texto viaja intacto); en el historial, una cabecera nueva y se quitan las abiertas (M.5, M.20 y M.22); las quitadas (M.7, M.10 y 0.1.1-3) pasan, con su texto tal cual, a «Quitadas (02/12/2026)», con el motivo de cada una. `docs/plan/mantenimiento.md` se escribe de nuevo con solo la M.20 y la M.22, copiadas tal cual; el texto de la M.5 queda dentro de la M.20 como un punto más («M.5, unida a la M.20 (D6…). Su texto, tal como estaba: …»).
- **Comprobación (solo lectura):** un script fuera del repo compara cada línea del archivo original con las de los dos nuevos: **falta 1**, la de la M.5, que es a propósito (su texto está entero dentro de la M.20, con otra viñeta delante). Todo lo demás, idéntico.
- **Índice (`docs/plan.md`):** «Mantenimiento» con solo la M.20 (que nombra la M.5) y la M.22; las hechas, la M.5 unida y las tres quitadas, en «Terminado», bloque «Mantenimiento», con su texto de antes y sin el enlace a `docs/plan/`. La regla de la casilla ya no cita el script de la M.10.
- `docs/plan/version-1.0.md`: la cita de la M.28 apunta al historial.
- **Para la tanda B:** 15 pruebas de `packages/ui-core/src/lib/components/` citan `docs/plan/mantenimiento.md` en un comentario sobre los tiempos de espera (la M.12, hoy en el historial): `calendar`, `color-picker`, `combobox`, `confirm`, `context-menu`, `date-picker`, `date-range`, `dialog`, `dropdown-menu`, `pagination`, `popover`, `select`, `tabs`, `toast` y `tooltip` (`*.spec.ts`). Sin tocar.
- **Evidencia:** `pnpm exec prettier --check docs/plan.md docs/plan docs/historial/mantenimiento.md` → exit 0.

## Paso 5: planes terminados al historial

- **Antes de mover:** el detalle de DP.6 y DP.P (la fila de cada una en la tabla de tandas de `docs-paginas/plan.md`, la nota de la Parte C sobre `block-doc.ts`, y las secciones «Blocks (7 páginas)» y «Vitrina de la portada» de la auditoría) se copió, sin cambiar el texto, a `docs/plan/version-1.0.md`, dentro de su entrada de la 0.9.x; con una nota: la vitrina se revisa con el diseño de la 1.0-16.
- **Movido con `git mv`, sin cambiar el texto:**
  - `docs/plan/refinamiento/` (5 archivos) → `docs/historial/refinamiento/`, archivo por archivo, porque esa carpeta ya existía (con `R-0.6.0.md` y `R-0.7.0.md`); ningún nombre choca. La carpeta vacía que quedó se quitó con `rmdir` (git no la registra).
  - `docs/plan/docs-paginas/` (4) → `docs/historial/docs-paginas/`.
  - `docs/plan/controles/` (1) → `docs/historial/controles/`.
  - `docs/plan/decisiones.md` → `docs/historial/decisiones-plan.md` (nombre nuevo: `docs/historial/decisiones.md` ya existía y en el historial solo se agregan archivos). Se agregó una cabecera y se quitaron las dos líneas de la 5.17, que siguen abiertas.
- `docs/plan/decisiones.md` se escribe de nuevo con solo la 5.17 (la casilla y su línea del índice, en (c), copiadas tal cual) y dónde está lo decidido.
- **Comprobación (solo lectura):** cada línea de la `decisiones.md` original está en `docs/historial/decisiones-plan.md` o en la nueva: faltan 0.
- **Enlaces arreglados en este paso:** `docs/plan.md` (refinamiento, páginas, DP.0 a DP.5 al historial; DP.6 y DP.P a `version-1.0.md`; decisiones; la lista «Historial»), `docs/spec.md` (dos citas del plan del refinamiento), `docs/spec/plantilla-pagina.md` y el comentario de `packages/ui-core/src/lib/field-states.spec.ts` (el inventario de controles).
- **Para la tanda B:** `packages/ui-core/src/lib/utils/field-styles.ts` (línea 3) cita `docs/plan/controles/inventario.md`, hoy en `docs/historial/controles/`. Sin tocar.
- **Evidencia:** `pnpm ng test docs --watch=false` con `agents`, `commands`, `doc-page/doc-pages`, `sizes-page` (lee `docs/spec.md`), `states-page`, `public-files`, `test-workers`, `design-source`, `introduction-page`, `theme-page` y `home-page` → exit 0, 324 de 324. `pnpm ng test ui-core --watch=false` con `field-states`, `group2-tokens`, `api-1.0`, `focus-styles`, `imports` y `no-deprecated` → exit 0, 56 de 56.

## Paso 6: plataforma e idea de IA

- `docs/plan/plataforma.md`: sin la 5.3 ni la 5.4; la introducción dice que se quitaron (D4) y dónde está su texto; la 5.18 ya no remite a `mimi update` como tarea.
- `docs/historial/plataforma.md` (**nuevo**): el texto de la 5.3 y la 5.4 tal cual, con el motivo. Archivo nuevo porque `docs/historial/plan-plataforma.md` ya existía (en el historial solo se agregan archivos); D4 en `version-1.0.md` apunta a él.
- `docs/plan/ideas-ia.md` (**nuevo**, corto, sin versión ni tareas): (a) el bloque marcado en el `AGENTS.md` del proyecto del usuario, con la pregunta en `ng add` y «sí» por defecto; (b) `llms.txt` y `llms-full.txt` generados al compilar el sitio; (c) el plugin de Claude Code «mimi» en este repo (`.claude-plugin/marketplace.json`) con `/mimi:component`, `/mimi:add`, `/mimi:page`, `/mimi:update` (lo que era la 5.4), `/mimi:theme`, `/mimi:review` y `/mimi:migrate`; (d) más adelante, un servidor MCP en la CLI (dependencia nueva: la decide el usuario).
- `docs/plan.md`: fuera las líneas de la 5.3 y la 5.4 de «Plataforma» (pasan a «Terminado» como quitadas); sección nueva «Ideas con IA (sin versión)» con el enlace.
- **Alerta para el usuario (no se tocó, fuera del alcance del paso):** el sitio, la spec y el README de la CLI siguen nombrando el comando `mimi` y `mimi update` como «próximamente»: la portada (`home-page.ts`, la tarjeta «Actualiza sin perder tus cambios» con la insignia «mimi update: próximamente», y su prueba `home-page.spec.ts`), Introducción (`introduction-page.html`), Instalación (`installation-page.html` y su prueba), `install-command.ts`, `commands.spec.ts` (los comandos prohibidos), `docs/spec.md` (secciones 1, 2, 3, 5 y 10) y `packages/cli/README.md` (se publica con el paquete). Con la 5.3 y la 5.4 quitadas, esos textos prometen algo que ya no está en el plan. Cambiarlos es texto visible del sitio y del paquete: lo decide el usuario (qué decir en su lugar: por ejemplo, `ng g mimi` ya actualiza lo que no tocaste, y la ayuda con los cambios propios sería `/mimi:update`).
- **Evidencia:** `pnpm exec prettier --check docs` → exit 0 (abajo, con el commit).

## Paso 7: enlaces y cifras

- **Comprobación de enlaces** (script de solo lectura fuera del repo, `check-links.mjs`): recorre los `.md` de `docs/`, `CLAUDE.md`, `AGENTS.md`, `README.md` y `.claude/`; comprueba cada enlace Markdown relativo (`](…)`) y cada ruta entre comillas invertidas que empieza por `docs/`, `.claude/`, `apps/` o `packages/`.
  - **Enlaces Markdown rotos fuera de `docs/auto/` y del historial anterior: 0** (el único aviso, `/ruta` en `docs/spec/plantilla-pagina.md`, es un ejemplo de URL del sitio).
  - **Dentro de los archivos movidos al historial:** 0 enlaces rotos. Los relativos siguen valiendo: `../../plan.md` desde `docs/historial/<carpeta>/` llega a `docs/plan.md`, los de la misma carpeta viajaron juntos y los de `decisiones-plan.md` (`docs-paginas/…`, `refinamiento/…`) resuelven en `docs/historial/`.
  - **Rutas que no existen, a propósito:** `docs/design/` y `docs/futuro/theme-studio.md` donde se dice que se quitaron (CLAUDE.md, `.claude/commands/`, `docs/plan.md`, `version-1.0.md`, `decisiones.md` del historial y `docs/spec.md`); ejemplos de nombre que no son enlaces (`docs/plan/grupo-4/G4.1.md` en `CLAUDE.md`, «así estaban» `docs/plan/grupo-2/…` y `docs/plan/grupo-3/G3.1.md` en `docs/plan.md`, `components/$ARGUMENTS/` en `/componente`, un informe de ejemplo en A1 de `CLAUDE.md`) y `docs/auto/capturas/` (en `.gitignore`). Todas estaban antes salvo las de `docs/design/` y `docs/futuro/`.
  - En `docs/auto/` y en el historial anterior hay rutas viejas (archivos que ya se habían movido o borrado antes de esta tanda, y `docs/design/…`): no se tocan (fuera de esta tanda).
- `AGENTS.md`: la lista de `docs/plan/` nombraba `blocks/`, que no existe; ahora `version-1.0.md`, `mantenimiento.md`, `decisiones.md` y `m20-lista.md`, y lo terminado en `docs/historial/`.
- **Tamaño de `docs/` (archivos en git):** antes (`main`, `77ff352`) **179 archivos, 5 088 128 bytes (4,85 MiB)**; después (rama, antes del commit de este paso) **139 archivos, 3 579 453 bytes (3,41 MiB)**: −40 archivos y −1,44 MiB. Por carpeta: `docs/plan/` 17 → 8 archivos (243 847 → 52 002 bytes); `docs/historial/` 49 → 62 (534 540 → 738 749); `docs/design/` 44 → 0 (1 525 655 → 0); `docs/futuro/` 1 → 0 (8 989 → 0). Este informe suma unos kB más al cerrar.

**Movido (con `git mv`, texto sin cambiar):**

| De                                                                                                                          | A                                                                                 |
| --------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| `docs/plan/mantenimiento.md`                                                                                                | `docs/historial/mantenimiento.md` (sin las abiertas; las quitadas, en su sección) |
| `docs/plan/decisiones.md`                                                                                                   | `docs/historial/decisiones-plan.md` (sin la 5.17, abierta)                        |
| `docs/plan/refinamiento/plan.md`, `peticiones-usuario.md`, `decisiones-usuario.md`, `combobox-vs-select.md`, `uso-corto.md` | `docs/historial/refinamiento/`                                                    |
| `docs/plan/docs-paginas/plan.md`, `auditoria.md`, `ejemplos.md`, `parte-c.md`                                               | `docs/historial/docs-paginas/`                                                    |
| `docs/plan/controles/inventario.md`                                                                                         | `docs/historial/controles/`                                                       |

**Nuevos:** `docs/plan/mantenimiento.md` y `docs/plan/decisiones.md` (solo lo abierto), `docs/plan/ideas-ia.md`, `docs/historial/plataforma.md` y este informe.

**Borrado (con `git rm`):** `docs/futuro/theme-studio.md` (y la carpeta `docs/futuro/`) y `docs/design/` entera, 44 archivos: los 8 `Block <nombre>.dc.html`; `Mimi Color Picker`, `Componentes`, `Data Table`, `F2 Overlays`, `F2 Select`, `F2 Toast Tabs Toolbar`, `F2 Tokens y Tonos`, `F3 Archivos Tags Toggle Color`, `F3 Combobox Fechas Hora`, `F3 Slider OTP Numero Mascara`, `F4 Command Tree Sortable`, `F4 Data Table y Pagination`, `F4 Panel admin`, `F5 Dashboard y Media`, `F5 Effects`, `F5 Estructura`, `F6 Blocks`, `F7 Pagination`, `Landing v2`, `Pagination`, `Sitio`, `Theme Studio` y `Tokens` (`.dc.html`); `LEEME.md`, `correcciones-pendientes.md`; `image-slot.js`, `lucide.min.js`, `mimi-icon.js`, `mimi-tokens-data.js`, `support.js`; `mimi-effects.css`, `mimi-variables.css`, `mimi-variables-componentes.css`, `mimi-variables-fase2.css`, `mimi-variables-fase3.css` y `tokens-mimi.css`. Siguen en la historia de git (`main`, `77ff352`). Además, la carpeta vacía `docs/plan/refinamiento/` se quitó con `rmdir` (git no registra carpetas vacías: `git rm` no la alcanza).

## Cierre

- **Comprobaciones (sin tuberías; el código de salida, a la vista):** `pnpm format:check` → exit 0; `pnpm build` → exit 0; las pruebas de lo que se cambió, en los pasos 2, 3 y 5 (docs: 324 de 324 en 11 archivos; ui-core: 56 de 56 en 6 archivos). La batería completa (`pnpm test`, Playwright) la corre la CI del PR (los 7 checks, sin cambiar sus nombres).
- **Bundle** (`apps/docs/scripts/check-initial-js.mjs`, salida del `pnpm build` de la rama): JS inicial **295,45 kB crudo / 94,04 kB gzip**, CSS global **154,46 kB crudo / 22,23 kB gzip**; **igual que `main`** (los mismos números que dejó la 0.9.0 en `docs/auto/release-0.9.0-2026-12-02.md`). Solo cambiaron comentarios del sitio, que no llegan al bundle. Ningún presupuesto cambió.
- **Privacidad:** sin correos ni datos personales en los archivos nuevos; los commits con la identidad noreply.
- **Rupturas:** ninguna (solo documentación, comentarios y nombres de pruebas).
- **Alertas para el usuario:**
  1. El sitio, la spec y el README de la CLI siguen anunciando el comando `mimi` y `mimi update` (paso 6): decidir qué dicen ahora.
  2. **Tanda B:** los comentarios que citan `docs/design/` (8 Blocks, 44 archivos de componentes, `utils/control-styles.ts` y `theme/theme-base.css`), `docs/plan/mantenimiento.md` (15 pruebas de componentes, por la M.12) y `docs/plan/controles/inventario.md` (`utils/field-styles.ts`). Cambiarlos cambia lo que copia la CLI (todo o nada, spec 5).
  3. `docs/plan/decisiones.md` era «donde se registran» las decisiones; ahora solo tiene la abierta (5.17), y las del usuario sobre versiones y tareas (D1 a D8) están en `docs/plan/version-1.0.md`, como D1 a D3.
  4. `CLAUDE.md`, A3 (modo autónomo), sigue diciendo que una decisión por defecto se quita del índice de `docs/plan/decisiones.md`: vale igual, porque ese índice sigue ahí.
- **NO COMPROBADO:** nada de lo pedido; la CI, abajo.
- **Mensaje de commit de cada paso:** los de la rama (`git log main..`).
