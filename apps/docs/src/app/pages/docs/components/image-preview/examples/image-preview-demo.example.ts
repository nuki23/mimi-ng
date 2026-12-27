import { ChangeDetectionStrategy, Component } from '@angular/core';
import { type MimiImage, MimiImagePreview } from '@/components/ui/image-preview';

/** Una galería de seis imágenes: cada miniatura abre el visor. */
@Component({
  selector: 'app-image-preview-demo-example',
  imports: [MimiImagePreview],
  template: `<mimi-image-preview class="w-full max-w-md" [images]="photos" />`,
  host: { class: 'flex w-full justify-center' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ImagePreviewDemoExample {
  protected readonly photos: MimiImage[] = [
    { src: '/gallery/atardecer.svg', alt: 'El sol se pone sobre el mar', name: 'Atardecer' },
    { src: '/gallery/montanas.svg', alt: 'Montañas grises con nieve en la cima', name: 'Montañas' },
    { src: '/gallery/bosque.svg', alt: 'Pinos verdes sobre la hierba', name: 'Bosque' },
    {
      src: '/gallery/ciudad.svg',
      alt: 'Edificios con ventanas encendidas de noche',
      name: 'Ciudad',
    },
    { src: '/gallery/desierto.svg', alt: 'Dunas y un cactus bajo el sol', name: 'Desierto' },
    { src: '/gallery/lago.svg', alt: 'Un lago azul entre colinas', name: 'Lago' },
  ];
}
