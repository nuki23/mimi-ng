# Mimi para Angular (@mimi-ng)

[![npm](https://img.shields.io/npm/v/@mimi-ng/cli)](https://www.npmjs.com/package/@mimi-ng/cli)
[![Licencia: MIT](https://img.shields.io/npm/l/@mimi-ng/cli)](LICENSE)

**[English](#english)** · **[Español](#español)**

## English

UI component library for **Angular 22** and **Tailwind CSS 4**, distributed as source code: a CLI copies each component into your project, and from then on the code is yours.

- Documentation: https://ng.mimiworks.dev/en
- Package: [`@mimi-ng/cli`](https://www.npmjs.com/package/@mimi-ng/cli) (0.x preview)

Mimi for Angular is a [Mimi Works](https://mimiworks.dev) project.

### Why "Mimi"

Mimi comes from "mi, mi" ("my, my" in Spanish): my components, my tools, my work. It started as what I used in my own projects. But the idea I care about most is the opposite: that what you build with Mimi is yours. That is why Mimi is not installed as a closed box: the CLI copies each component into your project, and from then on the code is yours. You can change it as you like, and Mimi respects your changes when new versions come out.

### Quick start

In an Angular 22 project with Tailwind CSS 4 (`ng new my-app --style=tailwind`):

```sh
ng add @mimi-ng/cli
ng g mimi button input card
```

```ts
import { Component } from '@angular/core';
import { MimiButton } from '@/components/ui/button';

@Component({
  selector: 'app-root',
  imports: [MimiButton],
  template: `<button mimiBtn>Save</button>`,
})
export class App {}
```

More details in [`packages/cli/README.md`](packages/cli/README.md) and on the [Installation page](https://ng.mimiworks.dev/en/docs/installation).

### Structure and development

The repository holds the docs site (`apps/docs`), the component source (`packages/ui-core`) and the CLI (`packages/cli`). It needs Node.js 24.15+ and pnpm 12, and everything runs from the root: `pnpm install`, `pnpm dev` (the site at http://localhost:4200), `pnpm build`, `pnpm test` and `pnpm format`. The full list of commands, and how to try the CLI without publishing it, are in the Spanish section below. The project documents ([`docs/spec.md`](docs/spec.md), [`docs/plan.md`](docs/plan.md)) are in Spanish.

### Contributing

Bugs and suggestions go to the [repository issues](https://github.com/nuki23/mimi-ng/issues), in English or Spanish. To send code, start with [`CONTRIBUTING.md`](CONTRIBUTING.md). Security problems go in private: [`SECURITY.md`](SECURITY.md).

### License

[MIT](LICENSE). Third-party notices (Lucide, Octicons) are in [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md).

## Español

Librería de componentes UI para **Angular 22** y **Tailwind CSS 4** que se distribuye como código fuente: una CLI copia cada componente a tu proyecto y desde ese momento el código es tuyo.

- Documentación: https://ng.mimiworks.dev
- Paquete: [`@mimi-ng/cli`](https://www.npmjs.com/package/@mimi-ng/cli) (vista previa 0.x)

![Página de inicio de Mimi para Angular en ng.mimiworks.dev](docs/assets/mimi-ng-showcase.png)

Mimi para Angular es un proyecto de [Mimi Works](https://mimiworks.dev).

### Por qué "Mimi"

Mimi viene de "mi, mi": mis componentes, mis herramientas, mis desarrollos. Empezó como lo que yo usaba en mis propios proyectos.

Pero la idea que más me importa es la contraria: que lo que construyas con Mimi sea tuyo. Por eso Mimi no se instala como una caja cerrada: la CLI copia cada componente a tu proyecto y, desde ese momento, el código es tuyo. Puedes cambiarlo como quieras, y Mimi respeta tus cambios cuando hay versiones nuevas.

Mimi nació como "lo mío". Su promesa es que sea tuyo.

### Inicio rápido

En un proyecto de Angular 22 con Tailwind CSS 4 (`ng new mi-app --style=tailwind`):

```sh
ng add @mimi-ng/cli
ng g mimi button input card
```

```ts
import { Component } from '@angular/core';
import { MimiButton } from '@/components/ui/button';

@Component({
  selector: 'app-root',
  imports: [MimiButton],
  template: `<button mimiBtn>Guardar</button>`,
})
export class App {}
```

Más detalles en [`packages/cli/README.md`](packages/cli/README.md) y en la [página de Instalación](https://ng.mimiworks.dev/docs/installation).

### Estructura

```
apps/docs/          # Showcase: documentación y entorno de pruebas
packages/ui-core/   # Código fuente de los componentes, el tema y las utilidades
packages/cli/       # @mimi-ng/cli: schematics (init, ng-add, ui) y plantillas de ui-core
docs/               # Especificación (spec.md), plan de tareas (plan.md y plan/) e historial
angular.json        # Workspace de Angular con los proyectos "docs" y "ui-core"
```

### Desarrollo

Requiere Node.js 24.15+ y pnpm 12 (ver `docs/spec.md`, sección 2). Todo se ejecuta desde la raíz.

```sh
pnpm install        # instalar dependencias
pnpm dev            # levantar el showcase en http://localhost:4200
pnpm build          # compilar el showcase (dist/docs) y la CLI (packages/cli/dist)
pnpm build:docs     # compilar solo el showcase (lo que se despliega en Cloudflare)
pnpm build:cli      # compilar solo la CLI
pnpm test           # pruebas del showcase, de ui-core y de la CLI
pnpm test:ui-core   # solo ui-core
pnpm test:cli       # solo la CLI (compila antes)
pnpm format         # formatear con Prettier (pnpm format:check solo revisa)
```

### Probar la CLI sin publicarla

1. Compila la CLI y empaquétala en una carpeta **fuera de este repositorio** (aquí, `<carpeta-de-pruebas>`):

   ```sh
   pnpm build:cli
   cd packages/cli
   pnpm pack --pack-destination <carpeta-de-pruebas>
   ```

2. Crea el proyecto de prueba también **fuera de este repositorio** (dentro, pnpm lo trataría como parte del workspace), por ejemplo en `<carpeta-de-pruebas>/app`. Ahí instala el `.tgz` como dependencia de desarrollo y ejecuta `ng add`. `ng add` no acepta el archivo directamente, pero si el paquete ya está instalado, ejecuta su schematic:

   ```sh
   pnpm add -D <carpeta-de-pruebas>/mimi-ng-cli-<versión>.tgz
   pnpm ng add @mimi-ng/cli
   ```

3. Si vuelves a empaquetar la misma versión, dale otro nombre al `.tgz` antes de instalarlo: pnpm guarda en caché el contenido por nombre de archivo.

### Contribuir

Los errores y las sugerencias van en los [issues del repositorio](https://github.com/nuki23/mimi-ng/issues). Para enviar código, empieza por [`CONTRIBUTING.md`](CONTRIBUTING.md). Los problemas de seguridad van en privado: [`SECURITY.md`](SECURITY.md).

### Documentación del proyecto

- [`docs/spec.md`](docs/spec.md): especificación completa.
- [`docs/plan.md`](docs/plan.md): índice de tareas, con el detalle de cada una en [`docs/plan/`](docs/plan/).
- [`CHANGELOG.md`](CHANGELOG.md): cambios por versión.

### Licencia

[MIT](LICENSE). Los avisos de terceros (Lucide, Octicons) están en [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md).
