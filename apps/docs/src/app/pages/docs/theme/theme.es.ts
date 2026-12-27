import type { GuidePage } from '../../../guide-page/guide-page.types';
import { ThemeGallery } from './theme-gallery';
import { ThemeCustomize, ThemeExport, ThemePreview } from './theme-live';

const NUBE_CODE = `import { provideMimiTheme } from '@/components/ui/theme';
import { MIMI_THEME_NUBE } from '@/components/ui/theme/nube';

export const appConfig: ApplicationConfig = {
  providers: [provideMimiTheme(MIMI_THEME_NUBE)],
};`;

/**
 * Tema (plan 5.2; spec 11), con la plantilla nueva de guía (1.0-20, segunda parte). Los textos,
 * en español (D12); lo interactivo, en `theme-gallery.ts` (los seis temas) y `theme-live.ts`.
 */
export const THEME_ES: GuidePage = {
  name: 'Tema',
  group: 'Empezar',
  lead: 'Elige uno de los seis temas o cambia el color principal, el radio y la densidad, mira el resultado en componentes reales y llévatelo a tu proyecto.',
  sections: [
    {
      id: 'themes',
      title: 'Los temas de Mimi',
      blocks: [
        {
          kind: 'text',
          text: '«Usar» cambia el tema de este sitio, como el menú Tema de la cabecera. En tu proyecto, Mimi ya viene puesto; los demás se agregan con su comando.',
        },
        {
          kind: 'live',
          component: ThemeGallery,
          label: 'Los seis temas',
          markdown: [
            {
              kind: 'table',
              table: {
                label: 'Los temas de Mimi, cómo se ve cada uno y su comando',
                columns: ['Tema', 'Cómo es', 'Comando'],
                rows: [
                  ['Mimi', 'Luz que sigue al mouse y píldoras', 'Ya viene puesto'],
                  [
                    'Mono',
                    'Mimi sin color: la luz y el movimiento siguen',
                    '`ng g mimi-theme mono`',
                  ],
                  ['Simple', 'Plano, sin efectos', '`ng g mimi-theme simple`'],
                  ['Nube', 'Sombras de color; los botones se elevan', '`ng g mimi-theme nube`'],
                  ['Tinta', 'Papel y líneas; nada se mueve', '`ng g mimi-theme tinta`'],
                  ['Pop', 'Borde negro, sombra dura y color', '`ng g mimi-theme pop`'],
                ],
              },
            },
          ],
        },
        {
          kind: 'text',
          text: 'El comando copia el tema en `components/ui/theme/` (Mono y Simple ya vienen ahí) y te dice qué poner en `app.config.ts`. Por ejemplo, Nube:',
        },
        {
          kind: 'code',
          lang: 'angular-ts',
          label: 'app.config.ts',
          code: NUBE_CODE,
        },
        {
          kind: 'text',
          text: 'Nube, Tinta y Pop tienen sus propias letras. Mimi no las instala: el comando te dice cuáles son y cómo agregarlas. Sin ellas se ve la letra del sistema. Si prefieres el `.css`, impórtalo después de `theme-base.css` en lugar de usar `provideMimiTheme()`.',
        },
      ],
    },
    {
      id: 'customize',
      title: 'Personalizar',
      blocks: [
        {
          kind: 'note',
          text: 'Lo que cambies aquí no se guarda: al salir de la página, el sitio vuelve a su tema.',
        },
        { kind: 'live', component: ThemeCustomize, label: 'Color, radio y densidad' },
      ],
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
