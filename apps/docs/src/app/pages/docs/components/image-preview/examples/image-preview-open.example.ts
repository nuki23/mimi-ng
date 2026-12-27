import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MimiButton } from '@/components/ui/button';
import { type MimiImage, MimiImagePreview } from '@/components/ui/image-preview';

/** El visor se abre también desde el código: `open(índice)`. */
@Component({
  selector: 'app-image-preview-open-example',
  imports: [MimiImagePreview, MimiButton],
  template: `
    <div class="flex w-full max-w-md flex-col gap-3">
      <mimi-image-preview #gallery="mimiImagePreview" [images]="photos" />
      <button mimiBtn variant="outline" class="self-start" (click)="gallery.open(0)">
        Ver las {{ photos.length }} fotos
      </button>
    </div>
  `,
  host: { class: 'flex w-full justify-center' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ImagePreviewOpenExample {
  protected readonly photos: MimiImage[] = [
    {
      src: '/gallery/ciudad.svg',
      alt: 'Edificios con ventanas encendidas de noche',
      name: 'Ciudad',
    },
    { src: '/gallery/lago.svg', alt: 'Un lago azul entre colinas', name: 'Lago' },
    { src: '/gallery/desierto.svg', alt: 'Dunas y un cactus bajo el sol', name: 'Desierto' },
  ];
}
