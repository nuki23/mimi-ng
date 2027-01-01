import {
  choicePressStyles,
  fieldBoxStyles,
  fieldNativeStyles,
  fieldTriggerBoxStyles,
  fieldTriggerStyles,
} from '@/components/ui/utils/field-styles';

/**
 * Profundidad B al hacer clic (decidida por el usuario el 13/11/2026; sustituye a la A del
 * 12/11/2026): TODOS los controles se hunden y les crece el halo, como a Button, también los de
 * escribir. Con «reducir movimiento», nada se hunde: el tema pone `--mimi-press-scale` y `-sm` a 1,
 * así que ningún hundimiento puede usar una escala fija (`press-scale.spec.ts`).
 *
 * Aquí, las piezas comunes. Que cada control las lleve puestas: `rendered-styles.spec.ts`. Que se
 * hundan de verdad, y no con el movimiento reducido: `e2e/gestures.spec.ts`.
 */

// `active:` o, en la caja del Select (el botón está dentro), `has-[[role=combobox]:active]:`.
const DEPTH_SINK =
  /active\]?:scale-(\(--mimi-press-scale(-sm)?\)|\[var\(--mimi-press-scale-field,var\(--mimi-press-scale\)\)\])/;
const DEPTH_HALO =
  /active\]?:ring-\[length:var\((--mimi-input-focus-ring-width,var\()?--mimi-focus-ring-width,3px\)\)?\]/;

const FIELD_PIECES = {
  fieldBoxStyles,
  fieldNativeStyles,
  fieldTriggerStyles,
  fieldTriggerBoxStyles,
  choicePressStyles,
};

describe('Profundidad B al hacer clic', () => {
  it('todas las piezas de campo se hunden y les crece el halo, también las de escribir', () => {
    for (const [name, classes] of Object.entries(FIELD_PIECES)) {
      expect(classes, name).toMatch(DEPTH_SINK);
      expect(classes, name).toMatch(DEPTH_HALO);
    }
    // Las de escribir llevan la escala de los campos (no la pequeña de Checkbox y Switch).
    for (const classes of [fieldBoxStyles, fieldNativeStyles]) {
      expect(classes).toContain(
        'active:scale-[var(--mimi-press-scale-field,var(--mimi-press-scale))]',
      );
      // La transición anima `scale` (spec 6.6): sin ella, el hundimiento sería un salto.
      expect(classes).toContain('mimi-transition');
    }
  });

  it('en solo lectura y deshabilitado no hay clic', () => {
    expect(fieldTriggerStyles).toContain('not-disabled:not-data-[readonly]:active:');
    expect(fieldBoxStyles).toContain('not-data-[disabled]:not-data-[readonly]:active:scale');
    expect(fieldNativeStyles).toContain('not-disabled:not-[[readonly]]:active:scale');
    expect(choicePressStyles).toContain('not-disabled:not-aria-readonly:active:');
  });
});
