# Mimi para Angular

[![npm](https://img.shields.io/npm/v/@mimi-ng/cli)](https://www.npmjs.com/package/@mimi-ng/cli)
[![Licencia: MIT](https://img.shields.io/npm/l/@mimi-ng/cli)](https://github.com/nuki23/mimi-ng/blob/main/LICENSE)

**[English](#english)** · **[Español](#español)**

## English

Components for **Angular** and **Tailwind CSS 4** that a CLI copies into your project: from then on, the code is yours. One prefix (`mimi`), an optional typed theme, and forms with automatic errors.

**0.x preview:** since 0.9.0, breaking changes are avoided; if one is needed before 1.0, the CHANGELOG marks it with how to update.

Documentation: **https://ng.mimiworks.dev/en**

### Requirements

- Angular 22.3 or later (each Mimi version is tested with the current Angular major; see [Compatibility](https://ng.mimiworks.dev/en/docs/compatibility)).
- Tailwind CSS 4. For a new project: `ng new my-app --style=tailwind`. For an existing one, follow the [Tailwind CSS guide for Angular](https://tailwindcss.com/docs/installation/framework-guides/angular).
- Node.js `^22.22.3`, `^24.15.0` or `>=26` (the ones Angular 22 requires).

### Installation

```sh
ng add @mimi-ng/cli
```

It checks Angular and Tailwind (if something is missing, it stops without changing anything) and sets up the project:

- imports the Mimi theme in your global CSS, right after `@import "tailwindcss"`, and excludes `.mimi/` from the Tailwind scan (`@source not "../.mimi";`, with Tailwind 4.1 or later);
- adds the `@/components/ui/*` alias to `tsconfig.json`;
- registers the CLI in `angular.json`, so `ng g mimi` works;
- installs `clsx`, `tailwind-merge` and `class-variance-authority` with your package manager;
- creates `mimi.json` and the `.mimi/` folder.

With `--icons` it also installs [`@lucide/angular`](https://lucide.dev) for your icons.

If `ng add` stops because Tailwind or something else is missing, the package is already in your `devDependencies` (the Angular CLI installs it before running it): fix what the message says and run `ng add @mimi-ng/cli` again.

**Several apps in one workspace:** run `ng add @mimi-ng/cli --project=<app>` in each one. They share the components of the first one, not a copy each, and Mimi says so before writing.

**If you set up the CSS by hand, or installed with 0.3.0 or earlier,** add this after `@import "tailwindcss"` (the path goes from your global CSS to the `.mimi/` folder at the root; with `src/styles.css`, like this):

```css
@source not "../.mimi";
```

Without that line, Tailwind scans the original copies in `.mimi/` (they are in git) and your CSS keeps their classes even after you change them. `ng g mimi` warns you if it is missing. It needs Tailwind 4.1 or later: 4.0 does not understand `@source not`.

### Adding components

```sh
ng g mimi button              # one
ng g mimi button input card   # several at once
ng g mimi                     # a menu to choose (interactive terminal)
ng g @mimi-ng/cli:ui button   # long form (if Mimi is not in schematicCollections)
```

Each component is copied to `src/app/components/ui/<name>`, with whatever it needs, and missing dependencies are installed. Some use `@angular/cdk` and `@angular/aria` internally, official packages from the Angular team: `ng g mimi` installs them when needed (aria at the exact version of your cdk) and adds the CDK styles to your global CSS. Mimi needs `@angular/cdk` and `@angular/aria` 22.3.2 or later (with earlier ones, the keyboard in Tabs can enter through a tab that is not the selected one): if you already have an older version, `ng g mimi` warns you (it does not change them for you); update them with `ng update @angular/cdk @angular/aria`. More in [Foundations](https://ng.mimiworks.dev/en/docs/foundations).

Then you import it like any other:

```ts
import { Component } from '@angular/core';
import { MimiButton } from '@/components/ui/button';

@Component({
  selector: 'app-root',
  imports: [MimiButton],
  template: `<button mimiBtn>Hello, Mimi</button>`,
})
export class App {}
```

The list of components and Blocks, with their commands, is in the Spanish section: [Componentes](#componentes) and [Blocks](#blocks) (the names are the same in both languages). Each has its page at `https://ng.mimiworks.dev/en/docs/components/<name>` or `/en/docs/blocks/<name>`.

**Blocks** are screens and sections (sign in, sign up, settings, pricing…) built with Mimi components, added with the same command. **Pages** (`login-01`, `dashboard-01`…) are generated as a page of yours in `src/app/pages/<name>/` (`aliases.pages` in `mimi.json`), and the CLI gives you the line for `app.routes.ts` (it does not touch your routes); `--name` picks another name. **Sections** (`pricing-01`) are copied to `src/app/blocks/<name>` (`aliases.blocks`). If you modify a Block, `ng g mimi` does not touch it again when updating.

### Themes

Mimi comes with its own theme. There are five more: **Mono**, **Simple**, **Nube**, **Tinta** and **Pop**.

```bash
ng g mimi-theme nube
```

It copies that theme next to the other theme files and tells you the line for `app.config.ts` (`provideMimiTheme(MIMI_THEME_NUBE)`) and how to add its fonts: it does not install them or edit your files. Mono and Simple already come with the theme, so for them it only gives you the line. `ng g mimi` updates it later, like your components. See them on the [Theme page](https://ng.mimiworks.dev/en/docs/theme).

### Your changes

- Keep the `.mimi/` folder in git: it has the original copy of each file, and with it Mimi knows what you changed.
- Components you modified are never overwritten unless you ask: `--overwrite` replaces them, and your version stays in `.mimi/base/<file>.modificado` to compare.
- To update, install the new CLI version and run `ng g mimi --all`: it updates everything you have from Mimi that you did not touch. Changing only the line endings or the format does not count as touching it.
- `ng g mimi button --adapted` says that you already adapted your copy by hand to the new version: Mimi does not touch it and stops warning you. It only marks what you name (the theme is `theme`); with `--all`, everything but the Blocks.
- To remove a component, delete its folder (`src/app/components/ui/<name>`). The next `ng g mimi` removes it from `mimi.json` and `.mimi/`.
- The update is all or nothing: if what you modified would stay on its version next to new pieces that do not fit (and the project might not compile), `ng g mimi` changes nothing and shows you the plan with the ways out: `--overwrite`, adapt it by hand and say so with `--adapted`, or `--partial` to apply what it can. A theme you modified does not stop it if the theme did not change in the new version. `--dry-run` shows the changes without writing.

### If you use pnpm

Since pnpm 10, dependency install scripts are blocked until you approve them, and the install can fail with `ERR_PNPM_IGNORED_BUILDS`. Approve them with `pnpm approve-builds`. More on the [Installation page](https://ng.mimiworks.dev/en/docs/installation).

### If the components have no styles

If `ng build` succeeds but the components have no styles and the compiled CSS is much smaller than usual, your system may be blocking Tailwind’s native binary (we saw it on Windows, with App Control, with Tailwind 4.3.5). Tailwind then falls back to a mode that does not scan your files, with no error. It is not caused by Mimi. The Spanish section, [Si los componentes salen sin estilos](#si-los-componentes-salen-sin-estilos), has the commands to check it and the fixes.

### License

MIT. Includes Lucide icons (ISC); see `THIRD_PARTY_NOTICES.md`.

## Español

Componentes para **Angular** y **Tailwind CSS 4** que una CLI copia a tu proyecto: desde ese momento, el código es tuyo. Un solo prefijo (`mimi`), tema opcional y tipado, y formularios con errores automáticos.

Mimi nació como "lo mío". Su promesa es que sea tuyo.

**Vista previa 0.x:** desde la 0.9.0 se evitan los cambios incompatibles; si hace falta uno antes de la 1.0, el CHANGELOG lo marca con cómo actualizar.

Documentación: **https://ng.mimiworks.dev**

![Página de inicio de Mimi para Angular en ng.mimiworks.dev](https://raw.githubusercontent.com/nuki23/mimi-ng/main/docs/assets/mimi-ng-showcase.png)

### Requisitos

- Angular 22.3 o superior (cada versión de Mimi se prueba con la mayor actual de Angular; ver [Compatibilidad](https://ng.mimiworks.dev/docs/compatibility)).
- Tailwind CSS 4. Para un proyecto nuevo: `ng new mi-app --style=tailwind`. Si tu proyecto ya existe, sigue la [guía de Tailwind CSS para Angular](https://tailwindcss.com/docs/installation/framework-guides/angular).
- Node.js `^22.22.3`, `^24.15.0` o `>=26` (los que exige Angular 22).

### Instalación

```sh
ng add @mimi-ng/cli
```

Verifica Angular y Tailwind (si falta algo, se detiene sin modificar nada) y configura el proyecto:

- importa el tema de Mimi en tu CSS global, justo después de `@import "tailwindcss"`, y excluye `.mimi/` del escaneo de Tailwind (`@source not "../.mimi";`, con Tailwind 4.1 o superior);
- agrega el alias `@/components/ui/*` al `tsconfig.json`;
- registra la CLI en `angular.json`, para que funcione `ng g mimi`;
- instala `clsx`, `tailwind-merge` y `class-variance-authority` con tu gestor de paquetes;
- crea `mimi.json` y la carpeta `.mimi/`.

Con `--icons` instala también [`@lucide/angular`](https://lucide.dev) para tus íconos.

Si `ng add` se detiene porque falta Tailwind u otra cosa, el paquete ya queda en tus `devDependencies` (la CLI de Angular lo instala antes de ejecutarlo): arregla lo que dice el mensaje y vuelve a ejecutar `ng add @mimi-ng/cli`.

**Varias aplicaciones en un workspace:** ejecuta `ng add @mimi-ng/cli --project=<app>` en cada una. Comparten los componentes de la primera, no una copia cada una, y Mimi lo dice antes de escribir.

**Si configuraste el CSS a mano, o instalaste con la 0.3.0 o una anterior,** agrega después de `@import "tailwindcss"` (la ruta va de tu CSS global a la carpeta `.mimi/` de la raíz; con `src/styles.css`, así):

```css
@source not "../.mimi";
```

Sin esa línea, Tailwind escanea las copias originales de `.mimi/` (van en git) y tu CSS lleva sus clases aunque ya las hayas cambiado. `ng g mimi` te avisa si falta. Necesita Tailwind 4.1 o superior: la 4.0 no entiende `@source not`.

### Agregar componentes

```sh
ng g mimi button              # uno
ng g mimi button input card   # varios a la vez
ng g mimi                     # menú para elegir (terminal interactiva)
ng g @mimi-ng/cli:ui button   # forma larga (si Mimi no está en schematicCollections)
```

Cada componente se copia a `src/app/components/ui/<nombre>`, con lo que necesite, y se instalan las dependencias que falten. Algunos usan por dentro `@angular/cdk` y `@angular/aria`, paquetes oficiales del equipo de Angular: `ng g mimi` los instala cuando hacen falta (aria en la versión exacta de tu cdk) y agrega los estilos del CDK a tu CSS global. Mimi necesita `@angular/cdk` y `@angular/aria` 22.3.2 o posterior (con las anteriores, el teclado de Tabs puede entrar por una pestaña que no es la elegida): si ya los tienes en una versión anterior, `ng g mimi` te avisa (no los cambia por ti); actualízalos con `ng update @angular/cdk @angular/aria`. Más en [Fundamentos](https://ng.mimiworks.dev/docs/foundations).

Después lo importas como cualquier otro:

```ts
import { Component } from '@angular/core';
import { MimiButton } from '@/components/ui/button';

@Component({
  selector: 'app-root',
  imports: [MimiButton],
  template: `<button mimiBtn>Hola, Mimi</button>`,
})
export class App {}
```

### Componentes

- **Accordion**: `ng g mimi accordion` · [documentación](https://ng.mimiworks.dev/docs/components/accordion)
- **Avatar**: `ng g mimi avatar` · [documentación](https://ng.mimiworks.dev/docs/components/avatar)
- **Badge**: `ng g mimi badge` · [documentación](https://ng.mimiworks.dev/docs/components/badge)
- **Button**: `ng g mimi button` · [documentación](https://ng.mimiworks.dev/docs/components/button)
- **Button Group**: `ng g mimi button-group` · [documentación](https://ng.mimiworks.dev/docs/components/button-group)
- **Card**: `ng g mimi card` · [documentación](https://ng.mimiworks.dev/docs/components/card)
- **Calendar**: `ng g mimi calendar` · [documentación](https://ng.mimiworks.dev/docs/components/calendar)
- **Checkbox**: `ng g mimi checkbox` · [documentación](https://ng.mimiworks.dev/docs/components/checkbox)
- **Color Picker**: `ng g mimi color-picker` · [documentación](https://ng.mimiworks.dev/docs/components/color-picker)
- **Combobox**: `ng g mimi combobox` · [documentación](https://ng.mimiworks.dev/docs/components/combobox)
- **Command**: `ng g mimi command` · [documentación](https://ng.mimiworks.dev/docs/components/command)
- **Confirm**: `ng g mimi confirm` · [documentación](https://ng.mimiworks.dev/docs/components/confirm)
- **Context Menu**: `ng g mimi context-menu` · [documentación](https://ng.mimiworks.dev/docs/components/context-menu)
- **Data Table**: `ng g mimi data-table` · [documentación](https://ng.mimiworks.dev/docs/components/data-table)
- **Date Picker**: `ng g mimi date-picker` · [documentación](https://ng.mimiworks.dev/docs/components/date-picker)
- **Date Range**: `ng g mimi date-range` · [documentación](https://ng.mimiworks.dev/docs/components/date-range)
- **Dialog**: `ng g mimi dialog` · [documentación](https://ng.mimiworks.dev/docs/components/dialog)
- **Dropdown Menu**: `ng g mimi dropdown-menu` · [documentación](https://ng.mimiworks.dev/docs/components/dropdown-menu)
- **Empty**: `ng g mimi empty` · [documentación](https://ng.mimiworks.dev/docs/components/empty)
- **File Upload**: `ng g mimi file-upload` · [documentación](https://ng.mimiworks.dev/docs/components/file-upload)
- **FormField**: `ng g mimi form-field` · [documentación](https://ng.mimiworks.dev/docs/components/form-field)
- **Image Preview**: `ng g mimi image-preview` · [documentación](https://ng.mimiworks.dev/docs/components/image-preview)
- **Input**: `ng g mimi input` · [documentación](https://ng.mimiworks.dev/docs/components/input)
- **Input Group**: `ng g mimi input-group` · [documentación](https://ng.mimiworks.dev/docs/components/input-group)
- **Input Mask**: `ng g mimi input-mask` · [documentación](https://ng.mimiworks.dev/docs/components/input-mask)
- **Input OTP**: `ng g mimi input-otp` · [documentación](https://ng.mimiworks.dev/docs/components/input-otp)
- **Loading**: `ng g mimi loading` · [documentación](https://ng.mimiworks.dev/docs/components/loading)
- **Number Input**: `ng g mimi number-input` · [documentación](https://ng.mimiworks.dev/docs/components/number-input)
- **Pagination**: `ng g mimi pagination` · [documentación](https://ng.mimiworks.dev/docs/components/pagination)
- **Password**: `ng g mimi password` · [documentación](https://ng.mimiworks.dev/docs/components/password)
- **Popover**: `ng g mimi popover` · [documentación](https://ng.mimiworks.dev/docs/components/popover)
- **Progress**: `ng g mimi progress` · [documentación](https://ng.mimiworks.dev/docs/components/progress)
- **Radio Group**: `ng g mimi radio-group` · [documentación](https://ng.mimiworks.dev/docs/components/radio-group)
- **Rating**: `ng g mimi rating` · [documentación](https://ng.mimiworks.dev/docs/components/rating)
- **Scroll Area**: `ng g mimi scroll-area` · [documentación](https://ng.mimiworks.dev/docs/components/scroll-area)
- **Select**: `ng g mimi select` · [documentación](https://ng.mimiworks.dev/docs/components/select)
- **Separator**: `ng g mimi separator` · [documentación](https://ng.mimiworks.dev/docs/components/separator)
- **Sheet**: `ng g mimi sheet` · [documentación](https://ng.mimiworks.dev/docs/components/sheet)
- **Sidebar**: `ng g mimi sidebar` · [documentación](https://ng.mimiworks.dev/docs/components/sidebar)
- **Skeleton**: `ng g mimi skeleton` · [documentación](https://ng.mimiworks.dev/docs/components/skeleton)
- **Slider**: `ng g mimi slider` · [documentación](https://ng.mimiworks.dev/docs/components/slider)
- **Sortable List**: `ng g mimi sortable-list` · [documentación](https://ng.mimiworks.dev/docs/components/sortable-list)
- **Stepper**: `ng g mimi stepper` · [documentación](https://ng.mimiworks.dev/docs/components/stepper)
- **Switch**: `ng g mimi switch` · [documentación](https://ng.mimiworks.dev/docs/components/switch)
- **Table**: `ng g mimi table` · [documentación](https://ng.mimiworks.dev/docs/components/table)
- **Tabs**: `ng g mimi tabs` · [documentación](https://ng.mimiworks.dev/docs/components/tabs)
- **Tags Input**: `ng g mimi tags-input` · [documentación](https://ng.mimiworks.dev/docs/components/tags-input)
- **Textarea**: `ng g mimi textarea` · [documentación](https://ng.mimiworks.dev/docs/components/textarea)
- **Time Picker**: `ng g mimi time-picker` · [documentación](https://ng.mimiworks.dev/docs/components/time-picker)
- **Timeline**: `ng g mimi timeline` · [documentación](https://ng.mimiworks.dev/docs/components/timeline)
- **Toast**: `ng g mimi toast` · [documentación](https://ng.mimiworks.dev/docs/components/toast)
- **Toggle Group**: `ng g mimi toggle-group` · [documentación](https://ng.mimiworks.dev/docs/components/toggle-group)
- **Toolbar**: `ng g mimi toolbar` · [documentación](https://ng.mimiworks.dev/docs/components/toolbar)
- **Tooltip**: `ng g mimi tooltip` · [documentación](https://ng.mimiworks.dev/docs/components/tooltip)
- **Tree**: `ng g mimi tree` · [documentación](https://ng.mimiworks.dev/docs/components/tree)

### Blocks

Pantallas y secciones (inicio de sesión, registro, ajustes, precios…) hechas con los componentes de Mimi. Se agregan con el mismo comando, por ejemplo `ng g mimi` seguido del nombre del Block, y los componentes que usan van a la carpeta de siempre.

- **Las páginas** (`dashboard-01`, `kanban-01`, `login-01`, `login-02`, `otp-01`, `settings-01`, `signup-01`, `table-01`) se generan como una página tuya: `ng g mimi login-01` crea `src/app/pages/login/` (`aliases.pages` en `mimi.json`) con `login.ts`, `login.html` y `login.routes.ts`, y la clase `LoginPage`. Al terminar te da la línea para `app.routes.ts` (la CLI no toca tus rutas). Otro nombre: `--name admin-login`. Si la carpeta ya existe, no la toca y te pide otro nombre.
- **Las secciones** (`pricing-01`) se copian a `src/app/blocks/<nombre>` (`aliases.blocks`): ponlas dentro de una de tus páginas.

El Block es tuyo; si lo modificas, `ng g mimi` no lo vuelve a tocar al actualizar (te avisa y `--overwrite` lo reemplaza entero). Mimi lo sigue por su nombre (`login-01`) aunque le pongas otro. Si instalaste una pantalla con la 0.4.0, sigue en `src/app/blocks/` y se actualiza ahí.

- **dashboard-01** (página: inicio de una aplicación con menú lateral —un Sheet en el teléfono—, métricas, ingresos, clientes recientes y actividad): `ng g mimi dashboard-01` · [documentación](https://ng.mimiworks.dev/docs/blocks/dashboard-01)
- **kanban-01** (página: tablero con tres columnas y tarjetas que se mueven con el puntero, el dedo y el teclado): `ng g mimi kanban-01` · [documentación](https://ng.mimiworks.dev/docs/blocks/kanban-01)
- **login-01** (página: inicio de sesión centrado, con Google y GitHub): `ng g mimi login-01` · [documentación](https://ng.mimiworks.dev/docs/blocks/login-01)
- **login-02** (página: inicio de sesión en dos columnas, con imagen y testimonio): `ng g mimi login-02` · [documentación](https://ng.mimiworks.dev/docs/blocks/login-02)
- **otp-01** (página: verificación con un código de 6 dígitos, reenvío y cuenta regresiva): `ng g mimi otp-01` · [documentación](https://ng.mimiworks.dev/docs/blocks/otp-01)
- **pricing-01** (sección: tres planes con mensual/anual y el plan destacado): `ng g mimi pricing-01` · [documentación](https://ng.mimiworks.dev/docs/blocks/pricing-01)
- **settings-01** (página: ajustes de cuenta con secciones, interruptores, sesiones y facturación): `ng g mimi settings-01` · [documentación](https://ng.mimiworks.dev/docs/blocks/settings-01)
- **table-01** (página: clientes con la Data Table en escritorio y una lista de tarjetas en móvil): `ng g mimi table-01` · [documentación](https://ng.mimiworks.dev/docs/blocks/table-01)
- **signup-01** (página: registro con validación, medidor de contraseña y confirmación): `ng g mimi signup-01` · [documentación](https://ng.mimiworks.dev/docs/blocks/signup-01)

### Temas

Mimi viene con su tema. Hay cinco más: **Mono**, **Simple**, **Nube**, **Tinta** y **Pop**.

```bash
ng g mimi-theme nube
```

Copia ese tema junto a los demás archivos de tema y te dice la línea para `app.config.ts` (`provideMimiTheme(MIMI_THEME_NUBE)`) y cómo agregar sus letras: no las instala ni edita tus archivos. Mono y Simple ya vienen con el tema, así que con ellos solo te da la línea. `ng g mimi` lo actualiza después, como a tus componentes. Míralos en la [página del tema](https://ng.mimiworks.dev/docs/theme).

### Tus cambios

- Guarda la carpeta `.mimi/` en git: tiene la copia original de cada archivo, y con ella Mimi sabe qué cambiaste tú.
- Los componentes que modificaste nunca se sobrescriben sin que lo pidas: `--overwrite` los reemplaza, y tu versión queda en `.mimi/base/<archivo>.modificado` para comparar.
- Para actualizar, instala la versión nueva de la CLI y ejecuta `ng g mimi --all`: actualiza todo lo que tienes de Mimi y no tocaste. Cambiar solo los finales de línea o el formato no cuenta como tocarlo.
- `ng g mimi button --adapted` dice que ya adaptaste a mano tu copia a la versión nueva: Mimi no la toca y deja de avisarte. Solo marca lo que nombras (el tema es `theme`); con `--all`, todo menos los Blocks.
- Para quitar un componente, borra su carpeta (`src/app/components/ui/<nombre>`). El siguiente `ng g mimi` lo quita de `mimi.json` y de `.mimi/`.
- La actualización es de todo o nada: si lo que modificaste se quedaría en su versión junto a piezas nuevas que no encajan (y el proyecto podría no compilar), `ng g mimi` no cambia nada y te muestra el plan con las salidas: `--overwrite`, adaptarlo a mano y decirlo con `--adapted`, o `--partial` para aplicar lo posible. Un tema que modificaste no la detiene si el tema no cambió en la versión nueva. `--dry-run` muestra los cambios sin escribir.

### Si usas pnpm

Desde pnpm 10, los scripts de instalación de las dependencias están bloqueados hasta que los apruebes, y la instalación puede fallar con `ERR_PNPM_IGNORED_BUILDS`. Apruébalos con `pnpm approve-builds`. Más detalles en la [página de Instalación](https://ng.mimiworks.dev/docs/installation).

### Si los componentes salen sin estilos

Si `ng build` termina bien pero los componentes salen sin estilos, y el CSS compilado pesa mucho menos de lo normal (en una prueba, unos 33 kB en vez de unos 100 kB), puede que tu sistema bloquee el binario nativo de Tailwind. Lo vimos en Windows, con el Control de aplicaciones, que bloqueó el binario de Tailwind 4.3.5: Tailwind usa entonces un respaldo que no escanea tus archivos, y no da ningún error. No es de Mimi.

Para comprobarlo, busca una clase de tus componentes (por ejemplo `bg-background`) en el `styles-*.css` de `dist/<proyecto>/browser`: si no está, Tailwind no escaneó nada. Para ver si es el bloqueo, carga el binario desde la raíz del proyecto (Windows x64):

```sh
node -e "require('./node_modules/@tailwindcss/oxide-win32-x64-msvc/tailwindcss-oxide.win32-x64-msvc.node')"
```

Si falla con `ERR_DLOPEN_FAILED`, permite ese archivo en la política de tu sistema (con quien la administre) o fija una versión de Tailwind cuyo binario cargue; en la prueba donde lo vimos, la 4.3.3: `npm i -D --save-exact tailwindcss@4.3.3 @tailwindcss/postcss@4.3.3`. No desactives la política de seguridad para esto. Con otra versión, o en otro equipo, el resultado puede ser distinto.

### Licencia

MIT. Incluye íconos de Lucide (ISC); ver `THIRD_PARTY_NOTICES.md`.

Mimi para Angular es un proyecto de [Mimi Works](https://mimiworks.dev).
