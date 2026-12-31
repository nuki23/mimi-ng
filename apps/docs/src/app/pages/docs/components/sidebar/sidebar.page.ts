import type { DocPage } from '../../../../doc-page/doc-page.types';
import { SidebarCollapsedExample } from './examples/sidebar-collapsed.example';
import { SidebarDemoExample } from './examples/sidebar-demo.example';
import { SidebarPhoneExample } from './examples/sidebar-phone.example';
import { SidebarUserExample } from './examples/sidebar-user.example';
// El código de cada ejemplo se importa también como texto: la pestaña Código muestra el
// archivo real. TypeScript todavía no tipa los import attributes (spec, sección 10).
// @ts-expect-error
import menuSource from './examples/app-menu' with { loader: 'text' };
// @ts-expect-error
import collapsedSource from './examples/sidebar-collapsed.example' with { loader: 'text' };
// @ts-expect-error
import demoSource from './examples/sidebar-demo.example' with { loader: 'text' };
// @ts-expect-error
import phoneSource from './examples/sidebar-phone.example' with { loader: 'text' };
// @ts-expect-error
import userSource from './examples/sidebar-user.example' with { loader: 'text' };

/** Cada ejemplo, con el menú que comparten como segundo archivo. */
const withMenu = (name: string, code: unknown) => [
  { name, code: code as string },
  { name: 'app-menu.ts', code: menuSource as string },
];

/** La página de Sidebar (G5.1), con la plantilla de página. */
export const SIDEBAR_PAGE: DocPage = {
  name: 'Sidebar',
  lead: 'El menú lateral de una aplicación: grupos con título, insignias y el ítem actual; se pliega a íconos y en el teléfono es una hoja.',
  purpose: 'Lleva a las secciones principales de una aplicación desde un menú siempre a mano',
  whenToUse: [
    'Un panel o una herramienta con varias secciones',
    'Navegación que se pliega a íconos y, en el teléfono, se abre como hoja',
  ],
  whenNotToUse: [
    { when: 'Pocas secciones dentro de una misma página', use: ['tabs'] },
    { when: 'Un panel que se abre para editar o filtrar', use: ['sheet'] },
    { when: 'Carpetas y archivos con niveles', use: ['tree'] },
    { when: 'La pantalla de inicio completa, con menú y métricas', use: ['dashboard-01'] },
  ],
  keywords: ['menú lateral', 'navegación', 'barra lateral', 'panel de administración', 'layout'],
  demo: {
    id: 'demo',
    title: '',
    sentence:
      'Pulsa el botón de la cabecera para plegarla: quedan los íconos, y cada nombre sale en un tooltip.',
    component: SidebarDemoExample,
    source: demoSource as string,
  },
  install: 'sidebar',
  usage: {
    code: [
      "import { RouterLink } from '@angular/router';",
      "import { LucidePackage } from '@lucide/angular';",
      "import { MimiSidebarImports } from '@/components/ui/sidebar';",
      '',
      '@Component({',
      "  selector: 'app-shell',",
      '  imports: [MimiSidebarImports, LucidePackage, RouterLink],',
      '  template: `',
      '    <button [mimiSidebarTrigger]="barra"></button>',
      '    <mimi-sidebar #barra="mimiSidebar" aria-label="Menú de la app" [(collapsed)]="plegada">',
      '      <div mimiSidebarHeader>Acme <button mimiSidebarCollapse></button></div>',
      '      <div mimiSidebarContent>',
      '        <div mimiSidebarGroup>',
      '          <span mimiSidebarGroupLabel>General</span>',
      '          <a mimiSidebarItem routerLink="/pedidos" [current]="true">',
      '            <svg lucidePackage></svg><span mimiSidebarLabel>Pedidos</span>',
      '          </a>',
      '        </div>',
      '      </div>',
      '    </mimi-sidebar>',
      '  `,',
      '})',
      'export class ShellComponent {',
      '  plegada = signal(false);',
      '}',
    ].join('\n'),
    note: 'Los ítems son tus enlaces o botones; `[mimiSidebarTrigger]`, con la barra, la abre como hoja en el teléfono.',
  },
  examples: {
    states: [
      {
        id: 'collapsed',
        title: 'Plegada',
        sentence:
          'Con `[(collapsed)]` en `true` empieza plegada; los títulos y las insignias quedan solo para los lectores de pantalla.',
        component: SidebarCollapsedExample,
        source: collapsedSource as string,
        files: withMenu('sidebar-collapsed.example.ts', collapsedSource),
      },
    ],
    advanced: [
      {
        id: 'user',
        title: 'Usuario al pie',
        sentence:
          'En `mimiSidebarFooter`, un ítem que es también el disparador de un Dropdown Menu, abierto hacia arriba.',
        component: SidebarUserExample,
        source: userSource as string,
        files: withMenu('sidebar-user.example.ts', userSource),
      },
    ],
    alternatives: [
      {
        id: 'phone',
        title: 'Como hoja',
        sentence:
          'Debajo de `breakpoint` (768 px) es una hoja desde la izquierda; aquí, con uno muy alto para verla siempre así.',
        component: SidebarPhoneExample,
        source: phoneSource as string,
        files: withMenu('sidebar-phone.example.ts', phoneSource),
      },
    ],
  },
  accessibility: {
    points: [
      'La barra es una navegación (`role="navigation"`) con tu `aria-label`; cada grupo, un `role="group"` nombrado por su título.',
      'Los ítems son tus enlaces o botones, en el orden de Tab de siempre; el actual lleva `aria-current="page"`.',
      'El botón de plegar se llama siempre «Menú lateral»; si está abierto o plegado lo dice `aria-expanded`.',
      'Plegada, los textos siguen en la página para los lectores de pantalla y el nombre sale en un tooltip con el foco.',
      'En el teléfono es un diálogo modal (Sheet): el foco queda dentro, Escape la cierra y el foco vuelve al disparador.',
      'Plegar anima el ancho; con `prefers-reduced-motion`, sin animación.',
    ],
  },
  api: {
    inputs: [
      {
        name: 'collapsed',
        type: 'boolean (model)',
        default: 'false',
        description: 'Plegada a íconos, en pantalla ancha. Admite `[(collapsed)]`.',
      },
      {
        name: 'open',
        type: 'boolean (model)',
        default: 'false',
        description: 'Abierta como hoja, en el teléfono. Admite `[(open)]`.',
      },
      {
        name: 'breakpoint',
        type: 'number',
        default: '768',
        description: 'Ancho en px debajo del cual es una hoja. `0`: nunca.',
      },
      {
        name: 'aria-label',
        type: 'string',
        default: '—',
        description: 'El nombre de la navegación. Obligatorio.',
      },
      {
        name: 'current',
        type: 'boolean',
        default: 'false',
        description: 'En `mimiSidebarItem`: el de la página actual (`aria-current="page"`).',
      },
      {
        name: 'tooltip',
        type: 'string',
        default: 'su `mimiSidebarLabel`',
        description: 'En `mimiSidebarItem`: el texto del tooltip al plegar.',
      },
      {
        name: 'mimiSidebarTrigger',
        type: 'MimiSidebar',
        default: '—',
        description:
          'La barra que abre el botón: `[mimiSidebarTrigger]="barra"`, con `#barra="mimiSidebar"`. Obligatoria.',
      },
      {
        name: 'class',
        type: 'string',
        default: "''",
        description: 'En todas las piezas. Se mezcla con `cn()`: tus clases ganan.',
      },
    ],
    parts: [
      {
        name: 'MimiSidebar',
        selector: 'mimi-sidebar',
        description: 'La barra. `toggle()` y `close()`, con `#x="mimiSidebar"`.',
      },
      {
        name: 'MimiSidebarCollapse',
        selector: 'button[mimiSidebarCollapse]',
        description: 'Pliega y despliega; en el teléfono no se ve.',
      },
      {
        name: 'MimiSidebarTrigger',
        selector: 'button[mimiSidebarTrigger]',
        description: 'Abre la hoja en el teléfono; en pantalla ancha no se ve.',
      },
      {
        name: 'MimiSidebarHeader',
        selector: '[mimiSidebarHeader]',
        description: 'Arriba: el logo, el nombre y el botón de plegar.',
      },
      {
        name: 'MimiSidebarContent',
        selector: '[mimiSidebarContent]',
        description: 'El centro, con scroll: los grupos.',
      },
      {
        name: 'MimiSidebarFooter',
        selector: '[mimiSidebarFooter]',
        description: 'Abajo, con una línea arriba: el usuario.',
      },
      {
        name: 'MimiSidebarGroup',
        selector: '[mimiSidebarGroup]',
        description: 'Un grupo (`role="group"`), nombrado por su título.',
      },
      {
        name: 'MimiSidebarGroupLabel',
        selector: '[mimiSidebarGroupLabel]',
        description: 'El título de un grupo. Plegada, no se ve.',
      },
      {
        name: 'MimiSidebarItem',
        selector: 'a[mimiSidebarItem], button[mimiSidebarItem]',
        description: 'Un ítem: tu ícono, su texto y su insignia.',
      },
      {
        name: 'MimiSidebarLabel',
        selector: '[mimiSidebarLabel]',
        description: 'El texto de un ítem. Plegada, no se ve.',
      },
      {
        name: 'MimiSidebarBadge',
        selector: '[mimiSidebarBadge]',
        description: 'Un conteo a la derecha. Plegada, no se ve.',
      },
    ],
    dataAttributes: ['data-state', 'data-collapsed', 'data-mobile', 'data-slot'],
  },
  texts: [
    {
      constant: 'MIMI_SIDEBAR_TEXT_ES',
      provider: 'provideMimiSidebarText',
      path: 'sidebar/sidebar-texts',
      note: 'los nombres del botón de plegar y del que abre la hoja',
    },
  ],
  tokens: 'sidebar',
  related: [
    {
      name: 'Sheet',
      path: '/docs/components/sheet',
      text: 'En el teléfono, la barra es una hoja.',
    },
    {
      name: 'Dropdown Menu',
      path: '/docs/components/dropdown-menu',
      text: 'El menú del usuario, al pie.',
    },
  ],
};
