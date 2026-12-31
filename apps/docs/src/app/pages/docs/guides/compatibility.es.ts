import type { GuidePage } from '../../../guide-page/guide-page.types';

/** Compatibilidad (5.13): lo que pide Mimi, lo que se prueba y lo que no, sin adornos. */
export const COMPATIBILITY_ES: GuidePage = {
  group: 'Guías',
  name: 'Compatibilidad',
  lead: 'Qué versiones de Angular, Tailwind CSS y Node necesita Mimi, en qué navegadores y lectores de pantalla se prueba, y qué está sin comprobar todavía.',
  sections: [
    {
      id: 'requirements',
      title: 'Requisitos',
      blocks: [
        {
          kind: 'table',
          table: {
            label: 'Requisitos',
            columns: ['Qué', 'Versión', 'Notas'],
            rows: [
              [
                'Angular',
                '22.3 o superior',
                '`ng add` lo comprueba antes de tocar nada. Con una anterior, `required` y `updateOn` no funcionan en los controles propios, como Select. Los componentes no dependen de Zone.js (se prueban en una app sin él); con Zone.js no hay pruebas.',
              ],
              [
                '`@angular/cdk` y `@angular/aria`',
                '22.3.2 o superior',
                'Las anteriores tienen errores conocidos con los componentes: `ng g mimi` avisa y da el `ng update`.',
              ],
              [
                'Tailwind CSS',
                '4 (mejor 4.1 o superior)',
                'Con 4.0 funciona, pero no puede excluir `.mimi/base/` y genera CSS de más.',
              ],
              [
                'Node',
                '^22.22.3, ^24.15.0 o 26 y superiores',
                'Los de Angular 22. La CI usa 24.18.0.',
              ],
              [
                'Gestor de paquetes',
                'npm, pnpm o Yarn (el clásico)',
                'Los tres se prueban en un proyecto nuevo (CI). Bun también se reconoce, pero no hay pruebas con él.',
              ],
            ],
          },
        },
      ],
    },
    {
      id: 'angular-policy',
      title: 'Qué versiones de Angular se soportan',
      blocks: [
        {
          kind: 'list',
          items: [
            'Cada versión de Mimi se prueba con la versión mayor actual de Angular: hoy, la 22, desde la 22.3. Una vez por semana, los componentes se prueban también con su última versión menor.',
            'Cuando sale la siguiente mayor de Angular, la adopta una versión menor de Mimi (por ejemplo, de la 1.2 a la 1.3), con todas sus pruebas pasando con ella. Hasta entonces, puede funcionar, pero no está comprobado.',
            'Las mayores anteriores no se prueban. Como los componentes son tuyos, puedes adaptarlos, pero `ng add` pide la 22.3.',
          ],
        },
      ],
    },
    {
      id: 'browsers',
      title: 'Navegadores',
      blocks: [
        {
          kind: 'text',
          text: 'Cada cambio pasa por Playwright 1.65 contra el sitio compilado: las páginas de todos los componentes con axe, el teclado de los paneles, las hojas en el teléfono y las áreas táctiles.',
        },
        {
          kind: 'table',
          table: {
            label: 'Navegadores probados',
            columns: ['Navegador', 'Cómo', 'Cuándo'],
            rows: [
              [
                'Chromium (el motor de Chrome y Edge)',
                'Escritorio, 1280 px',
                'En cada cambio (CI)',
              ],
              ['Firefox', 'Escritorio, 1280 px', 'En cada cambio (CI)'],
              ['Safari (WebKit)', 'Escritorio, 1280 px', 'En cada cambio (CI)'],
              ['Chrome en Android', 'Emulado (Pixel 7, 360 px, táctil)', 'En cada cambio (CI)'],
              ['Safari en iPhone', 'Emulado (iPhone 13, 360 px, táctil)', 'En cada cambio (CI)'],
              ['Teléfonos reales', '—', 'Sin comprobar todavía'],
            ],
          },
        },
        {
          kind: 'text',
          text: 'El mínimo es el más estricto entre Angular 22 y Tailwind CSS 4: Chrome y Edge 119, Safari 17 y Firefox 128, o posteriores. Los colores del tema usan `oklch()` y `color-mix()`, que los navegadores anteriores no entienden.',
        },
      ],
    },
    {
      id: 'screen-readers',
      title: 'Lectores de pantalla',
      blocks: [
        {
          kind: 'note',
          text: 'Todavía no se probó ningún lector de pantalla de forma sistemática (solo una prueba general con NVDA en la página de Select). Lo que sí se prueba en cada cambio son los roles, los estados ARIA, el teclado y los textos que se anuncian, y axe en todas las páginas: es necesario, pero no reemplaza a un lector real.',
        },
        {
          kind: 'table',
          table: {
            label: 'Lectores de pantalla',
            columns: ['Lector', 'Con', 'Estado'],
            rows: [
              ['NVDA', 'Firefox y Chrome en Windows', 'Pendiente'],
              ['VoiceOver', 'Safari en macOS e iOS', 'Pendiente'],
              ['TalkBack', 'Chrome en Android', 'Pendiente'],
              ['JAWS y Narrador', '—', 'Sin planes por ahora'],
            ],
          },
        },
        {
          kind: 'text',
          text: 'Qué cumple cada componente y cómo se comprueba, en [Accesibilidad](/docs/accessibility).',
        },
      ],
    },
    {
      id: 'ssr',
      title: 'Renderizado en el servidor (SSR)',
      blocks: [
        {
          kind: 'text',
          text: 'Funciona con `@angular/ssr` e hidratación, sin configurar nada. En cada cambio, una app con servidor abre todos los ejemplos y los Blocks a 1280 y a 390 px: ningún error en el servidor, ningún aviso al hidratar y el contenido ya en el HTML, también el de la pestaña elegida de Tabs.',
        },
        {
          kind: 'list',
          items: [
            'Data Table: el servidor no sabe el ancho y manda la tabla entera. En un teléfono pasa a tarjetas al hidratar, y se nota el cambio.',
            'Command: la lista aparece al hidratar. Los demás paneles (Select, Dialog, Popover…) se crean al abrirlos.',
            'Paginación: el selector de tamaño llega dibujado y funciona al hidratar.',
            'Password: el medidor aparece al hidratar.',
            'Loading: con la carga ya activa, la capa la pone el navegador; el contenido de debajo sí llega.',
            'El modo guardado (claro u oscuro) está en el navegador: el servidor no lo conoce.',
          ],
        },
      ],
    },
    {
      id: 'untested',
      title: 'Sin comprobar',
      blocks: [
        {
          kind: 'list',
          items: [
            'Derecha a izquierda (RTL): el teclado de Slider, Tabs, Toggle Group, Toolbar, Tree y Sortable List y la Data Table se prueban en RTL; el resto, sin una prueba propia.',
            'Más de una aplicación con su carpeta de componentes en el mismo workspace: una sola configuración por workspace.',
          ],
        },
      ],
    },
  ],
};
