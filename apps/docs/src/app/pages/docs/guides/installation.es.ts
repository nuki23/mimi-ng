import type { GuidePage } from '../../../guide-page/guide-page.types';

/**
 * Instalación (tareas 3.7 y 3.9; spec, sección 5), con la plantilla nueva de guía (1.0-20; diseño,
 * `Instalacion.dc.html`). Contra lo que la CLI hace de verdad. Los textos, en español (D12: el
 * inglés irá en `installation.en.ts`). Lo largo va en «Más detalles», sin perder nada de la página
 * anterior (también `aliases.blocks`/`pages` y la espera de pnpm 11).
 */
export const INSTALLATION_ES: GuidePage = {
  name: 'Instalación',
  group: 'Empezar',
  lead: 'Mimi se instala con una CLI que copia los componentes a tu proyecto. Desde ese momento, el código es tuyo.',
  intro: [
    {
      kind: 'note',
      text: '¿Vienes de PrimeNG o NG-ZORRO? La [guía de migración](/docs/migration) tiene el equivalente de cada componente y cómo pasar tus pantallas poco a poco.',
    },
  ],
  sections: [
    {
      id: 'requirements',
      title: 'Requisitos',
      step: 1,
      blocks: [
        { kind: 'text', text: 'Angular 22.3 o superior y Tailwind CSS 4. Para un proyecto nuevo:' },
        {
          kind: 'code',
          code: 'ng new mi-app --style=tailwind',
          lang: 'bash',
          label: 'Crear un proyecto',
        },
        {
          kind: 'text',
          text: 'Si tu proyecto ya existe y todavía no usa Tailwind, sigue la [guía de Tailwind CSS para Angular](https://tailwindcss.com/docs/installation/framework-guides/angular). Mimi lo verifica antes de empezar: si falta algo, se detiene con un mensaje que explica qué hacer. No cambia tus archivos; solo queda la CLI en tus `devDependencies`, porque Angular la instala antes de ejecutarla.',
        },
      ],
    },
    {
      id: 'install',
      title: 'Instala Mimi',
      step: 2,
      blocks: [
        {
          kind: 'text',
          text: 'Instala la CLI como dependencia de desarrollo y configura el proyecto:',
        },
        { kind: 'code', code: 'ng add @mimi-ng/cli', lang: 'bash', label: 'Instalar Mimi' },
        {
          kind: 'text',
          text: 'Esto es lo que cambia en tu proyecto. Si lo ejecutas de nuevo no duplica nada: te dice que Mimi ya estaba configurado.',
        },
        {
          kind: 'table',
          table: {
            label: 'Lo que cambia',
            columns: ['Archivo', 'Qué cambia'],
            rows: [
              [
                '`src/styles.css`',
                'Importa el tema de Mimi justo después de `@import "tailwindcss"` y, con Tailwind 4.1 o superior, excluye `.mimi/` del escaneo de Tailwind (`@source not "../.mimi";`).',
              ],
              [
                '`tsconfig.json`',
                'Agrega el alias `@/components/ui/*` apuntando a la carpeta de componentes, sin borrar tus comentarios ni tus paths. Si `tsconfig.app.json` tiene sus propios paths, también ahí.',
              ],
              [
                '`angular.json`',
                'Agrega `@mimi-ng/cli` a `cli.schematicCollections`, después de `@schematics/angular`: así funcionan `ng g mimi` y también `ng g component`.',
              ],
              [
                '`package.json`',
                'Agrega `clsx`, `tailwind-merge` y `class-variance-authority`, y los instala con tu gestor de paquetes (pnpm, npm, yarn o bun).',
              ],
              [
                '`src/app/components/ui/`',
                'Copia el tema (`theme/`) y las utilidades base (`utils/cn.ts` y `utils/control-styles.ts`).',
              ],
              ['`mimi.json`', 'Crea la configuración de Mimi.'],
              ['`.mimi/`', 'Guarda las copias originales de los archivos y sus versiones.'],
            ],
          },
        },
        { kind: 'subtitle', id: 'options', title: 'Opciones' },
        {
          kind: 'table',
          table: {
            label: 'Opciones de ng add',
            columns: ['Opción', 'Qué hace'],
            rows: [
              [
                '`--icons`',
                'Instala `@lucide/angular` para tus íconos. Si la terminal es interactiva, lo pregunta; si no, no lo instala.',
              ],
              ['`--project`', 'Elige la aplicación si el workspace tiene varias.'],
              [
                '`--overwrite`',
                'Reemplaza los archivos de Mimi que modificaste. Tu versión queda en `.mimi/base/`, para comparar.',
              ],
            ],
          },
        },
        {
          kind: 'code',
          code: 'ng add @mimi-ng/cli --icons',
          lang: 'bash',
          label: 'Instalar Mimi con los íconos',
        },
      ],
    },
    {
      id: 'add',
      title: 'Agrega componentes',
      step: 3,
      blocks: [
        {
          kind: 'text',
          text: 'Cada componente se copia a `src/app/components/ui/<nombre>`, junto con lo que necesita (por ejemplo, FormField trae `utils/field-state.ts`), y se instalan las dependencias que falten:',
        },
        { kind: 'code', code: 'ng g mimi button', lang: 'bash', label: 'Agregar Button' },
        { kind: 'text', text: 'Puedes pedir varios a la vez:' },
        {
          kind: 'code',
          code: 'ng g mimi button input card',
          lang: 'bash',
          label: 'Agregar varios componentes',
        },
        {
          kind: 'text',
          text: 'Sin nombres, la CLI muestra un menú para elegirlos (en una terminal interactiva):',
        },
        { kind: 'code', code: 'ng g mimi', lang: 'bash', label: 'Elegir de un menú' },
      ],
    },
    {
      id: 'use',
      title: 'Úsalos',
      step: 4,
      blocks: [
        {
          kind: 'text',
          text: 'Importa el componente con el alias `@/components/ui` en tu componente standalone.',
        },
        {
          kind: 'code',
          lang: 'angular-ts',
          label: 'Usar Button',
          code: [
            "import { Component } from '@angular/core';",
            "import { MimiButton } from '@/components/ui/button';",
            '',
            '@Component({',
            "  selector: 'app-root',",
            '  imports: [MimiButton],',
            '  template: `<button mimiBtn>Hola, Mimi</button>`,',
            '})',
            'export class App {}',
          ].join('\n'),
        },
      ],
    },
    {
      id: 'details',
      title: 'Más detalles',
      blocks: [
        {
          kind: 'details',
          summary: 'Si modificaste un componente',
          blocks: [
            {
              kind: 'text',
              text: 'Los componentes que modificaste nunca se sobrescriben sin que lo pidas: al volver a ejecutar `ng g mimi`, se omiten con un aviso. Con `--overwrite` se reemplazan por la versión de Mimi, y tu copia queda en `.mimi/base/<archivo>.modificado`. Cómo pasar a una versión nueva, paso a paso, en [Actualizar](/docs/updating).',
            },
            {
              kind: 'code',
              code: 'ng g mimi button --overwrite',
              lang: 'bash',
              label: 'Reemplazar un componente modificado',
            },
            {
              kind: 'text',
              text: 'Los que no tocaste se actualizan con `ng g mimi --all` y una versión nueva de la CLI, y te dice cuáles («button actualizado de 0.12.0 a 0.13.0»). Si solo cambió su formato (tu Prettier) o sus finales de línea, no cuentan como modificados.',
            },
            {
              kind: 'text',
              text: 'El tema también se actualiza (`components/ui/theme/` y las utilidades que copió `ng add`), si no lo modificaste: los componentes nuevos usan tokens nuevos. Si lo modificaste, no se toca: si no cambió en la versión nueva, la actualización sigue y te lo dice; si cambió, el aviso te dice qué hacer.',
            },
            {
              kind: 'text',
              text: 'Todo o nada: si modificaste un archivo de un componente de una versión anterior, no se actualiza ninguno de sus archivos (así no se mezclan versiones), ni los componentes que lo necesitan (Confirm usa Button). El aviso dice cuál no se actualizó y por qué. Para actualizarlo, usa `--overwrite` y vuelve a aplicar tus cambios, o adáptalo a mano comparando con la copia original de `.mimi/base/`, y dilo con `--adapted`.',
            },
            {
              kind: 'text',
              text: 'Sin piezas que no encajan: si lo que modificaste se quedaría en su versión mientras algo que usa se actualiza (tu Button de antes con el tema nuevo, o tu Data Table con la tabla nueva), la CLI no cambia nada y te muestra el plan con tres salidas: `--overwrite` en lo que modificaste, adaptarlo a mano y decirlo con `--adapted`, o `--partial` para aplicar lo posible (puede no compilar hasta que lo adaptes). Un Block que modificaste no lo detiene: es tu pantalla.',
            },
            { kind: 'text', text: 'Para ver el plan sin cambiar nada, `--dry-run`:' },
            {
              kind: 'code',
              code: 'ng g mimi data-table --dry-run',
              lang: 'bash',
              label: 'Ver el plan sin cambiar nada',
            },
          ],
        },
        {
          kind: 'details',
          summary: 'mimi.json y la carpeta .mimi/',
          blocks: [
            {
              kind: 'text',
              text: '`mimi.json` es la configuración de Mimi: dónde están el CSS global y la carpeta de componentes, y qué versión de cada componente tienes.',
            },
            {
              kind: 'text',
              text: '`aliases.blocks` es la carpeta de los Blocks que son una sección (una parte de una página) y `aliases.pages`, la de los que son una página entera (`ng g mimi login-01` genera `src/app/pages/login/`). Las dos son rutas relativas a la raíz del proyecto y las puedes cambiar; si faltan, la CLI usa estas y las escribe la primera vez. Cada Block que agregas queda en `blocks`, con su versión y, si es una página, su carpeta y su nombre.',
            },
            {
              kind: 'code',
              lang: 'json',
              label: 'mimi.json',
              code: [
                '{',
                '  "style": "mimi",',
                '  "tailwind": { "css": "src/styles.css" },',
                '  "aliases": {',
                '    "components": "src/app/components/ui",',
                '    "utils": "src/app/components/ui/utils",',
                '    "blocks": "src/app/blocks",',
                '    "pages": "src/app/pages"',
                '  },',
                '  "components": {',
                '    "button": { "version": "0.10.0" }',
                '  }',
                '}',
              ].join('\n'),
            },
            {
              kind: 'text',
              text: '`.mimi/` guarda la copia original de cada archivo que escribió Mimi (`.mimi/base/`) y con qué versión (`.mimi/manifest.json`). Con esas copias Mimi sabe qué cambiaste tú.',
            },
            {
              kind: 'note',
              text: 'Guarda la carpeta .mimi/ en git: sin ella, Mimi no puede distinguir tus cambios y trataría todos tus componentes como modificados.',
            },
          ],
        },
        {
          kind: 'details',
          summary: 'Que Tailwind no escanee .mimi/',
          blocks: [
            {
              kind: 'text',
              text: 'Tailwind busca clases en todo el proyecto salvo lo que ignora git, y `.mimi/` va en git: sin excluirla, tu CSS lleva también las clases de las copias originales, aunque ya las hayas cambiado en tus componentes. `ng add` lo deja así en `src/styles.css`:',
            },
            {
              kind: 'code',
              lang: 'css',
              label: 'src/styles.css',
              code: [
                "@import 'tailwindcss';",
                '@import "./app/components/ui/theme/theme-base.css";',
                '@source not "../.mimi";',
              ].join('\n'),
            },
            {
              kind: 'text',
              text: 'Si configuraste el CSS a mano, o instalaste Mimi con la 0.3.0 o una anterior, agrega la línea `@source not "../.mimi";` después de `@import "tailwindcss"`. La ruta es relativa a tu CSS global, hasta la carpeta `.mimi/` de la raíz del workspace. `ng g mimi` te avisa, con la línea exacta, si falta. Necesita Tailwind 4.1 o superior: la 4.0 no entiende `@source not` (no la agregues; actualiza Tailwind).',
            },
          ],
        },
        {
          kind: 'details',
          summary: 'Cuándo usar la forma larga del comando',
          blocks: [
            {
              kind: 'text',
              text: '`ng g mimi` funciona porque `ng add` registró Mimi en `schematicCollections`, dentro de `angular.json`. Si Mimi no está en esa lista (por ejemplo, porque la editaste o porque otra herramienta la reemplazó), la CLI de Angular no encuentra `mimi` y hace falta la forma larga, que nombra el paquete y funciona siempre:',
            },
            {
              kind: 'code',
              code: 'ng g @mimi-ng/cli:ui button',
              lang: 'bash',
              label: 'La forma larga',
            },
            {
              kind: 'text',
              text: 'Si todavía no ejecutaste `ng add @mimi-ng/cli`, ninguna de las dos funciona: falta la configuración de Mimi (`mimi.json`), y la CLI te pide ejecutarlo primero.',
            },
          ],
        },
        {
          kind: 'details',
          summary: 'Si usas pnpm',
          blocks: [
            {
              kind: 'text',
              text: 'Desde pnpm 10, los scripts de instalación de las dependencias están bloqueados salvo los que apruebes. Los de Angular (esbuild, lmdb…) quedan pendientes, y mientras no los apruebes, `pnpm add` (y la instalación que hacen `ng add` y `ng g mimi`) puede fallar con:',
            },
            {
              kind: 'code',
              lang: 'bash',
              label: 'El error de pnpm',
              code: [
                'ERR_PNPM_IGNORED_BUILDS',
                'Ignored build scripts: @parcel/watcher, esbuild, lmdb, msgpackr-extract',
              ].join('\n'),
            },
            { kind: 'text', text: 'Apruébalos con:' },
            {
              kind: 'code',
              code: 'pnpm approve-builds',
              lang: 'bash',
              label: 'Aprobar los scripts',
            },
            { kind: 'text', text: 'O a mano, poniendo `true` en `allowBuilds`:' },
            {
              kind: 'code',
              lang: 'bash',
              label: 'pnpm-workspace.yaml',
              code: [
                '# pnpm-workspace.yaml',
                'allowBuilds:',
                "  '@parcel/watcher': true",
                '  esbuild: true',
                '  lmdb: true',
                '  msgpackr-extract: true',
              ].join('\n'),
            },
            { kind: 'subtitle', id: 'pnpm-release-age', title: 'Versiones recién publicadas' },
            {
              kind: 'text',
              text: 'Desde pnpm 11, `minimumReleaseAge` vale 1440 minutos por defecto: pnpm espera 24 horas antes de instalar una versión recién publicada. Si `minimumReleaseAgeStrict` no está configurado, pnpm instala de todos modos una versión que no cumple esa espera, para que la instalación no falle. Más detalles en la [documentación de pnpm](https://pnpm.io/settings/dependency-resolution#minimumreleaseage).',
            },
            { kind: 'subtitle', id: 'pnpm-ci', title: 'En CI' },
            {
              kind: 'text',
              text: '`ng add @mimi-ng/cli` se ejecuta en tu máquina: agrega dependencias y actualiza el lockfile, que subes al repositorio con lo demás. En CI no se ejecuta `ng add`. pnpm instala allí con `frozen-lockfile`, y si el lockfile no trae las dependencias que agregó Mimi, falla con `ERR_PNPM_OUTDATED_LOCKFILE`.',
            },
          ],
        },
        {
          kind: 'details',
          summary: 'Si los componentes salen sin estilos',
          blocks: [
            {
              kind: 'text',
              text: 'Si `ng build` termina bien pero los componentes salen sin estilos, y el CSS compilado pesa mucho menos de lo normal (en una prueba, unos 33 kB en vez de unos 100 kB), puede que tu sistema esté bloqueando el binario nativo de Tailwind. Lo vimos en Windows, con el Control de aplicaciones, que bloqueó el binario de Tailwind 4.3.5: Tailwind usa entonces un respaldo que no escanea tus archivos, y no da ningún error. No es de Mimi, pero lo notarás aquí.',
            },
            {
              kind: 'text',
              text: 'Para comprobarlo, busca una clase de tus componentes (por ejemplo `bg-background`) en el `styles-*.css` de `dist/<proyecto>/browser`: si no está, Tailwind no escaneó nada. Y para ver si es el bloqueo, carga el binario desde la raíz del proyecto (Windows x64):',
            },
            {
              kind: 'code',
              lang: 'bash',
              label: 'Cargar el binario de Tailwind',
              code: 'node -e "require(\'./node_modules/@tailwindcss/oxide-win32-x64-msvc/tailwindcss-oxide.win32-x64-msvc.node\')"',
            },
            {
              kind: 'text',
              text: 'Si falla con `ERR_DLOPEN_FAILED` (en Windows en español: «Una directiva de Control de aplicaciones bloqueó este archivo»), tienes dos caminos: permitir ese archivo en la política de tu sistema (con quien la administre), o fijar una versión de Tailwind cuyo binario sí cargue. En la prueba donde lo vimos, la 4.3.3 cargó:',
            },
            {
              kind: 'code',
              lang: 'bash',
              label: 'Fijar Tailwind 4.3.3',
              code: 'npm i -D --save-exact tailwindcss@4.3.3 @tailwindcss/postcss@4.3.3',
            },
            {
              kind: 'text',
              text: 'No desactives la política de seguridad de tu equipo para esto. Con otra versión, o en otro equipo, el resultado puede ser distinto.',
            },
          ],
        },
        {
          kind: 'details',
          summary: 'Navegadores para ver este sitio',
          blocks: [
            {
              kind: 'text',
              text: 'Este sitio (no la librería) usa `@scope` de CSS para cargar los estilos de las páginas de componentes, así que, para verlo bien, necesita Chrome 118, Safari 17.4 o Firefox 128 (o más nuevos). Los componentes que copia la CLI a tu proyecto no usan `@scope`.',
            },
          ],
        },
      ],
    },
  ],
};
