import type { GuidePage } from '../../../guide-page/guide-page.types';
import { ThemeCustomize, ThemeExport, ThemePreview } from './theme-live';

/**
 * Tema (plan 5.2; spec 11), con la plantilla nueva de guía (1.0-20, segunda parte). Los textos,
 * en español (D12); lo interactivo, en `theme-live.ts`.
 */
export const THEME_ES: GuidePage = {
  name: 'Tema',
  layout: 'v2',
  group: 'Empezar',
  lead: 'Cambia el color principal, el radio y la densidad, mira el resultado en componentes reales y copia el CSS o el preset para tu proyecto.',
  intro: [
    {
      kind: 'note',
      text: 'Nada se guarda: al salir de la página, el sitio vuelve a su tema.',
    },
  ],
  sections: [
    {
      id: 'customize',
      title: 'Personalizar',
      blocks: [{ kind: 'live', component: ThemeCustomize, label: 'Color, radio y densidad' }],
    },
    {
      id: 'preview',
      title: 'Vista previa',
      blocks: [{ kind: 'live', component: ThemePreview, label: 'Componentes con el tema' }],
    },
    {
      id: 'export',
      title: 'Exportar',
      blocks: [
        {
          kind: 'text',
          text: 'El preset va en `app.config.ts` con `provideMimiTheme()`; el CSS, en tu `styles.css`, después de `theme-base.css`. Usa uno de los dos.',
        },
        { kind: 'live', component: ThemeExport, label: 'El preset y el CSS del tema' },
      ],
    },
  ],
};
