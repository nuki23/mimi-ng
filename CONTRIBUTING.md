# Contributing · Contribuir

## English

### Something is wrong, or missing

Open an [issue](https://github.com/nuki23/mimi-ng/issues/new/choose), in English or Spanish. A small example that fails helps more than anything else. Security problems go in private: see [SECURITY.md](SECURITY.md).

### Before writing code

Open an issue first and wait for an answer, except for typos and one-line fixes. A new component, a new option or a visual change needs a decision before the code. Until version 1.0 there are no breaking changes, so some ideas have to wait.

### Set up

You need Node.js 24.15+ and pnpm 12.

```sh
pnpm install
pnpm dev      # the docs site, at http://localhost:4200
pnpm build
pnpm test
pnpm format
```

- `packages/ui-core`: the components, the theme and their tests. This is the code the CLI copies.
- `packages/cli`: the CLI (Angular Schematics).
- `apps/docs`: the docs site, with one page per component.

### Rules the code follows

- `OnPush`, signals (`input()`, `output()`, `model()`), `inject()` and the `host` object. Nothing may depend on Zone.js.
- No fixed colors: only theme tokens (`bg-background`, `border-destructive`).
- Every component accepts `class`, works with the keyboard and has its page on the site.
- A bug fix starts with a test that fails without it.

The full list is in [CLAUDE.md](CLAUDE.md) and the design of each component in [docs/spec.md](docs/spec.md), both in Spanish. Ask in the issue if something is not clear.

### Pull request

Before opening it, `pnpm format:check`, `pnpm build` and `pnpm test` have to pass. Say what changes for someone who uses Mimi, and how you checked it. The continuous integration also runs Playwright in five browsers.

## Español

### Algo falla, o falta

Abre un [issue](https://github.com/nuki23/mimi-ng/issues/new/choose), en español o en inglés. Lo que más ayuda es un ejemplo pequeño que falle. Los problemas de seguridad van en privado: mira [SECURITY.md](SECURITY.md).

### Antes de escribir código

Abre primero un issue y espera la respuesta, salvo para erratas y arreglos de una línea. Un componente nuevo, una opción nueva o un cambio de aspecto se deciden antes de escribirlos. Hasta la versión 1.0 no hay rupturas, así que algunas ideas tienen que esperar.

### Prepararlo

Necesitas Node.js 24.15 o superior y pnpm 12.

```sh
pnpm install
pnpm dev      # el sitio, en http://localhost:4200
pnpm build
pnpm test
pnpm format
```

- `packages/ui-core`: los componentes, el tema y sus pruebas. Es el código que copia la CLI.
- `packages/cli`: la CLI (Angular Schematics).
- `apps/docs`: el sitio, con una página por componente.

### Reglas que sigue el código

- `OnPush`, signals (`input()`, `output()`, `model()`), `inject()` y el objeto `host`. Nada puede depender de Zone.js.
- Cero colores fijos: solo los tokens del tema (`bg-background`, `border-destructive`).
- Todo componente acepta `class`, se usa con el teclado y tiene su página en el sitio.
- Un arreglo empieza por una prueba que falla sin él.

La lista completa está en [CLAUDE.md](CLAUDE.md), y el diseño de cada componente, en [docs/spec.md](docs/spec.md). Si algo no queda claro, pregunta en el issue.

### Pull request

Antes de abrirlo tienen que pasar `pnpm format:check`, `pnpm build` y `pnpm test`. Cuenta qué cambia para quien usa Mimi y cómo lo comprobaste. La integración continua corre además Playwright en cinco navegadores.
