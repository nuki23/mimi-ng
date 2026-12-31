import type { GuidePage } from '../../../guide-page/guide-page.types';

const PRESET = `// app.config.ts
import type { ApplicationConfig } from '@angular/core';
import { provideMimiTheme } from '@/components/ui/theme';
import type { MimiThemePreset } from '@/components/ui/theme';

const myTheme: MimiThemePreset = {
  radius: '0.5rem',
  colors: { primary: '#1d4ed8', primaryForeground: '#ffffff' },
  darkColors: { primary: '#93c5fd', primaryForeground: '#0b1220' },
  controls: { height: '2.75rem' },
  components: { button: { radius: '999px' } },
};

export const appConfig: ApplicationConfig = {
  providers: [provideMimiTheme(myTheme)],
};`;

const CSS = `/* styles.css, después del @import del tema */
:root {
  --mimi-primary: oklch(0.49 0.2 264);
  --mimi-primary-foreground: oklch(0.985 0 0);
  --mimi-control-height: 2.75rem; /* Button, Input, Select… */
  --mimi-button-height: 3rem; /* solo Button (gana a la de arriba) */
}
.dark {
  --mimi-primary: oklch(0.78 0.11 264);
  --mimi-primary-foreground: oklch(0.2 0.03 264);
}`;

const WIDTHS = `/* styles.css: bordes, foco y campos de toda la app */
:root {
  --mimi-border-width: 1.5px; /* bordes de 1px (los de 2px, el doble) */
  --mimi-focus-ring-width: 4px; /* anillo de foco y de clic; el contorno, 1px menos */
  --mimi-shadow-field: 0 1px 2px oklch(0 0 0 / 0.06); /* Input, Select, Date Picker… */
}`;

const DARK = `// El modo oscuro es la clase dark en <html> (o en el contenedor que quieras).
export function setDark(isDark: boolean) {
  document.documentElement.classList.toggle('dark', isDark);
}`;

const SIZES = `<button mimiBtn size="sm">Pequeño</button>

<!-- Todo un formulario en un tamaño: el size propio gana -->
<form mimiSize="lg">
  <input mimiInput aria-label="Nombre" />
  <mimi-select aria-label="País" [options]="countries" />
  <button mimiBtn size="md">Enviar</button>
</form>`;

const CLASS = `<!-- Tu clase se mezcla con cn(): la tuya gana -->
<button mimiBtn class="rounded-full px-6">Suscribirme</button>
<input mimiInput class="font-mono" aria-label="Código postal" />`;

const STATE = `/* El estado está en data-*: estilos por estado sin tocar el componente */
mimi-switch.is-healthy[data-state='checked'] {
  --mimi-switch-track-on: var(--mimi-success);
}`;

/** Personalización (1.0-9): el preset, los tokens, los tamaños, el modo oscuro y `class`. */
export const CUSTOMIZATION_ES: GuidePage = {
  group: 'Guías',
  name: 'Personalización',
  lead: 'Cómo cambiar el aspecto de Mimi sin pelear con los componentes: el preset del tema, las variables CSS, los tamaños, el modo oscuro y `class`.',
  sections: [
    {
      id: 'levels',
      title: 'De lo general a lo puntual',
      blocks: [
        {
          kind: 'list',
          ordered: true,
          items: [
            'El tema: colores, radios, sombras, grosores y alturas de toda la app, con un preset o con variables CSS.',
            'Un componente: sus variables propias (`--mimi-button-radius`, `--mimi-table-row-height`…), en el preset o en el CSS.',
            'Un uso: `class` en ese elemento, o `size`.',
            'Tu copia: los componentes son archivos de tu proyecto, y puedes editarlos.',
          ],
        },
        {
          kind: 'text',
          text: 'Empieza siempre por el nivel más general que resuelva lo que buscas: así el cambio llega a todos los componentes y sigue al actualizar.',
        },
      ],
    },
    {
      id: 'preset',
      title: 'El preset del tema',
      blocks: [
        {
          kind: 'text',
          text: 'Un objeto tipado con lo que cambias; lo demás queda como está. `provideMimiTheme` lo convierte en variables CSS al arrancar. En [Tema](/docs/theme) puedes armarlo con controles y copiar el código.',
        },
        { kind: 'code', code: PRESET, lang: 'angular-ts', label: 'app.config.ts' },
      ],
    },
    {
      id: 'tokens',
      title: 'Variables CSS',
      blocks: [
        {
          kind: 'text',
          text: 'Todas empiezan por `--mimi-`. Las de un componente llevan su nombre completo (`--mimi-button-*`, `--mimi-date-picker-*`) y caen en cascada: un componente usa la suya y, si no la defines, la general.',
        },
        { kind: 'code', code: CSS, lang: 'css', label: 'styles.css' },
        {
          kind: 'text',
          text: 'Cada página de componente lista sus variables en «API → Variables CSS», con su valor por defecto y de cuál hereda.',
        },
      ],
    },
    {
      id: 'widths',
      title: 'Bordes, foco y sombra de los campos',
      blocks: [
        {
          kind: 'text',
          text: 'Tres variables cambian el grosor de todos los bordes, el ancho del foco y la sombra de los campos. Por defecto valen `1px`, `3px` y ninguna sombra, y nada cambia de aspecto. Las de un componente (`--mimi-input-border-width`, `--mimi-button-focus-ring-width`…) heredan de ellas.',
        },
        { kind: 'code', code: WIDTHS, lang: 'css', label: 'styles.css' },
        {
          kind: 'note',
          text: 'Para quitar la sombra de los campos, escribe `0 0 transparent`, no `none`: comparte el `box-shadow` con el anillo de foco, y con `none` el anillo deja de verse.',
        },
      ],
    },
    {
      id: 'primary',
      title: 'Un primario propio',
      blocks: [
        {
          kind: 'text',
          text: 'Cambia `primary` y `primaryForeground` juntos, en claro y en oscuro. Los botones sólidos, las casillas marcadas y el día elegido pintan el texto `primaryForeground` sobre `primary`.',
        },
        {
          kind: 'note',
          text: 'Contraste: el texto sobre `primary` necesita al menos 4,5:1 (WCAG 2.2 AA) y `primary` sobre el fondo de la página, 3:1 para los bordes y el foco. Mimi comprueba su paleta en cada prueba, pero no puede comprobar la tuya: mídela con un comprobador de contraste en los dos modos. Un primario claro suele pedir un texto oscuro.',
        },
      ],
    },
    {
      id: 'dark',
      title: 'Modo oscuro',
      blocks: [
        {
          kind: 'text',
          text: 'Es la clase `dark` en un ancestro (normalmente `<html>`). Los componentes no cambian: cambian los tokens. En el preset, `darkColors` y `darkShadows`; en el CSS, el bloque `.dark`.',
        },
        { kind: 'code', code: DARK, lang: 'typescript' },
      ],
    },
    {
      id: 'sizes',
      title: 'Tamaños',
      blocks: [
        {
          kind: 'text',
          text: 'Una sola escala, `sm | md | lg`, para todos los componentes. `size` en uno, o `mimiSize` en un contenedor para todos los de dentro. `mimiSize` es una directiva: importa `MimiSizeScope` de `@/components/ui/utils/size`; sin ella no hay ningún error, y no pasa nada. Las medidas de cada componente están en [Tamaños](/docs/sizes).',
        },
        { kind: 'code', code: SIZES, lang: 'angular-html' },
      ],
    },
    {
      id: 'class',
      title: 'Con class',
      blocks: [
        {
          kind: 'text',
          text: 'Todos los componentes aceptan `class` y la mezclan con la suya: si las dos tocan lo mismo (el radio, el relleno), gana la tuya. El estado está en atributos `data-*` (`data-state`, `data-size`, `data-disabled`), útiles con las variantes de Tailwind.',
        },
        { kind: 'code', code: CLASS, lang: 'angular-html' },
        {
          kind: 'text',
          text: 'En Combobox, Tabs y los selectores de fecha, hora y color, `class` llega a una pieza de dentro (el campo, el botón, la fila de pestañas), no al elemento entero. Para colocarlos (`flex-1`, `w-full`, `col-span-2`) u ocultarlos (`hidden`), envuélvelos en un `<div>` con esas clases.',
        },
        { kind: 'code', code: STATE, lang: 'css' },
      ],
    },
    {
      id: 'copy',
      title: 'Editar tu copia',
      blocks: [
        {
          kind: 'text',
          text: 'Si nada de lo anterior alcanza, edita el archivo del componente: es tuyo. Al actualizar, `ng g mimi` no toca un componente que modificaste (ni los que dependen de él) y te avisa; la versión original queda en `.mimi/base/` para comparar.',
        },
      ],
    },
  ],
};
