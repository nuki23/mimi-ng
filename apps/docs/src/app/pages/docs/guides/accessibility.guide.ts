import type { GuidePage } from '../../../guide-page/guide-page.types';

const ISSUE = `Componente y versión de Mimi: Date Picker, 0.9.0
Navegador y sistema: Firefox 140, Windows 11
Tecnología de apoyo: NVDA 2025.1 (o teclado solo, zoom al 200 %…)
Pasos: 1. Tab hasta el botón. 2. Enter. 3. Flecha abajo.
Qué esperabas: que se anuncie el día.
Qué pasa: no se anuncia nada.`;

/** Declaración de accesibilidad (1.0-11): qué cumple, cómo se comprueba, límites y contacto. */
export const ACCESSIBILITY_GUIDE: GuidePage = {
  name: 'Accesibilidad',
  lead: 'Declaración parcial: qué nivel de accesibilidad busca Mimi, qué se comprueba en cada cambio y qué no, los límites que conocemos y cómo avisar de un problema.',
  sections: [
    {
      id: 'goal',
      title: 'Objetivo',
      blocks: [
        {
          kind: 'text',
          text: 'WCAG 2.2, nivel AA, en todos los componentes y Blocks, con los patrones de la WAI-ARIA Authoring Practices Guide (APG) para el teclado y los roles.',
        },
        {
          kind: 'note',
          text: 'Declaración parcial (versión 0.9.0, 02/12/2026): cubre lo que se comprueba en cada cambio, pero todavía no las pruebas con lectores de pantalla y teléfonos reales. Lee las limitaciones conocidas, abajo. Se completa antes de la 0.9.9.',
        },
        {
          kind: 'note',
          text: 'Mimi te da componentes accesibles, pero la accesibilidad de tu app depende también de cómo los uses: los nombres (`aria-label` o una etiqueta), el orden de la página, tus colores y tus textos.',
        },
      ],
    },
    {
      id: 'what',
      title: 'Qué cumple',
      blocks: [
        {
          kind: 'list',
          items: [
            'Teclado: todo se usa sin ratón, con las teclas de la APG de cada patrón (flechas, Inicio, Fin, Escape, letras en las listas). Al cerrar un panel, el foco vuelve a su disparador (comprobado en las pruebas).',
            'Foco visible: en botones y controles, un contorno de 2 px del color del anillo, solo con el teclado; en los campos (Input, Select y los demás), el borde del color del anillo y un halo de 3 px, también con el ratón.',
            'Roles, estados y nombres: cada control tiene su rol (`switch`, `checkbox`, `combobox`, `grid`…), sus estados (`aria-checked`, `aria-expanded`, `aria-invalid`) y un nombre que incluye lo que se ve (2.5.3).',
            'Contraste: la paleta por defecto cumple 4,5:1 para el texto y 3:1 para el anillo de foco, en claro y en oscuro (lo calcula una prueba). El borde de los campos sin marcar no llega a 3:1: está en las limitaciones. Si cambias los colores, el contraste es tuyo ([Personalización](/docs/customization)).',
            'Con el dedo, los controles de tamaño `md` miden 44 px de alto, y los botones de ícono, las casillas y las X tienen un área de 44 × 44; los de tamaño `sm` cumplen el mínimo de 24 px (2.5.8).',
            'Movimiento reducido: con `prefers-reduced-motion`, las animaciones se quitan, se cambian por un fundido o, en los indicadores de carga, laten.',
            'Formularios: el error se anuncia, se asocia al campo (`aria-describedby`) y no depende solo del color.',
            'Textos anunciados en inglés y en español, y cambiables (los `provideMimi…Text`).',
          ],
        },
      ],
    },
    {
      id: 'how',
      title: 'Cómo se comprueba',
      blocks: [
        {
          kind: 'table',
          table: {
            label: 'Cómo se comprueba la accesibilidad',
            columns: ['Qué', 'Cómo', 'Cuándo'],
            rows: [
              [
                'Reglas automáticas',
                'axe-core en todas las páginas del sitio (Chromium de escritorio y Android emulado) y con los paneles abiertos (los tres navegadores y los dos teléfonos emulados)',
                'En cada cambio (CI)',
              ],
              [
                'Teclado, roles y anuncios',
                'Pruebas de cada componente: las teclas de la APG, los atributos ARIA y los textos que se anuncian',
                'En cada cambio (CI)',
              ],
              [
                'Contraste',
                'Una prueba calcula el contraste de cada pareja de texto y fondo del tema y del anillo de foco, en claro y en oscuro',
                'En cada cambio (CI)',
              ],
              [
                'Áreas táctiles y pantallas chicas',
                'Playwright a 360 px: nada se sale de la pantalla y se mide el área táctil de los controles pequeños',
                'En cada cambio (CI)',
              ],
              [
                'Revisión contra la APG',
                'Componente por componente, leyendo el código y probando en el navegador',
                'En cada versión',
              ],
              [
                'Lectores de pantalla y teléfonos reales',
                'NVDA, VoiceOver y TalkBack',
                'Todavía no: antes de la 0.9.9',
              ],
            ],
          },
        },
      ],
    },
    {
      id: 'limitations',
      title: 'Limitaciones conocidas',
      blocks: [
        {
          kind: 'list',
          items: [
            'Con un lector de pantalla real solo hubo una prueba general con NVDA en la página de Select, ninguna sistemática: los anuncios están comprobados en el código, no en el oído.',
            'El borde de los campos y de las casillas sin marcar (`--mimi-input`) contrasta menos de 3:1 con el fondo: se ve el campo por su relleno y su etiqueta, pero quien vea poco puede no distinguir el borde (WCAG 1.4.11). Si lo necesitas, oscurece `--mimi-input` en tu tema.',
            '[Date Picker](/docs/components/date-picker) y [Date Range](/docs/components/date-range): la fecha se elige en el calendario (con el teclado de la APG), no se escribe.',
            'En el teléfono, un panel flotante no se recoloca cuando el teclado virtual tapa parte de la pantalla; las hojas sí.',
            '[Color Picker](/docs/components/color-picker): el área son dos sliders (saturación y brillo) en el mismo lugar; con el dedo y un lector, se llega a los dos deslizando.',
            '[Tree](/docs/components/tree): la descripción (`aria-describedby`) va en el árbol, no en cada elemento.',
            '[Confirm](/docs/components/confirm) con una acción que falla: el diálogo sigue abierto, pero decir qué falló es de tu app (por ejemplo, con un Toast).',
            '[Data Table](/docs/components/data-table) es una tabla nativa, no una cuadrícula: las celdas con controles se recorren con Tab.',
          ],
        },
      ],
    },
    {
      id: 'report',
      title: 'Cómo informar de un problema',
      blocks: [
        {
          kind: 'text',
          text: 'Abre un issue en el repositorio de GitHub de Mimi (`nuki23/mimi-ng`) que empiece por «Accesibilidad:». Un problema que impide usar un componente con teclado o con un lector se trata como un error grave, también después de la 1.0. Ayuda mucho incluir:',
        },
        { kind: 'code', code: ISSUE, lang: 'bash', label: 'Plantilla del issue' },
      ],
    },
  ],
};
