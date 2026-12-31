import type { GuidePage } from '../../../guide-page/guide-page.types';
import { INTRODUCTION_COMPONENTS } from './introduction-components';

/**
 * Introducción, con la plantilla nueva de guía (1.0-20; diseño, `Introduccion.dc.html`). Los
 * textos, en español (D12: el inglés irá en `introduction.en.ts`).
 */
export const INTRODUCTION_ES: GuidePage = {
  name: 'Introducción',
  group: 'Empezar',
  lead: 'Componentes para Angular 22 y Tailwind CSS 4 que no se instalan como dependencia: la CLI copia el código a tu proyecto y, desde ahí, es tuyo.',
  sections: [
    {
      id: 'what-is-mimi',
      title: '¿Qué es Mimi?',
      blocks: [
        {
          kind: 'text',
          text: 'Cada componente es un archivo standalone de Angular con clases de Tailwind y variables CSS `--mimi-*`. Puedes leerlo, cambiarlo o borrarlo sin pedir permiso a nadie.',
        },
        {
          kind: 'text',
          text: 'Se distribuyen como código fuente, igual que shadcn/ui, con un solo prefijo (`mimi`) y un tema opcional tipado, al estilo de los presets de PrimeNG. El objetivo principal: que sean muy fáciles de usar.',
        },
      ],
    },
    {
      id: 'why',
      title: 'Por qué Mimi',
      blocks: [
        {
          kind: 'cards',
          cards: [
            {
              title: 'Actualizaciones que respetan tus cambios',
              text: 'Los componentes que modificaste nunca se sobrescriben; los que no tocaste se actualizan solos. Si algo no encaja, no cambia nada: `--dry-run` muestra el plan.',
            },
            {
              title: 'Un solo modelo mental',
              text: 'Un prefijo y todo el código en tu proyecto. Lo que ves en la documentación es lo que entrega la CLI.',
            },
            {
              title: 'Familiar si vienes de PrimeNG o NG-ZORRO',
              text: 'Select con buscador, diálogos y confirmaciones desde el código, avisos y presets tipados.',
            },
            {
              title: 'Formularios listos',
              text: 'Los campos se ponen en rojo y muestran el error solos, a partir de los validadores del formulario.',
            },
          ],
        },
      ],
    },
    {
      id: 'how-it-works',
      title: 'Cómo funciona',
      blocks: [
        {
          kind: 'steps',
          steps: [
            {
              title: 'La CLI copia',
              text: '`ng g mimi` escribe el componente en `src/app/components/ui`. No hay paquete que actualizar a ciegas.',
            },
            {
              title: 'Un prefijo',
              text: 'Directivas y componentes empiezan por `mimi`. Nada de `p-`, `nz-` ni capas intermedias.',
            },
            {
              title: 'Tema opcional',
              text: 'Las variables `--mimi-*` funcionan solas. Si quieres más control, un preset tipado las define.',
            },
          ],
        },
      ],
    },
    {
      id: 'components',
      title: 'Componentes',
      blocks: [
        {
          kind: 'links',
          label: 'Componentes disponibles',
          links: INTRODUCTION_COMPONENTS.map((c) => ({
            label: c.name,
            ...(c.page ? { path: `/docs/components/${c.id}` } : {}),
          })),
        },
      ],
    },
    {
      id: 'guides',
      title: 'Guías',
      blocks: [
        {
          kind: 'cards',
          cards: [
            {
              title: 'Personalización',
              text: 'El preset, las variables CSS, los tamaños, el modo oscuro y `class`.',
              path: '/docs/customization',
            },
            {
              title: 'Formularios',
              text: 'Formularios completos con Signal Forms y con Reactive Forms.',
              path: '/docs/forms',
            },
            {
              title: 'Iconos',
              text: 'Tus íconos dentro de los componentes.',
              path: '/docs/icons',
            },
            {
              title: 'Pruebas',
              text: 'Cómo probar una pantalla con Select, Confirm y Dialog.',
              path: '/docs/testing',
            },
            {
              title: 'Actualizar',
              text: 'Poner al día lo que ya copiaste, sin perder tus cambios.',
              path: '/docs/updating',
            },
            {
              title: 'Accesibilidad',
              text: 'Qué cumple Mimi, cómo se comprueba y sus límites.',
              path: '/docs/accessibility',
            },
            {
              title: 'Compatibilidad',
              text: 'Versiones de Angular, Tailwind y Node, navegadores y lectores de pantalla.',
              path: '/docs/compatibility',
            },
            {
              title: 'Migrar desde PrimeNG / NG-ZORRO',
              text: 'Equivalencias de componentes y de API.',
              path: '/docs/migration',
            },
          ],
        },
      ],
    },
    {
      id: 'why-mimi',
      title: 'Por qué «Mimi»',
      blocks: [
        {
          kind: 'text',
          text: 'Mimi viene de «mi, mi»: mis componentes, mis herramientas, mis desarrollos. Empezó como lo que yo usaba en mis propios proyectos.',
        },
        {
          kind: 'text',
          text: 'Pero la idea que más me importa es la contraria: que lo que construyas con Mimi sea tuyo. Por eso Mimi no se instala como una caja cerrada: la CLI copia cada componente a tu proyecto y, desde ese momento, el código es tuyo. Puedes cambiarlo como quieras, y Mimi respeta tus cambios cuando hay versiones nuevas.',
        },
        { kind: 'note', text: 'Mimi nació como «lo mío». Su promesa es que sea tuyo.' },
      ],
    },
  ],
};
