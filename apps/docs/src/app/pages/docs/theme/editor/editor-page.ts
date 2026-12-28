import { ChangeDetectionStrategy, Component } from '@angular/core';
import { EditorCanvas } from './editor-canvas';
import { EditorPanel } from './editor-panel';
import { EditorState } from './editor-state';
import { injectEditorText } from './editor-text';

/**
 * El editor de temas (1.0-30; spec 10), a todo el ancho: los ajustes a la izquierda y los ejemplos a
 * la derecha. Desde 1024 px los dos llenan el alto de la pantalla y cada uno se desplaza aparte; más
 * angosto, los ajustes van arriba y los ejemplos debajo. `data-components-scope`: sus clases están en
 * `components.css`, que no alcanzan al propio anfitrión.
 */
@Component({
  selector: 'app-editor-page',
  imports: [EditorCanvas, EditorPanel],
  template: `
    <div
      data-page-content
      tabindex="-1"
      class="grid gap-3 p-3 outline-none lg:h-[calc(100dvh_-_61px_-_var(--site-notice-height,0px))] lg:grid-cols-[360px_minmax(0,1fr)] lg:gap-4 lg:p-4"
    >
      <aside
        [attr.aria-label]="t.panel"
        class="flex min-h-0 min-w-0 overflow-clip rounded-card border bg-card shadow-card"
      >
        <app-editor-panel class="min-w-0 flex-1" />
      </aside>
      <section
        [attr.aria-label]="t.canvas"
        class="h-[640px] min-h-0 min-w-0 rounded-card border lg:h-auto"
      >
        <app-editor-canvas class="h-full rounded-[inherit]" />
      </section>
    </div>
  `,
  providers: [EditorState],
  host: { 'data-components-scope': '', style: 'display: block' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EditorPage {
  protected readonly t = injectEditorText();
}
