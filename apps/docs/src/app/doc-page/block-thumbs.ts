/**
 * Las miniaturas de los Blocks (diseño del 24/12/2026, `Blocks.dc.html`): las de su lista y las de
 * la portada. Aparte de las de los componentes (`catalog-thumbs.ts`) para que la portada no cargue
 * esas.
 */
import { box, dot, times, type Shape, type Thumb } from './thumb';

// ── 320 × 200 ────────────────────────────────────────────────────────────────────────────

const screen = (...shapes: readonly (Shape | readonly Shape[])[]): Thumb => ({
  size: [320, 200],
  shapes: shapes.flat(),
});

/** Un formulario: la marca, el título y `n` campos con su botón. */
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
