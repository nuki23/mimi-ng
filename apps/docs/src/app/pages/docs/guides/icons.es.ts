import type { GuidePage } from '../../../guide-page/guide-page.types';

const LUCIDE = `// npm i @lucide/angular
import { Component } from '@angular/core';
import { LucideMail, LucideSettings } from '@lucide/angular';
import { MimiButton } from '@/components/ui/button';

@Component({
  selector: 'app-mail',
  imports: [MimiButton, LucideMail, LucideSettings],
  template: \`
    <button mimiBtn>
      <svg lucideMail aria-hidden="true"></svg>
      Enviar correo
    </button>
    <!-- Solo el ícono: el nombre va en aria-label -->
    <button mimiBtn variant="outline" size="icon" aria-label="Ajustes">
      <svg lucideSettings aria-hidden="true"></svg>
    </button>
  \`,
})
export class MailComponent {}`;

const SIZE = `<!-- Button dimensiona el svg que pongas: 16 px -->
<button mimiBtn><svg lucidePlus aria-hidden="true"></svg> Nuevo</button>

<!-- Otro tamaño: class en el componente (la tuya gana) -->
<button mimiBtn class="[&_svg]:size-5"><svg lucidePlus aria-hidden="true"></svg> Nuevo</button>`;

const OTHER = `<!-- Cualquier svg vale: de un paquete, de un sprite o escrito a mano -->
<button mimiBtn variant="ghost" size="icon" aria-label="Buscar">
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
    <circle cx="11" cy="11" r="8" />
    <path d="m21 21-4.3-4.3" />
  </svg>
</button>

<!-- Una fuente de íconos: un elemento con aria-hidden; el tamaño, con text-* -->
<button mimiBtn><span class="material-symbols-outlined text-base" aria-hidden="true">add</span> Nuevo</button>`;

/** Iconos (1.0-10): los tuyos por contenido, los tamaños, los internos y otros paquetes. */
export const ICONS_ES: GuidePage = {
  group: 'Guías',
  name: 'Iconos',
  lead: 'Mimi no trae una librería de íconos: pones los tuyos dentro de cada componente, y él los coloca, los dimensiona y les da el color del texto.',
  sections: [
    {
      id: 'yours',
      title: 'Tus íconos, dentro del componente',
      blocks: [
        {
          kind: 'text',
          text: 'Un `<svg>` dentro de Button, Badge, Menu Item, Toggle Group, Tabs y los demás que aceptan contenido va donde debe y toma `currentColor`. En esta documentación usamos Lucide con `@lucide/angular`.',
        },
        { kind: 'code', code: LUCIDE, lang: 'angular-ts' },
        {
          kind: 'list',
          items: [
            'Un ícono que acompaña a un texto es decorativo: `aria-hidden="true"`.',
            'Un botón con solo un ícono necesita su nombre en `aria-label` (y, si quieres que se vea, un [Tooltip](/docs/components/tooltip)).',
          ],
        },
      ],
    },
    {
      id: 'sizes',
      title: 'Tamaños',
      blocks: [
        {
          kind: 'text',
          text: 'Cada componente le da al `svg` el tamaño de su diseño: 16 px en Button y en los menús, 15 px en Tabs `pill`, 12 px en Badge. Para otro, `class` con `[&_svg]:size-5` en el componente: tu clase gana a la suya.',
        },
        { kind: 'code', code: SIZE, lang: 'angular-html' },
      ],
    },
    {
      id: 'internal',
      title: 'Los íconos de los componentes',
      blocks: [
        {
          kind: 'text',
          text: 'Las flechas, la X de cerrar, el calendario o la marca de una casilla vienen escritos en línea dentro de cada componente, con los trazos de Lucide: no dependen de ningún paquete y no cargan nada. Como el componente es tuyo, puedes cambiar el `svg` en su archivo.',
        },
      ],
    },
    {
      id: 'other-packages',
      title: 'Otros paquetes de íconos',
      blocks: [
        {
          kind: 'text',
          text: 'Cualquier paquete que pinte un `<svg>` (o un elemento con el ícono) sirve igual: Heroicons, Tabler, Phosphor, Material Symbols o tu propio sprite. Para que el componente lo dimensione, el ícono tiene que ser un `svg`; con una fuente de íconos, el tamaño va en `text-*`.',
        },
        { kind: 'code', code: OTHER, lang: 'angular-html' },
      ],
    },
  ],
};
