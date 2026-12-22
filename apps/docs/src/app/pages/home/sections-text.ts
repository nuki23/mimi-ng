import { inject } from '@angular/core';
import { SITE_LOCALE } from '../../i18n/locale';
import { SITE } from '../../site';
import type { CodeLines } from './home-code';
import { HOME_COUNTS } from './home-text';

/** Un título con su explicación y, si lo lleva, su código o comando. */
export interface HomeCard {
  readonly code?: string;
  readonly title: string;
  readonly text: string;
}

/** Los caminos para aprender: las páginas «Prueba» y «Aprende» son de las tandas siguientes. */
interface LearnCard extends HomeCard {
  readonly tags: readonly string[];
  readonly cta: string;
}

/** Un enlace del pie. Sin `path` ni `url`, la página todavía no existe: va con «Pronto». */
export interface FooterLink {
  readonly title: string;
  readonly path?: string;
  readonly url?: string;
}

/** El registro de cambios, en GitHub: la página «Versiones» del sitio todavía no existe. */
export const CHANGELOG_URL = `${SITE.githubUrl}/blob/main/CHANGELOG.md`;

export const ADD_COMMAND = 'ng add @mimi-ng/cli';

/** El ejemplo de «Así de simple», que compila tal cual (`home-page.spec.ts` mira sus imports). */
const component = (label: string, save: string, name: string): CodeLines => [
  [['k', 'import'], ' { MimiButton } ', ['k', 'from'], ' ', ['s', "'@/components/ui/button'"], ';'],
  [
    ['k', 'import'],
    ' { MimiFormField } ',
    ['k', 'from'],
    ' ',
    ['s', "'@/components/ui/form-field'"],
    ';',
  ],
  [['k', 'import'], ' { MimiInput } ', ['k', 'from'], ' ', ['s', "'@/components/ui/input'"], ';'],
  [],
  [['t', '@Component'], '({'],
  ['  imports: [MimiButton, MimiFormField, MimiInput],'],
  ['  template: `'],
  ['    ', ['k', '<mimi-form-field'], ' label=', ['s', `"${label}"`], ['k', '>']],
  ['      ', ['k', '<input'], ' mimiInput type=', ['s', '"email"'], ' ', ['k', '/>']],
  ['    ', ['k', '</mimi-form-field>']],
  ['    ', ['k', '<button'], ' mimiBtn', ['k', '>'], save, ['k', '</button>']],
  ['  `,'],
  ['})'],
  [['k', 'export class'], ` ${name} {}`],
];

/**
 * Lo que escribe la CLI de verdad al actualizar (`updatedMessages` y `blockedMessages` de
 * `write-files.ts`), con Button modificado e Input sin tocar. La CLI habla español en los dos
 * idiomas del sitio; los comentarios, en el de la página.
 */
const terminal = (edit: string, later: string): CodeLines => [
  ['$ ng g mimi button input'],
  [['s', 'Agregado:']],
  [['s', '  + src/app/components/ui/button/button.ts']],
  [['s', '  + src/app/components/ui/input/input.ts']],
  [],
  [['c', `# ${edit}`]],
  [['c', `# ${later}`]],
  [],
  ['$ ng g mimi button input --dry-run'],
  [['s', `input actualizado de 0.9.6 a ${SITE.version}`]],
  [['t', `button no se actualizó a ${SITE.version} porque modificaste`]],
  [['t', 'src/app/components/ui/button/button.ts.']],
];

/** Los valores de `theme-base.css` (`home-page.spec.ts` comprueba que son esos). */
export const THEME_VALUES = {
  primary: 'oklch(0.54 0.239 292)',
  background: 'oklch(0.985 0.007 292)',
  border: 'oklch(0.922 0.014 292)',
  radius: '0.75rem',
  borderWidth: '1px',
} as const;

const theme = (comment: string, more: string): CodeLines => {
  const line = (name: string, value: string): CodeLines[number] => [
    '  ',
    ['k', `--mimi-${name}`],
    ': ',
    ['s', value],
    ';',
  ];
  return [
    [['c', `/* ${comment} */`]],
    [':root {'],
    line('primary', THEME_VALUES.primary),
    line('background', THEME_VALUES.background),
    line('border', THEME_VALUES.border),
    line('radius', THEME_VALUES.radius),
    line('border-width', THEME_VALUES.borderWidth),
    line('font-sans', "'Outfit', sans-serif"),
    ['  ', ['c', `/* ${more} */`]],
    ['}'],
  ];
};

const ES = {
  soon: 'Pronto',
  available: 'Disponible',
  start: {
    eyebrow: 'Empieza',
    title: 'Así de simple',
    lead: 'Instala la CLI, copia los componentes que necesites y úsalos como cualquier otro componente de Angular. Sin configuración extra.',
    copy: 'Copiar comando',
    codeLabel: 'Ejemplo de código',
    code: component('Correo', 'Guardar', 'Perfil'),
  },
  learn: {
    eyebrow: 'Aprende',
    title: 'Pruébala hoy, úsala mañana',
    lead: 'Dos caminos: uno para decidir en diez minutos y otro para hacer tu primera app.',
    cards: [
      {
        code: 'En el navegador · 10 min · sin instalar',
        title: 'Prueba Mimi',
        text: 'Diez pasos cortos: mueves controles, llenas un formulario, cambias el tema y lo usas solo con el teclado.',
        tags: ['Controles en vivo', 'Formulario real', '5 temas', 'Teléfono'],
        cta: 'Empezar la prueba',
      },
      {
        code: 'En tu computador · 30 a 45 min',
        title: 'Tu primera app con Mimi',
        text: 'Un panel de clientes de verdad, paso a paso: formulario, tabla, ventana, tamaños, temas y una actualización que respeta tus cambios.',
        tags: ['Angular 22', 'Data Table', 'Dialog', 'Actualizar'],
        cta: 'Empezar el tutorial',
      },
    ] as readonly LearnCard[],
  },
  how: {
    eyebrow: 'Cómo funciona',
    title: ['El código es tuyo.', 'Las mejoras también llegan.'],
    lead: 'Con otras librerías eliges entre poder cambiar el código o recibir actualizaciones. Con Mimi tienes las dos cosas.',
    steps: [
      { title: 'Copias el componente', text: 'Un comando y el código queda en tu proyecto.' },
      { title: 'Lo cambias a tu gusto', text: 'Es tu archivo: agregas lo que necesites.' },
      { title: 'Actualizas sin miedo', text: 'Mimi revisa qué cambiaste antes de tocar nada.' },
    ] as readonly HomeCard[],
    codeLabel: 'Ejemplo en la terminal',
    code: terminal('cambias button.ts a tu gusto…', '…y cuando sale una versión nueva:'),
  },
  themes: {
    eyebrow: 'Temas',
    title: 'Tu sistema de diseño',
    lead: 'Un solo archivo de variables cambia colores, radios, bordes, sombras y tipografía de todos los componentes.',
    list: 'Temas del sitio',
    own: 'Crea el tuyo',
    link: 'Cómo cambiar el tema',
    codeLabel: 'Archivo del tema',
    code: theme('theme-base.css · tema Mimi', '…y unas 230 variables más'),
  },
  a11y: {
    eyebrow: 'Accesibilidad',
    title: 'Accesible desde el inicio',
    lead: 'Cada componente sigue las pautas de WAI-ARIA. Lo difícil ya viene resuelto.',
    points: [
      { title: 'Todo con el teclado', text: 'Tab, flechas, Enter y Escape en cada control.' },
      { title: 'Lectores de pantalla', text: 'Roles, nombres y estados que se anuncian bien.' },
      {
        title: 'Foco visible',
        text: 'El foco se ve, queda dentro de las ventanas y vuelve a su sitio.',
      },
      {
        title: 'Pensado para el móvil',
        text: 'Menús y fechas se abren desde abajo en pantallas pequeñas.',
      },
    ] as readonly HomeCard[],
  },
  practices: {
    eyebrow: 'Buenas prácticas',
    title: 'Hecho para que tu app quede bien',
    lead: 'Los componentes ya vienen bien hechos. La guía te ayudará con lo demás: una ventana a la vez, un botón principal por vista, espacios y textos ordenados, y lo que cambia en el teléfono.',
    link: 'Ver la guía',
  },
  developers: {
    eyebrow: 'Para desarrolladores',
    title: 'Hecho para el Angular de hoy',
    lead: 'Sin sorpresas: código moderno, tuyo y fácil de mantener.',
    cards: [
      {
        code: 'ng g mimi button',
        title: 'El código es tuyo',
        text: 'Vive en tu proyecto: lo lees, lo cambias y lo versionas como el resto.',
      },
      {
        code: 'signal() · OnPush · zoneless',
        title: 'Angular de hoy',
        text: 'Hechos con signals y sin depender de zone.js.',
      },
      {
        code: '--dry-run',
        title: 'Actualizaciones seguras',
        text: 'Ves qué va a cambiar antes de aplicarlo; si modificaste un componente, no se toca.',
      },
      {
        code: `${HOME_COUNTS.components} componentes · ${HOME_COUNTS.blocks} Blocks`,
        title: 'Todo lo que necesitas',
        text: 'Formularios, tablas, fechas, menús y pantallas completas.',
      },
    ] as readonly HomeCard[],
  },
  ai: {
    eyebrow: 'Con IA, o sin ella',
    title: 'La IA usa Mimi sin equivocarse',
    lead: 'No solo le decimos cómo usar Mimi: le damos cómo comprobar que lo hizo bien. Y si no usas IA, nada de esto llega a tu app.',
    /** La primera ya existe; las demás, «Pronto» (el orden del diseño). */
    cards: [
      {
        code: 'llms.txt · mimi.json',
        title: 'Lee la documentación real',
        text: 'Toda la documentación en texto simple, y un manifiesto que dice cuándo usar cada componente y cuándo no. En español y en inglés.',
      },
      {
        code: 'npm run mimi:check',
        title: 'Comprueba su propio trabajo',
        text: 'Encuentra colores fijos, entradas que no existen o formularios rotos, y la IA se corrige sola.',
      },
      {
        code: '/mimi:theme "colores del mar"',
        title: 'Cambia el diseño de toda la app',
        text: 'Un tema nuevo con el contraste comprobado, en claro y oscuro. Todo lo hecho con Mimi cambia a la vez.',
      },
      {
        code: 'ng g mimi-ai',
        title: 'Se instala con un comando',
        text: 'Elige tu agente y agrega AGENTS.md y los comandos /mimi. No toca tu código; --remove lo quita todo.',
      },
    ] as readonly HomeCard[],
    link: 'Ver Para IA',
  },
  blocks: {
    eyebrow: 'Blocks',
    title: 'Pantallas completas',
    lead: 'Inicio de sesión, panel, precios, kanban… las copias con un comando y las adaptas.',
    link: `Ver los ${HOME_COUNTS.blocks} Blocks`,
    items: [
      { name: 'Inicio de sesión', id: 'login-01' },
      { name: 'Panel de control', id: 'dashboard-01' },
      { name: 'Precios', id: 'pricing-01' },
      { name: 'Kanban', id: 'kanban-01' },
    ],
  },
  closing: {
    title: 'Empieza en un minuto',
    lead: 'Funciona con cualquier proyecto de Angular 22 con Tailwind CSS 4.',
    guide: 'Leer la guía',
    components: 'Ver los componentes',
  },
  footer: {
    about: ['Este sitio está hecho con Mimi.', 'Código abierto, licencia MIT.'],
    groups: [
      {
        title: 'Producto',
        links: [
          { title: 'Componentes', path: '/docs/components/button' },
          { title: 'Blocks', path: '/docs/blocks/login-01' },
          { title: 'Temas', path: '/docs/theme' },
        ],
      },
      {
        title: 'Aprende',
        links: [
          { title: 'Aprende Mimi' },
          { title: 'Instalación', path: '/docs/installation' },
          { title: 'Accesibilidad', path: '/docs/accessibility' },
          { title: 'Buenas prácticas' },
          { title: 'Migrar desde PrimeNG o NG-ZORRO', path: '/docs/migration' },
        ],
      },
      {
        title: 'Comunidad',
        links: [
          { title: 'GitHub', url: SITE.githubUrl },
          { title: 'Versiones y cambios', url: CHANGELOG_URL },
          { title: 'Para IA (llms.txt)', path: '/docs/ai' },
        ],
      },
    ] as readonly { title: string; links: readonly FooterLink[] }[],
  },
};

export type SectionsText = typeof ES;

const EN: SectionsText = {
  soon: 'Soon',
  available: 'Available',
  start: {
    eyebrow: 'Start',
    title: 'That simple',
    lead: 'Install the CLI, copy the components you need and use them like any other Angular component. No extra configuration.',
    copy: 'Copy command',
    codeLabel: 'Code example',
    code: component('Email', 'Save', 'Profile'),
  },
  learn: {
    eyebrow: 'Learn',
    title: 'Try it today, use it tomorrow',
    lead: 'Two paths: one to decide in ten minutes and another to build your first app.',
    cards: [
      {
        code: 'In the browser · 10 min · nothing to install',
        title: 'Try Mimi',
        text: 'Ten short steps: you move controls, fill in a form, change the theme and use it with the keyboard alone.',
        tags: ['Live controls', 'A real form', '5 themes', 'Phone'],
        cta: 'Start the tour',
      },
      {
        code: 'On your computer · 30 to 45 min',
        title: 'Your first app with Mimi',
        text: 'A real customer dashboard, step by step: form, table, dialog, sizes, themes and an update that respects your changes.',
        tags: ['Angular 22', 'Data Table', 'Dialog', 'Update'],
        cta: 'Start the tutorial',
      },
    ],
  },
  how: {
    eyebrow: 'How it works',
    title: ['The code is yours.', 'The improvements still arrive.'],
    lead: 'With other libraries you choose between being able to change the code and receiving updates. With Mimi you get both.',
    steps: [
      { title: 'You copy the component', text: 'One command and the code is in your project.' },
      { title: 'You change it to your taste', text: 'It is your file: add whatever you need.' },
      {
        title: 'You update without fear',
        text: 'Mimi checks what you changed before touching anything.',
      },
    ],
    codeLabel: 'Terminal example',
    code: terminal('you change button.ts to your taste…', '…and when a new version comes out:'),
  },
  themes: {
    eyebrow: 'Themes',
    title: 'Your design system',
    lead: 'A single file of variables changes the colors, radii, borders, shadows and typography of every component.',
    list: 'Site themes',
    own: 'Make your own',
    link: 'How to change the theme',
    codeLabel: 'Theme file',
    code: theme('theme-base.css · Mimi theme', '…and about 230 more variables'),
  },
  a11y: {
    eyebrow: 'Accessibility',
    title: 'Accessible from the start',
    lead: 'Every component follows the WAI-ARIA guidelines. The hard part is already done.',
    points: [
      {
        title: 'Everything with the keyboard',
        text: 'Tab, arrows, Enter and Escape in every control.',
      },
      {
        title: 'Screen readers',
        text: 'Roles, names and states that are announced properly.',
      },
      {
        title: 'Visible focus',
        text: 'You can see the focus, it stays inside dialogs and it returns to its place.',
      },
      {
        title: 'Designed for phones',
        text: 'Menus and dates open from the bottom on small screens.',
      },
    ],
  },
  practices: {
    eyebrow: 'Best practices',
    title: 'Made so your app looks right',
    lead: 'The components already come well made. The guide will help you with the rest: one dialog at a time, one main button per view, tidy spacing and copy, and what changes on a phone.',
    link: 'See the guide',
  },
  developers: {
    eyebrow: 'For developers',
    title: 'Made for today’s Angular',
    lead: 'No surprises: modern code that is yours and easy to maintain.',
    cards: [
      {
        code: 'ng g mimi button',
        title: 'The code is yours',
        text: 'It lives in your project: you read it, change it and version it like everything else.',
      },
      {
        code: 'signal() · OnPush · zoneless',
        title: 'Today’s Angular',
        text: 'Made with signals and without depending on zone.js.',
      },
      {
        code: '--dry-run',
        title: 'Safe updates',
        text: 'You see what will change before applying it; a component you modified is not touched.',
      },
      {
        code: `${HOME_COUNTS.components} components · ${HOME_COUNTS.blocks} Blocks`,
        title: 'Everything you need',
        text: 'Forms, tables, dates, menus and whole screens.',
      },
    ],
  },
  ai: {
    eyebrow: 'With AI, or without it',
    title: 'AI uses Mimi without mistakes',
    lead: 'We do not just tell it how to use Mimi: we give it a way to check that it did it right. And if you do not use AI, none of this reaches your app.',
    cards: [
      {
        code: 'llms.txt · mimi.json',
        title: 'It reads the real documentation',
        text: 'All the documentation in plain text, and a manifest that says when to use each component and when not to. In Spanish and in English.',
      },
      {
        code: 'npm run mimi:check',
        title: 'It checks its own work',
        text: 'It finds fixed colors, inputs that do not exist or broken forms, and the AI corrects itself.',
      },
      {
        code: '/mimi:theme "colors of the sea"',
        title: 'It changes the design of the whole app',
        text: 'A new theme with its contrast checked, in light and dark. Everything made with Mimi changes at once.',
      },
      {
        code: 'ng g mimi-ai',
        title: 'It installs with one command',
        text: 'Choose your agent and it adds AGENTS.md and the /mimi commands. It does not touch your code; --remove takes everything out.',
      },
    ],
    link: 'See For AI',
  },
  blocks: {
    eyebrow: 'Blocks',
    title: 'Whole screens',
    lead: 'Sign in, dashboard, pricing, kanban… you copy them with one command and adapt them.',
    link: `See the ${HOME_COUNTS.blocks} Blocks`,
    items: [
      { name: 'Sign in', id: 'login-01' },
      { name: 'Dashboard', id: 'dashboard-01' },
      { name: 'Pricing', id: 'pricing-01' },
      { name: 'Kanban', id: 'kanban-01' },
    ],
  },
  closing: {
    title: 'Start in a minute',
    lead: 'It works with any Angular 22 project with Tailwind CSS 4.',
    guide: 'Read the guide',
    components: 'See the components',
  },
  footer: {
    about: ['This site is made with Mimi.', 'Open source, MIT license.'],
    groups: [
      {
        title: 'Product',
        links: [
          { title: 'Components', path: '/docs/components/button' },
          { title: 'Blocks', path: '/docs/blocks/login-01' },
          { title: 'Themes', path: '/docs/theme' },
        ],
      },
      {
        title: 'Learn',
        links: [
          { title: 'Learn Mimi' },
          { title: 'Installation', path: '/docs/installation' },
          { title: 'Accessibility', path: '/docs/accessibility' },
          { title: 'Best practices' },
          { title: 'Migrate from PrimeNG or NG-ZORRO', path: '/docs/migration' },
        ],
      },
      {
        title: 'Community',
        links: [
          { title: 'GitHub', url: SITE.githubUrl },
          { title: 'Versions and changes', url: CHANGELOG_URL },
          { title: 'For AI (llms.txt)', path: '/docs/ai' },
        ],
      },
    ],
  },
};

export const SECTIONS_TEXT = { es: ES, en: EN };

export function injectSectionsText(): SectionsText {
  return SECTIONS_TEXT[inject(SITE_LOCALE)];
}
