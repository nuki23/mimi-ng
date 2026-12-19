# Plan: ideas con IA

[← Índice del plan](../plan.md)

**Desde el 18/12/2026, el plan es [`mimi-ia.md`](mimi-ia.md)** (D15, decidido por el usuario el 14/12/2026): los puntos (a), (c) y (d) son las tareas IA.1 a IA.6, con otros comandos. Lo de abajo queda como el texto original de la idea; solo siguen siendo ideas el generador de temas a partir de una semilla y mimi-studio.

Anotado a pedido del usuario el 02/12/2026. **Es una idea, no un plan:** sin versión, sin tareas y sin orden. Cuando el usuario decida hacer una parte, se convierte en una tarea con la plantilla (`docs/plan.md`). Nada de esto cambia la API de los componentes.

**Objetivo:** que un agente (Claude Code u otro) use Mimi bien en el proyecto del usuario sin tener que adivinar: qué está instalado, cómo se escribe cada componente y cómo se actualiza sin pisar los cambios del usuario.

## (a) Bloque de Mimi en `AGENTS.md` del proyecto del usuario

- La CLI escribe y mantiene al día un **bloque marcado** (con comentarios de inicio y fin, sin tocar lo de fuera) en el `AGENTS.md` del proyecto: la versión de Mimi, los componentes y Blocks instalados y las reglas de uso (imports `@/components/ui/<nombre>`, `class` con `cn()`, formularios, tokens en vez de colores fijos, `ng g mimi` para agregar).
- `ng add` pregunta si lo escribe, con **«sí» por defecto**; `ng g mimi` lo actualiza al agregar o actualizar.

## (b) `llms.txt` y `llms-full.txt` en el sitio → ya no es una idea: la tarea 1.0-18

**Desde el 07/12/2026 deja de ser una idea:** es la tarea **1.0-18** de la 0.9.x ([`version-1.0.md`](version-1.0.md)), donde está el detalle; el inglés, en la 1.0-22 (D12). Lo de abajo queda como el texto original de la idea.

- Generados al compilar el sitio, desde las mismas configuraciones de las páginas (`DocPage`) y las guías: `llms.txt` con el índice y `llms-full.txt` con el texto de cada página (uso, API, ejemplos).
- **Desde el 07/12/2026 es una tarea de la 0.9.x: la 1.0-18** (`version-1.0.md`), con un `.md` por página y «Copiar como Markdown».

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

## Después de la versión estable

Anotado a pedido del usuario el 07/12/2026. Sigue siendo una idea, sin versión ni tareas: va después de la 1.0.0. Lo que ya es tarea de la 0.9.x está en [`version-1.0.md`](version-1.0.md): la guía de buenas prácticas (1.0-17), `llms.txt` en el sitio (1.0-18, lo que era el punto (b)) y los avisos en modo desarrollo (1.0-19).

### Temas

- **Generador de temas a partir de una semilla:** un color, un radio y una fuente, y sale el preset completo (claro y oscuro, con los tokens de `theme-base.css`).
- **5 estilos base** de los que parte el generador. (Los temas descargables del sitio, 1.0-21 de la 0.9.x desde el 07/12/2026, son cinco: Mimi, Caramelo, 8 bits, Nube y Sobrio; pueden ser esos estilos base.)
- **El Theme Studio es el proyecto aparte mimi-studio** (D7, decidido por el usuario el 02/12/2026; anotado aquí el 07/12/2026): no vive en mimi-ng. En el sitio, «Crea el tuyo · Próximamente» del menú «Tema» (1.0-21) apunta a él cuando exista.
- **Comando `/mimi:theme`** (el del plugin, punto (c)) que usa el generador.
- **Un repo aparte, «mimi-studio»**, con dos modos: **web** y **local**. El modo local vive en la máquina del usuario y **no se sube al proyecto** (no es una dependencia ni copia archivos propios al repo del usuario; solo escribe el preset). Es el Theme Studio que se sacó de mimi-ng (D7, 02/12/2026).
- **Un servidor MCP, más adelante** (como el punto (d)).

### Comandos de IA

- `/mimi:component`, `/mimi:page` y `/mimi:review` (los del punto (c)) **aplican la guía de buenas prácticas** (1.0-17): una modal a la vez, un botón principal por vista, la escala de espacios, las zonas táctiles, el Sheet en el teléfono, etc. `/mimi:review` la usa también para revisar.

### Propuesta de instalación

**Propuesta, se decide al llegar a esto.**

- `ng add` ofrece agregar el bloque de Mimi a `AGENTS.md` (punto (a)), con **«sí» por defecto**.
- `llms.txt` **siempre publicado** en el sitio (1.0-18).
- El plugin «mimi» **recomendado, no instalado automáticamente** (`ng add` lo menciona; el usuario lo instala si quiere).
- El servidor MCP, **opcional**.
