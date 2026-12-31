import type { GuidePage } from '../../../guide-page/guide-page.types';
import { ThemeCreate } from './theme-create';
import { ThemeGallery } from './theme-gallery';

const NUBE_CODE = `// app.config.ts
import type { ApplicationConfig } from '@angular/core';
import { provideMimiTheme } from '@/components/ui/theme';
import { MIMI_THEME_NUBE } from '@/components/ui/theme/nube';

export const appConfig: ApplicationConfig = {
  providers: [provideMimiTheme(MIMI_THEME_NUBE)],
};`;

const LIVE_CODE = `import { Component, DOCUMENT, inject } from '@angular/core';
import { MimiButton } from '@/components/ui/button';
import { applyMimiTheme } from '@/components/ui/theme';
import { MIMI_THEME_NUBE } from '@/components/ui/theme/nube';

@Component({
  selector: 'app-theme-menu',
  imports: [MimiButton],
  template: \`
    <button mimiBtn (click)="nube()">Nube</button>
    <button mimiBtn variant="outline" (click)="mimi()">Mimi</button>
  \`,
})
export class ThemeMenu {
  private readonly document = inject(DOCUMENT);

  nube() {
    applyMimiTheme(this.document, MIMI_THEME_NUBE);
  }

  /** Sin preset vuelve el tema por defecto. */
  mimi() {
    applyMimiTheme(this.document, null);
  }
}`;

/**
 * Tema (plan 5.2; spec 11), con la plantilla nueva de guía (1.0-20, segunda parte). Los textos,
 * en español (D12); lo interactivo, en `theme-gallery.ts` (los seis temas) y `theme-create.ts` (el botón
 * al editor).
 */
export const THEME_ES: GuidePage = {
  name: 'Tema',
  group: 'Empezar',
  lead: 'Elige uno de los seis temas de Mimi, o crea el tuyo en el editor: míralo en componentes reales y llévatelo a tu proyecto.',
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
          text: 'Nube, Tinta y Pop tienen sus propias letras. Mimi no las instala: el comando te dice cuáles son y cómo agregarlas. Sin ellas se ve la letra del sistema. Si prefieres un `.css`, bájalo de esta página («Descargar .css», en cada tema; el comando no lo crea) e impórtalo después de `theme-base.css` en lugar de usar `provideMimiTheme()`.',
        },
      ],
    },
    {
      id: 'create',
      title: 'Crea el tuyo',
      blocks: [
        {
          kind: 'text',
          text: 'El editor parte de uno de los seis temas: cambias lo que quieras, lo ves en componentes reales y copias solo lo que cambió. No toca el tema de este sitio.',
        },
        {
          kind: 'live',
          component: ThemeCreate,
          label: 'El editor de temas',
          markdown: [
            {
              kind: 'links',
              label: 'Editor',
              links: [{ label: 'Abrir el editor de temas', path: '/docs/theme/editor' }],
            },
          ],
        },
        {
          kind: 'text',
          text: 'El preset va en `app.config.ts` con `provideMimiTheme()`; el CSS, en tu `styles.css`, después de `theme-base.css`. Usa uno de los dos.',
        },
      ],
    },
    {
      id: 'live-change',
      title: 'Cambiar de tema en vivo',
      blocks: [
        {
          kind: 'text',
          text: 'Para un menú de temas en tu app, llama a `applyMimiTheme()` con el preset: reemplaza al que puso `provideMimiTheme()`, sin recargar. No guarda la elección: guárdala tú y vuelve a aplicarla al arrancar.',
        },
        { kind: 'code', code: LIVE_CODE, lang: 'angular-ts', label: 'theme-menu.ts' },
        {
          kind: 'text',
          text: 'Si tu política de contenido (CSP) pide un `nonce`, pásalo como tercer argumento: `inject(CSP_NONCE)`. El modo oscuro es aparte: la clase `dark` ([Personalización](/docs/customization)).',
        },
      ],
    },
  ],
};
