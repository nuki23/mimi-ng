# Plan: Mimi para IA

[← Índice del plan](../plan.md)

**D15 (decidido por el usuario el 14/12/2026; anotado aquí el 18/12/2026):** las ideas con IA pasan a ser un grupo del plan, con este orden. La idea original está en [`ideas-ia.md`](ideas-ia.md); si no coinciden, manda este archivo.

**Objetivo:** que un asistente de IA use Mimi sin adivinar y compruebe su propio trabajo. **Quien no usa IA no recibe nada de esto en su proyecto.**

**Lo que ya existe:** `llms.txt`, `llms-full.txt` y el `.md` de cada página (1.0-18 y 1.0-22), la página Para IA (1.0-25), que muestra lo demás con «Pronto», y el manifiesto (IA.1). Al hacer cada tarea, se cambia ahí su etiqueta (`status` de la sección y el ítem del menú) y en la portada.

**Reglas del grupo**

- Nada se instala sin que el usuario lo pida, y todo se puede quitar.
- Sin rupturas (D2): todo es nuevo y opcional.
- Una sola dependencia nueva, aprobada por el usuario el 14/12/2026: `@modelcontextprotocol/sdk`, en `dependencies` de la CLI (spec 3). Se instala al llegar a la IA.3, no antes.
- **Comandos aprobados:** `/mimi:use`, `/mimi:component`, `/mimi:page`, `/mimi:theme` y `/mimi:review`. Reemplazan la lista de `ideas-ia.md` (`/mimi:add`, `/mimi:update` y `/mimi:migrate` quedan fuera).

## Orden

- [x] **IA.1** El manifiesto: para qué sirve cada pieza (hecha el 20/12/2026 en `auto/ia1-2026-12-20`; informe en `docs/auto/ia1-2026-12-20.md`)
  - v0.9.x · M · Depende de: 1.0-18 · Bloquea: IA.2, IA.3
  - En la configuración de cada página (`DocPage` y `BlockPage`), cuatro campos: **para qué**, **cuándo usarlo**, **cuándo NO** y **palabras clave**. De ahí sale un `mimi.json` que leen la IA y las tareas siguientes.
  - Los campos se escriben una sola vez, en la configuración: `llms.txt`, el `.md` y el manifiesto salen de ahí.
  - **Dónde vive (decidido por el usuario el 19/12/2026):** se publica en el sitio y viaja dentro del paquete de la CLI. **No se copia al proyecto del usuario**, que ya tiene un `mimi.json` distinto: la configuración que escribe `init`. En el paquete se llama `catalog.es.json` y `catalog.en.json` (spec 5, «El manifiesto para IA»).
  - Criterios de hecho: los cuatro campos en todos los componentes y Blocks, en español y en inglés, con una prueba que falle si falta alguno; el manifiesto se genera al compilar, está en el sitio y en el paquete de la CLI, y ni `ng add` ni `ng g mimi` lo copian al proyecto; los «cuándo NO» nombran la pieza que sí conviene.
- [ ] **IA.2** Los avisos en desarrollo (1.0-19) y `mimi:check`
  - v0.9.x · L · Depende de: IA.1 y 1.0-17 (la pide la 1.0-19, [`version-1.0.md`](version-1.0.md)) · Bloquea: IA.3, IA.4
  - `mimi:check` revisa el proyecto del usuario, con o sin IA: colores fijos, entradas que no existen, sintaxis vieja de Angular (`*ngIf`), imports y accesibilidad básica (un campo sin etiqueta). Salida para personas y en JSON.
  - Criterios de hecho: una prueba por regla, con un caso que falla y otro que no; código de salida distinto de 0 si hay problemas; no cambia ningún archivo; los avisos de la 1.0-19, solo con `isDevMode()` y sin código en producción.
- [ ] **IA.3** El servidor MCP, dentro de `@mimi-ng/cli`
  - v0.9.x · L · Depende de: IA.1, IA.2 · Bloquea: IA.4
  - Cuatro herramientas, las del diseño: buscar, ver un componente, agregar y revisar. Responden con la API de la versión **instalada**, no con la del sitio.
  - Base técnica: `@modelcontextprotocol/sdk`. Al 18/12/2026, la 1.32.3 (MIT, Node 18 o más): trae también versión CommonJS, que la CLI necesita (spec 3), pesa 4,5 MB sin comprimir y tiene 17 dependencias directas (entre ellas `express` y `hono`).
  - Trampa: en `dependencies`, la descarga todo el que instala la CLI, use IA o no. Al hacerla, medir cuánto crece la instalación e informarlo.
  - Criterios de hecho: una prueba por herramienta con un cliente real; «agregar» hace lo mismo que `ng g mimi` y respeta los archivos modificados; sin conexión a internet.
- [ ] **IA.4** `ng g mimi-ai`: instala lo de IA
  - v0.9.x · L · Depende de: IA.2, IA.3 · Bloquea: —
  - **El nombre (decidido por el usuario el 19/12/2026):** `ng g mimi-ai`, y `ng g mimi-ai --remove` para quitarlo. No puede llevar dos puntos porque Angular lee lo que va antes de ellos como el nombre de un paquete, y el nuestro es `@mimi-ng/cli`, no `mimi` (que en npm es de otra persona).
  - Se invoca igual que `ng g mimi`: basta con un schematic `mimi-ai` en `packages/cli/src/collection.json`. `ng add` ya deja `@mimi-ng/cli` en `cli.schematicCollections` de `angular.json`, y Angular busca ahí, por su nombre exacto, los comandos sin dos puntos (leído el 19/12/2026 en `@angular/cli`; se prueba al hacer la tarea).
  - Pregunta qué asistente se usa y escribe solo lo suyo:
    - `.mcp.json` en la raíz, y `.cursor/mcp.json` o `.vscode/mcp.json` según el asistente;
    - un bloque marcado en `AGENTS.md`, con `@AGENTS.md` en `CLAUDE.md` **solo si ya existe**;
    - una línea en `.github/copilot-instructions.md`;
    - los comandos `/mimi`, en la carpeta del asistente, y el script `mimi:check` en `package.json`.
  - `--remove` lo quita todo y deja lo demás como estaba.
  - Criterios de hecho: lo de fuera del bloque marcado no cambia; correrlo dos veces no repite nada; `--remove` deja el proyecto igual que antes (una prueba compara los archivos); **una prueba de CI comprueba que sin la opción no queda ningún archivo de IA**; los cinco comandos, probados con un asistente real.
- [ ] **IA.5** Temas con IA y proyectos de prueba (_harnesses_)
  - v0.9.x · L · Depende de: IA.4, 1.0-21 · Bloquea: IA.6
  - `/mimi:theme`: de una descripción («colores del mar») a un tema en claro y oscuro, con el contraste comprobado con las reglas de `theme/contrast.spec.ts`, una vista previa y un respaldo antes de instalarlo.
  - Los proyectos de prueba: tareas reales («agrega un Select al formulario») que un asistente hace en un proyecto limpio, con una comprobación automática del resultado.
  - Criterios de hecho: ningún tema se instala si no cumple el contraste; cada proyecto de prueba se corre con un comando y da un resultado repetible.
- [ ] **IA.6** Un benchmark chico
  - Después de la 1.0 · M · Depende de: IA.5 · Bloquea: —
  - Las mismas tareas con y sin Mimi para IA: cuántas salen bien a la primera y cuántos errores encuentra `mimi:check`.
  - Criterios de hecho: se publica cómo se midió, no solo el número.

## PENDIENTE DE DECIDIR

Nada abierto. El nombre del comando (IA.4) y dónde vive el manifiesto (IA.1) los decidió el usuario el 19/12/2026; están en su tarea.
