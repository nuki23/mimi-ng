/**
 * Las miniaturas de las listas de componentes y de Blocks (diseño del 24/12/2026,
 * `Componentes.dc.html` y `Blocks.dc.html`): dibujos sencillos hechos con datos, que pinta
 * `<app-catalog-grid>` en un SVG. Son decorativas. Los colores salen del tema (`PAINTS`), así que
 * cambian con el modo y con el tema del sitio. Van aparte de `catalog-grid.ts` para que las demás
 * guías no las carguen.
 */
import type { Box, Label, Paint, Shape, Thumb } from './catalog-grid';

const box = (paint: Paint, x: number, y: number, w: number, h: number, r = 4): Box => ({
  paint,
  x,
  y,
  w,
  h,
  r,
});
const dot = (paint: Paint, x: number, y: number, d: number) => box(paint, x, y, d, d, d / 2);
const label = (
  paint: Paint,
  x: number,
  y: number,
  text: Label['text'],
  size = 12,
  middle = false,
): Label => ({ paint, x, y, text, size, middle });
const times = <T>(n: number, make: (i: number) => T): T[] =>
  Array.from({ length: n }, (_, i) => make(i));

// ── Componentes: 220 × 128 ───────────────────────────────────────────────────────────────

const component = (...shapes: readonly (Shape | readonly Shape[])[]): Thumb => ({
  size: [220, 128],
  shapes: shapes.flat(),
});

const field = (text: Label['text'], paint: Paint = 'hint') => [
  box('field', 35, 47, 150, 34, 17),
  label(paint, 51, 68, text),
];
const list = (rows = 3, x = 35, y = 24) => [
  box('card', x, y, 150, 10 + rows * 24 - 3, 14),
  ...times(rows, (i) => box(i ? 'muted' : 'soft', x + 5, y + 5 + i * 24, 140, 20, 10)),
];
/** Una ventana: el título, dos líneas y su botón. */
const panel = (x: number, y: number, w = 130, h = 72) => [
  box('card', x, y, w, h, 14),
  box('strong', x + 12, y + 13, w * 0.45, 7),
  box('muted', x + 12, y + 27, w - 24, 6),
  box('primary', x + w - 54, y + h - 28, 42, 17, 8.5),
];
const calendar = (range: number) =>
  times(28, (i) => {
    const on = i === 9 || (range > 0 && i === 9 + range);
    const inside = i > 9 && i < 9 + range;
    const paint: Paint = on ? 'primary' : inside ? 'soft' : 'card';
    return box(paint, 52 + (i % 7) * 17, 31 + Math.floor(i / 7) * 17, 14, 14);
  });
const rows = (n: number, y: number, gap: number) =>
  times(n, (i) => box('card', 35, y + i * gap, 150, 24, 8));

/** Una miniatura por componente, por su id. */
export const COMPONENT_THUMBS: Readonly<Record<string, Thumb>> = {
  input: component(field({ es: 'Escribe…', en: 'Type…' })),
  'input-group': component(
    field('mimi.dev', 'text'),
    box('track', 134, 47, 1, 34, 0),
    label('hint', 146, 68, '.com'),
  ),
  textarea: component(
    box('field', 35, 30, 150, 68, 14),
    label('hint', 49, 52, { es: 'Comentario…', en: 'Comment…' }),
  ),
  password: component(field('••••••••', 'text'), dot('track', 160, 58, 12)),
  'number-input': component(
    field('3', 'text'),
    label('hint', 144, 69, '−', 15, true),
    label('hint', 166, 69, '+', 15, true),
  ),
  'input-mask': component(field('(+57) 300…')),
  'input-otp': component(
    times(4, (i) => box(i === 2 ? 'focus' : 'field', 44 + i * 34, 46, 28, 36, 12)),
    label('text', 58, 69, '4', 14, true),
    label('text', 92, 69, '2', 14, true),
  ),
  select: component(list()),
  combobox: component(
    box('field', 35, 16, 150, 28, 14),
    label('text', 49, 34, 'Bog'),
    list(2, 35, 52),
  ),
  checkbox: component(
    box('primary', 60, 40, 18, 18, 6),
    label('on', 69, 53, '✓', 12, true),
    box('strong', 88, 46, 64, 7),
    box('field', 60, 70, 18, 18, 6),
    box('track', 88, 76, 48, 7),
  ),
  'radio-group': component(
    dot('primary', 60, 40, 18),
    dot('on', 66, 46, 6),
    box('strong', 88, 46, 64, 7),
    dot('field', 60, 70, 18),
    box('track', 88, 76, 48, 7),
  ),
  switch: component(box('primary', 88, 52, 44, 24, 12), dot('on', 111, 55, 18)),
  slider: component(
    box('track', 35, 61, 150, 6, 3),
    box('primary', 35, 61, 92, 6, 3),
    dot('focus', 118, 55, 18),
  ),
  rating: component(
    times(5, (i) => label(i < 4 ? 'warning' : 'hint', 58 + i * 26, 73, '★', 26, true)),
  ),
  'date-picker': component(calendar(0)),
  'date-range': component(calendar(4)),
  'time-picker': component(field('09:30', 'text'), dot('track', 160, 58, 12)),
  'color-picker': component(
    (['primary', 'info', 'success', 'warning', 'danger'] as const).map((paint, i) =>
      dot(paint, 40 + i * 29, 52, 24),
    ),
  ),
  'file-upload': component(
    box('field', 35, 28, 150, 72, 14),
    label('text', 110, 62, '↑', 20, true),
    box('track', 74, 76, 72, 6, 3),
  ),
  'tags-input': component(
    box('field', 35, 45, 150, 38, 19),
    box('soft', 42, 53, 62, 22, 11),
    label('text', 73, 68, 'Angular', 11, true),
    box('soft', 109, 53, 44, 22, 11),
    label('text', 131, 68, 'CSS', 11, true),
  ),
  'toggle-group': component(
    box('field', 38, 47, 144, 34, 17),
    box('soft', 42, 51, 46, 26, 13),
    box('track', 104, 61, 22, 6, 3),
    box('track', 150, 61, 22, 6, 3),
  ),
  'form-field': component(
    label('text', 37, 34, { es: 'Correo', en: 'Email' }),
    box('field', 35, 43, 150, 34, 17),
    box('track', 37, 87, 90, 6, 3),
  ),
  button: component(
    box('primary', 42, 48, 84, 32, 16),
    label('on', 84, 68, { es: 'Guardar', en: 'Save' }, 12, true),
    box('field', 134, 48, 44, 32, 16),
    label('text', 156, 67, '•••', 10, true),
  ),
  'button-group': component(
    box('field', 40, 48, 140, 32, 16),
    box('track', 86, 48, 1, 32, 0),
    box('track', 133, 48, 1, 32, 0),
    times(3, (i) => box('strong', 54 + i * 47, 61, 20, 6, 3)),
  ),
  toolbar: component(
    box('card', 30, 45, 160, 38, 14),
    ['B', 'I', 'U'].map((t, i) => label('text', 52 + i * 26, 69, t, 13, true)),
    box('track', 122, 53, 1, 22, 0),
    box('primary', 134, 53, 46, 22, 11),
  ),
  'dropdown-menu': component(box('field', 35, 14, 64, 24, 12), list(3, 35, 44)),
  'context-menu': component(list(3, 52, 30), label('text', 44, 34, '↖', 18, true)),
  command: component(
    box('card', 30, 16, 160, 96, 16),
    box('field', 37, 23, 146, 24, 12),
    box('soft', 37, 53, 146, 22, 11),
    box('track', 48, 90, 70, 6, 3),
  ),
  dialog: component(box('track', 20, 14, 180, 100, 14), panel(45, 28)),
  confirm: component(panel(40, 28, 140), box('field', 78, 72, 42, 17, 8.5)),
  sheet: component(
    box('card', 30, 18, 160, 92, 14),
    box('muted', 118, 23, 67, 82, 10),
    box('strong', 128, 35, 36, 7),
    box('track', 128, 50, 46, 6, 3),
    box('primary', 128, 84, 42, 14, 7),
  ),
  popover: component(box('field', 74, 14, 72, 24, 12), panel(45, 44)),
  tooltip: component(
    box('text', 78, 26, 64, 24, 8),
    box('track', 94, 36, 32, 5, 2.5),
    box('field', 74, 60, 72, 32, 16),
    box('strong', 94, 73, 32, 6, 3),
  ),
  toast: component(
    box('card', 30, 40, 160, 48, 14),
    dot('success', 42, 55, 18),
    label('on', 51, 68, '✓', 11, true),
    box('strong', 70, 54, 64, 7),
    box('track', 70, 68, 92, 6, 3),
  ),
  table: component(
    box('card', 30, 28, 160, 72, 10),
    box('track', 31, 45, 158, 1, 0),
    times(2, (i) => box('track', 31, 63 + i * 18, 158, 1, 0)),
    times(3, (i) => box(i ? 'track' : 'strong', 42, 34 + i * 19, 40, 5, 2.5)),
    times(3, (i) => box('track', 120, 34 + i * 19, 52, 5, 2.5)),
  ),
  'data-table': component(
    box('card', 30, 18, 160, 92, 12),
    times(3, (i) => box(i === 1 ? 'primary' : 'field', 40, 27 + i * 20, 12, 12, 4)),
    box('soft', 58, 44, 122, 18, 6),
    times(3, (i) => box(i ? 'track' : 'strong', 64, 30 + i * 20, 44, 6, 3)),
    times(3, (i) => box('track', 130, 30 + i * 20, 40, 6, 3)),
    box('muted', 78, 88, 64, 16, 8),
    box('soft', 81, 90, 14, 12, 6),
  ),
  tree: component(
    [0, 14, 28, 14].map((x, i) =>
      box(i === 2 ? 'soft' : 'card', 45 + x, 22 + i * 22, 130 - x, 18, 9),
    ),
  ),
  'sortable-list': component(
    rows(3, 22, 30),
    times(3, (i) => label('hint', 47, 38 + i * 30, '⋮⋮', 11, true)),
    times(3, (i) => box(i === 1 ? 'primary' : 'track', 60, 31 + i * 30, 70, 6, 3)),
  ),
  pagination: component(
    times(5, (i) => box(i === 1 ? 'soft' : 'card', 32 + i * 32, 50, 28, 28, 10)),
    times(3, (i) => label('text', 78 + i * 32, 69, `${i + 1}`, 12, true)),
    label('hint', 46, 69, '‹', 14, true),
    label('hint', 174, 69, '›', 14, true),
  ),
  avatar: component(
    dot('primary', 58, 44, 40),
    label('on', 78, 69, 'AG', 13, true),
    dot('card', 92, 44, 40),
    label('text', 112, 69, 'LM', 13, true),
    dot('card', 126, 44, 40),
    label('hint', 146, 69, '+3', 13, true),
  ),
  badge: component(
    box('primary', 48, 52, 58, 24, 12),
    label('on', 77, 68, { es: 'Nuevo', en: 'New' }, 12, true),
    box('soft', 114, 52, 58, 24, 12),
    label('text', 143, 68, 'Beta', 12, true),
  ),
  'image-preview': component(
    box('card', 45, 24, 130, 80, 14),
    box('soft', 51, 30, 118, 68, 10),
    dot('warning', 136, 40, 16),
    box('primary', 64, 72, 40, 20, 8),
    box('track', 92, 62, 58, 30, 8),
  ),
  card: component(panel(40, 24, 140, 80)),
  sidebar: component(
    box('card', 30, 18, 160, 92, 14),
    box('muted', 35, 23, 50, 82, 10),
    box('soft', 40, 30, 40, 14, 7),
    times(3, (i) => box('track', 45, 54 + i * 14, 28, 5, 2.5)),
    box('strong', 98, 32, 44, 7),
    box('muted', 98, 50, 80, 48, 8),
  ),
  accordion: component(
    box('card', 35, 18, 150, 46, 12),
    box('strong', 47, 28, 60, 6, 3),
    box('track', 47, 44, 110, 5, 2.5),
    times(2, (i) => box('card', 35, 69 + i * 24, 150, 20, 10)),
    times(2, (i) => box('track', 47, 76 + i * 24, 60, 6, 3)),
  ),
  tabs: component(
    box('soft', 38, 28, 46, 24, 12),
    box('primary', 50, 37, 22, 6, 3),
    box('track', 98, 37, 24, 6, 3),
    box('track', 144, 37, 24, 6, 3),
    box('card', 35, 60, 150, 42, 12),
  ),
  separator: component(
    box('track', 50, 40, 120, 6, 3),
    box('strong', 35, 63, 150, 1.5, 0),
    box('track', 50, 82, 84, 6, 3),
  ),
  'scroll-area': component(
    box('card', 45, 20, 130, 88, 14),
    times(5, (i) => box('track', 58, 32 + i * 15, 90 - (i % 2) * 22, 6, 3)),
    box('strong', 164, 30, 4, 34, 2),
  ),
  stepper: component(
    box('track', 50, 61, 120, 3, 1.5),
    box('primary', 50, 61, 60, 3, 1.5),
    dot('primary', 38, 50, 26),
    label('on', 51, 67, '✓', 13, true),
    dot('focus', 97, 50, 26),
    label('text', 110, 67, '2', 13, true),
    dot('card', 156, 50, 26),
    label('hint', 169, 67, '3', 13, true),
  ),
  timeline: component(
    box('track', 62, 28, 2, 72, 1),
    times(3, (i) => dot(i ? 'card' : 'primary', 56, 24 + i * 32, 14)),
    times(3, (i) => box(i ? 'track' : 'strong', 82, 28 + i * 32, 76 - i * 12, 6, 3)),
  ),
  progress: component(box('track', 35, 60, 150, 8, 4), box('primary', 35, 60, 98, 8, 4)),
  skeleton: component(
    dot('track', 40, 46, 36),
    box('track', 88, 50, 92, 9, 4.5),
    box('track', 88, 69, 60, 9, 4.5),
  ),
  loading: component(
    box('primary', 56, 46, 108, 36, 18),
    times(3, (i) => dot('on', 94 + i * 13, 61, 6)),
  ),
  empty: component(
    dot('card', 92, 22, 36),
    label('hint', 110, 45, '∅', 16, true),
    box('strong', 78, 68, 64, 7),
    box('track', 62, 84, 96, 6, 3),
  ),
};

// ── Blocks: 320 × 200 ────────────────────────────────────────────────────────────────────

const screen = (...shapes: readonly (Shape | readonly Shape[])[]): Thumb => ({
  size: [320, 200],
  shapes: shapes.flat(),
});

/** Un formulario: el logo, el título, `n` campos y su botón. */
const form = (x: number, y: number, w: number, n: number) => [
  box('primary', x, y, 16, 16, 5),
  box('strong', x, y + 24, w * 0.5, 8),
  box('track', x, y + 37, w * 0.75, 5, 2.5),
  ...times(n, (i) => box('field', x, y + 52 + i * 23, w, 17, 8.5)),
  box('primary', x, y + 52 + n * 23, w, 17, 8.5),
];

/** Una miniatura por Block, por su id. */
export const BLOCK_THUMBS: Readonly<Record<string, Thumb>> = {
  'login-01': screen(box('card', 95, 16, 130, 168, 16), form(109, 31, 102, 3)),
  'login-02': screen(
    form(34, 38, 98, 2),
    box('track', 166, 0, 154, 200, 0),
    box('strong', 186, 132, 110, 8),
    box('strong', 186, 146, 76, 8),
    dot('track', 186, 166, 16),
    box('track', 208, 171, 52, 6, 3),
  ),
  'signup-01': screen(
    form(34, 28, 98, 3),
    box('soft', 166, 0, 154, 200, 0),
    box('strong', 186, 52, 112, 9),
    box('strong', 186, 67, 70, 9),
    times(3, (i) => dot('primary', 186, 92 + i * 20, 9)),
    times(3, (i) => box('track', 202, 94 + i * 20, 84 - i * 10, 6, 3)),
  ),
  'otp-01': screen(
    box('card', 75, 26, 170, 148, 16),
    dot('soft', 147, 40, 26),
    box('strong', 115, 76, 90, 8),
    box('track', 104, 90, 112, 5, 2.5),
    times(6, (i) => box(i === 3 ? 'focus' : 'field', 92 + i * 23, 105, 19, 24, 7)),
    box('primary', 92, 141, 136, 18, 9),
  ),
  'dashboard-01': screen(
    box('muted', 0, 0, 66, 200, 0),
    box('primary', 12, 14, 14, 14, 5),
    box('soft', 8, 40, 50, 15, 7.5),
    times(4, (i) => box('track', 14, 66 + i * 17, 34, 5, 2.5)),
    box('strong', 82, 18, 80, 8),
    box('primary', 256, 13, 48, 17, 8.5),
    times(4, (i) => box('card', 82 + i * 57, 42, 51, 36, 9)),
    times(4, (i) => box('strong', 90 + i * 57, 60, 24, 7)),
    box('card', 82, 88, 128, 98, 11),
    times(7, (i) => {
      const h = [24, 34, 28, 46, 40, 58, 68][i];
      return box(i === 6 ? 'primary' : 'soft', 93 + i * 16, 176 - h, 11, h, 3);
    }),
    box('card', 218, 88, 86, 98, 11),
    times(4, (i) => box('track', 228, 102 + i * 20, 62 - (i % 2) * 14, 6, 3)),
  ),
  'table-01': screen(
    box('strong', 20, 18, 76, 9),
    box('primary', 250, 14, 50, 17, 8.5),
    box('field', 20, 42, 108, 17, 8.5),
    box('field', 134, 42, 42, 17, 8.5),
    box('card', 20, 70, 280, 116, 12),
    times(4, (i) => box('track', 21, 92 + i * 23, 278, 1, 0)),
    box('soft', 21, 116, 278, 22, 0),
    times(5, (i) => box(i === 2 ? 'primary' : 'field', 30, 76 + i * 23, 11, 11, 4)),
    times(5, (i) => box(i ? 'track' : 'strong', 52, 79 + i * 23, 70 - (i % 2) * 16, 6, 3)),
    times(4, (i) => box(i % 2 ? 'warning' : 'success', 158, 101 + i * 23, 30, 8, 4)),
    times(5, (i) => box('track', 246, 79 + i * 23, 40, 6, 3)),
  ),
  'settings-01': screen(
    box('strong', 24, 20, 74, 9),
    box('track', 24, 35, 140, 5, 2.5),
    box('soft', 24, 56, 64, 18, 9),
    times(3, (i) => box('track', 32, 86 + i * 20, 40, 5, 2.5)),
    box('card', 104, 56, 192, 128, 14),
    dot('primary', 118, 70, 26),
    box('field', 154, 74, 60, 17, 8.5),
    box('field', 118, 108, 164, 17, 8.5),
    box('field', 118, 134, 164, 36, 10),
  ),
  'kanban-01': screen(
    times(3, (i) => box('muted', 18 + i * 97, 18, 90, 164, 13)),
    times(3, (i) => box('strong', 28 + i * 97, 29, 40, 7)),
    times(3, (i) =>
      times(3 - i, (j) => [
        box(i === 1 && j === 0 ? 'focus' : 'card', 25 + i * 97, 45 + j * 44, 76, 38, 10),
        box('track', 33 + i * 97, 54 + j * 44, 50, 6, 3),
        box('soft', 33 + i * 97, 67 + j * 44, 26, 9, 4.5),
        dot('primary', 84 + i * 97, 66 + j * 44, 11),
      ]).flat(),
    ).flat(),
  ),
  'pricing-01': screen(
    box('soft', 125, 16, 70, 13, 6.5),
    box('strong', 92, 37, 136, 10),
    box('field', 124, 58, 72, 18, 9),
    box('soft', 127, 61, 33, 12, 6),
    times(3, (i) => box(i === 1 ? 'focus' : 'card', 24 + i * 94, 90, 84, 94, 12)),
    times(3, (i) => box('track', 34 + i * 94, 102, 34, 6, 3)),
    times(3, (i) => box('strong', 34 + i * 94, 118, 44, 11)),
    times(3, (i) => box(i === 1 ? 'primary' : 'field', 34 + i * 94, 154, 64, 18, 9)),
  ),
};
