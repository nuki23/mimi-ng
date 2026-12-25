import { DOCUMENT, type Signal, inject, signal } from '@angular/core';
import { COMPONENTS_STYLES_WAIT_MS, afterComponentsStyles } from './components-styles';

/**
 * `true` cuando `components.css` está (o no llegó a tiempo). La usan las piezas de la portada hechas
 * con componentes que no están en el CSS global: se pintan entonces, dentro de
 * `data-components-scope`. En archivo propio, para que no entre en `main`.
 */
export function injectComponentsStyled(): Signal<boolean> {
  const styled = signal(false);
  afterComponentsStyles(inject(DOCUMENT), inject(COMPONENTS_STYLES_WAIT_MS), () =>
    styled.set(true),
  );
  return styled.asReadonly();
}
