/**
 * Las letras de un tema del sitio: una hoja suelta (`angular.json`, `inject: false`) con sus
 * `@font-face`, servidas por el propio sitio. Se pide una vez, solo con ese tema; mientras llega (o
 * si no llega) se ve la letra del sistema, que es el respaldo del preset.
 */
export function requestThemeFonts(document: Document, theme: string): void {
  if (document.head.querySelector(`link[data-theme-fonts="${theme}"]`)) return;
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = `theme-${theme}.css`;
  link.dataset['themeFonts'] = theme;
  document.head.appendChild(link);
}
