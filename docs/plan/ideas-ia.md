# Plan: ideas con IA

[← Índice del plan](../plan.md)

Anotado a pedido del usuario el 02/12/2026. **Es una idea, no un plan:** sin versión, sin tareas y sin orden. Cuando el usuario decida hacer una parte, se convierte en una tarea con la plantilla (`docs/plan.md`). Nada de esto cambia la API de los componentes.

**Objetivo:** que un agente (Claude Code u otro) use Mimi bien en el proyecto del usuario sin tener que adivinar: qué está instalado, cómo se escribe cada componente y cómo se actualiza sin pisar los cambios del usuario.

## (a) Bloque de Mimi en `AGENTS.md` del proyecto del usuario

- La CLI escribe y mantiene al día un **bloque marcado** (con comentarios de inicio y fin, sin tocar lo de fuera) en el `AGENTS.md` del proyecto: la versión de Mimi, los componentes y Blocks instalados y las reglas de uso (imports `@/components/ui/<nombre>`, `class` con `cn()`, formularios, tokens en vez de colores fijos, `ng g mimi` para agregar).
- `ng add` pregunta si lo escribe, con **«sí» por defecto**; `ng g mimi` lo actualiza al agregar o actualizar.

## (b) `llms.txt` y `llms-full.txt` en el sitio

- Generados al compilar el sitio, desde las mismas configuraciones de las páginas (`DocPage`) y las guías: `llms.txt` con el índice y `llms-full.txt` con el texto de cada página (uso, API, ejemplos).

## (c) Plugin de Claude Code «mimi»

- En este repo, con `.claude-plugin/marketplace.json`, para instalarlo desde el repo.
- Skills:
  - `/mimi:component`: usar un componente bien (lee el bloque de `AGENTS.md` y la página del componente).
  - `/mimi:add`: agregar componentes o Blocks con `ng g mimi`.
  - `/mimi:page`: armar una página con componentes y Blocks.
  - `/mimi:update`: lo que era la 5.4 (quitada el 02/12/2026; texto en `docs/historial/plataforma.md`): ayudar a pasar los cambios del usuario a la versión nueva usando `.mimi/base/`, sin mezcla automática en la CLI.
  - `/mimi:theme`: armar o ajustar el preset del tema.
  - `/mimi:review`: revisar el uso de Mimi en el proyecto (colores fijos, imports, accesibilidad).
  - `/mimi:migrate`: migrar desde PrimeNG o NG-ZORRO (la guía `/docs/migration`).

## (d) Más adelante: servidor MCP en la CLI

- Un servidor MCP dentro de `@mimi-ng/cli` (listar componentes, leer su API, agregarlos). **Necesita una dependencia nueva: la decide el usuario** (`CLAUDE.md`, spec 2).
