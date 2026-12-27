import { forcedRules } from '../../../states/state-forcer';

/**
 * Pinta como si tuviera el foco lo que lleva `data-force="focus"`, con las reglas reales de los
 * componentes (como la página «Estados»; aquí solo las del foco). Devuelve cómo quitarlo.
 */
export function showForcedFocus(document: Document): () => void {
  const style = document.createElement('style');
  style.textContent = forcedRules(document.styleSheets)
    .filter((rule) => rule.includes('~="focus"') && !/~="(hover|active)"/.test(rule))
    .join('\n');
  document.head.append(style);
  return () => style.remove();
}
