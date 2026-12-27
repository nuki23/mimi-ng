import { ChangeDetectionStrategy, Component } from '@angular/core';
import { type MimiImage, MimiImagePreview } from '@/components/ui/image-preview';

/** Con `galleryClass`: dos columnas más grandes y las esquinas de las tarjetas. */
@Component({
  selector: 'app-image-preview-custom-example',
  imports: [MimiImagePreview],
  template: `
    <mimi-image-preview
      class="w-full max-w-md [--mimi-image-preview-radius:var(--mimi-radius-card)]"
      galleryClass="grid-cols-2 gap-3"
      [images]="photos"
    />
  `,
  host: { class: 'flex w-full justify-center' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ImagePreviewCustomExample {
  protected readonly photos: MimiImage[] = [
    { src: '/gallery/montanas.svg', alt: 'Montañas grises con nieve en la cima', name: 'Montañas' },
    { src: '/gallery/bosque.svg', alt: 'Pinos verdes sobre la hierba', name: 'Bosque' },
  ];
}
