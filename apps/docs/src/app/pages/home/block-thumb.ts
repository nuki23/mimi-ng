import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { BLOCK_THUMBS } from '../../doc-page/block-thumbs';
import { ThumbDrawing } from '../../doc-page/thumb';

/**
 * La miniatura de un Block en la portada: la misma de la lista de Blocks. En su propio archivo:
 * los dibujos se descargan al llegar a la sección.
 */
@Component({
  selector: 'app-home-block-thumb',
  imports: [ThumbDrawing],
  template: `<svg class="block w-full" [appThumb]="thumb()"></svg>`,
  host: { class: 'block' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeBlockThumb {
  /** El id del Block (`login-01`). */
  readonly block = input.required<string>();

  protected readonly thumb = computed(() => BLOCK_THUMBS[this.block()]);
}
