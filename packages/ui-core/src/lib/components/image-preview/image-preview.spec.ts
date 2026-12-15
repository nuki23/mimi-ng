import { ChangeDetectionStrategy, Component, signal, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MimiDialogService } from '@/components/ui/dialog';
import { MimiImagePreview, type MimiImage } from './image-preview';
import { MIMI_IMAGE_PREVIEW_TEXT_ES, provideMimiImagePreviewText } from './image-preview-texts';

const IMAGES: MimiImage[] = [
  { src: '/a.jpg', alt: 'Un atardecer en la playa', name: 'Atardecer' },
  { src: '/b.jpg', alt: 'Montañas con nieve', thumbnail: '/b-sm.jpg' },
  { src: '/c.jpg', alt: 'Un bosque', name: 'Bosque' },
];

@Component({
  imports: [MimiImagePreview],
  template: `<mimi-image-preview
    [images]="images()"
    class="mi-galeria"
    galleryClass="grid-cols-2"
  />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class Host {
  readonly images = signal(IMAGES);
  readonly preview = viewChild.required(MimiImagePreview);
}

/** El cierre espera la animación (en jsdom no hay) en una microtarea después del render. */
const settle = async (fixture: { whenStable(): Promise<unknown> }) => {
  for (let i = 0; i < 3; i++) {
    await new Promise((r) => setTimeout(r));
    await fixture.whenStable();
  }
};

describe('MimiImagePreview', { timeout: 20_000 }, () => {
  async function setup(es = true) {
    TestBed.configureTestingModule({
      providers: es ? [provideMimiImagePreviewText(MIMI_IMAGE_PREVIEW_TEXT_ES)] : [],
    });
    const fixture = TestBed.createComponent(Host);
    document.body.appendChild(fixture.nativeElement);
    await settle(fixture);
    const root = fixture.nativeElement as HTMLElement;
    const thumbs = () =>
      Array.from(root.querySelectorAll<HTMLButtonElement>('[data-slot="thumbnail"]'));
    const container = () => document.querySelector<HTMLElement>('.cdk-dialog-container');
    const viewer = () => container()?.querySelector<HTMLElement>('[data-slot="viewer"]') ?? null;
    const slot = <T extends HTMLElement = HTMLElement>(name: string) =>
      viewer()!.querySelector<T>(`[data-slot="${name}"]`)!;
    const key = async (k: string, init: KeyboardEventInit = {}) => {
      const event = new KeyboardEvent('keydown', {
        key: k,
        bubbles: true,
        cancelable: true,
        ...init,
      });
      (document.activeElement ?? document.body).dispatchEvent(event);
      await settle(fixture);
      return event;
    };
    const click = async (el: HTMLElement) => {
      el.click();
      await settle(fixture);
    };
    return { fixture, root, thumbs, container, viewer, slot, key, click };
  }

  afterEach(async () => {
    TestBed.inject(MimiDialogService).closeAll();
    await new Promise((r) => setTimeout(r, 30));
    document.querySelectorAll('.cdk-overlay-container').forEach((el) => el.replaceChildren());
    document.body.querySelectorAll('[ng-version]').forEach((el) => el.remove());
  });

  it('la galería: una lista de botones con nombre («Ver …»), la miniatura sin alt propio', async () => {
    const { root, thumbs } = await setup();
    expect(root.querySelector('ul[data-slot="gallery"]')).not.toBeNull();
    expect(root.querySelectorAll('ul[data-slot="gallery"] > li').length).toBe(3);
    expect(thumbs().map((b) => b.getAttribute('aria-label'))).toEqual([
      'Ver Atardecer',
      'Ver Montañas con nieve',
      'Ver Bosque',
    ]);
    expect(thumbs().every((b) => b.type === 'button')).toBe(true);
    const imgs = thumbs().map((b) => b.querySelector('img')!);
    expect(imgs.map((i) => i.getAttribute('alt'))).toEqual(['', '', '']);
    expect(imgs[1].getAttribute('src')).toBe('/b-sm.jpg');
    // Se hunde al presionar, como los demás.
    expect(thumbs()[0].className).toContain('active:scale-(--mimi-press-scale)');
    expect(thumbs()[0].className).toContain('cursor-zoom-in');
  });

  it('acepta class en el componente y galleryClass en la cuadrícula', async () => {
    const { root } = await setup();
    const host = root.querySelector('mimi-image-preview')!;
    expect(host.classList).toContain('mi-galeria');
    const gallery = root.querySelector('[data-slot="gallery"]')!;
    expect(gallery.classList).toContain('grid-cols-2');
    expect(gallery.classList).not.toContain('grid-cols-3');
  });

  it('la miniatura abre el visor: un diálogo con nombre, la imagen con su alt, el contador y el foco en Cerrar', async () => {
    const { thumbs, container, slot, click } = await setup();
    await click(thumbs()[1]);
    expect(container()!.getAttribute('role')).toBe('dialog');
    expect(container()!.getAttribute('aria-modal')).toBe('true');
    expect(container()!.getAttribute('aria-label')).toBe('Visor de imágenes');
    const image = slot<HTMLImageElement>('image');
    expect(image.getAttribute('src')).toBe('/b.jpg');
    expect(image.getAttribute('alt')).toBe('Montañas con nieve');
    expect(slot('counter').textContent!.replace(/\s+/g, ' ').trim()).toBe('2 / 3');
    // En el teléfono, el contador no se parte: se acorta el nombre.
    expect(slot('counter').classList).toContain('whitespace-nowrap');
    expect(slot('counter').classList).toContain('shrink-0');
    expect(document.activeElement).toBe(slot('close'));
    expect(slot('close').getAttribute('aria-label')).toBe('Cerrar');
  });

  it('anterior y siguiente; en los extremos, aria-disabled (el foco no se pierde)', async () => {
    const { thumbs, slot, click } = await setup();
    await click(thumbs()[0]);
    expect(slot('previous').getAttribute('aria-disabled')).toBe('true');
    expect(slot('previous').hasAttribute('disabled')).toBe(false);
    await click(slot('next'));
    await click(slot('next'));
    expect(slot<HTMLImageElement>('image').getAttribute('src')).toBe('/c.jpg');
    expect(slot('next').getAttribute('aria-disabled')).toBe('true');
    // Pulsar en el extremo no hace nada.
    await click(slot('next'));
    expect(slot<HTMLImageElement>('image').getAttribute('src')).toBe('/c.jpg');
    expect(slot('status').textContent!.trim()).toBe('3 de 3, Bosque');
  });

  it('← y → pasan de imagen; con un modificador, no', async () => {
    const { thumbs, slot, key, click } = await setup();
    await click(thumbs()[0]);
    const event = await key('ArrowRight');
    expect(event.defaultPrevented).toBe(true);
    expect(slot<HTMLImageElement>('image').getAttribute('src')).toBe('/b.jpg');
    await key('ArrowLeft');
    expect(slot<HTMLImageElement>('image').getAttribute('src')).toBe('/a.jpg');
    await key('ArrowRight', { altKey: true });
    expect(slot<HTMLImageElement>('image').getAttribute('src')).toBe('/a.jpg');
  });

  it('acercar, alejar y girar cambian la imagen; al pasar de imagen, vuelven a cero', async () => {
    const { thumbs, slot, click } = await setup();
    await click(thumbs()[0]);
    const image = () => slot<HTMLImageElement>('image');
    expect(slot('zoom-out').getAttribute('aria-disabled')).toBe('true');
    await click(slot('zoom-in'));
    await click(slot('rotate'));
    expect(image().style.transform).toBe('scale(1.5) rotate(90deg)');
    for (let i = 0; i < 5; i++) await click(slot('zoom-in'));
    expect(image().style.transform).toBe('scale(3) rotate(90deg)');
    expect(slot('zoom-in').getAttribute('aria-disabled')).toBe('true');
    await click(slot('next'));
    expect(image().style.transform).toBe('scale(1) rotate(0deg)');
    // Descargar es un enlace a la imagen.
    expect(slot<HTMLAnchorElement>('download').getAttribute('href')).toBe('/b.jpg');
    expect(slot('download').hasAttribute('download')).toBe(true);
  });

  it('la tira de miniaturas marca la actual con aria-current y salta a otra', async () => {
    const { thumbs, viewer, slot, click } = await setup();
    await click(thumbs()[0]);
    const strip = () => Array.from(slot('strip').querySelectorAll<HTMLButtonElement>('button'));
    expect(slot('strip').getAttribute('aria-label')).toBe('Imágenes');
    expect(strip().map((b) => b.getAttribute('aria-current'))).toEqual(['true', null, null]);
    await click(strip()[2]);
    expect(viewer()!.querySelector('[data-slot="image"]')!.getAttribute('src')).toBe('/c.jpg');
    expect(strip().map((b) => b.getAttribute('aria-current'))).toEqual([null, null, 'true']);
  });

  it('Escape cierra y el foco vuelve a la miniatura de la imagen que se veía', async () => {
    const { thumbs, container, key, click } = await setup();
    thumbs()[0].focus();
    await click(thumbs()[0]);
    await key('ArrowRight');
    await key('ArrowRight');
    await key('Escape');
    expect(container()).toBeNull();
    expect(document.activeElement).toBe(thumbs()[2]);
  });

  it('Cerrar cierra; sin el texto en español, los nombres van en inglés', async () => {
    const { thumbs, container, slot, click } = await setup(false);
    expect(thumbs()[0].getAttribute('aria-label')).toBe('View Atardecer');
    await click(thumbs()[0]);
    expect(slot('close').getAttribute('aria-label')).toBe('Close');
    expect(container()!.getAttribute('aria-label')).toBe('Image viewer');
    await click(slot('close'));
    expect(container()).toBeNull();
    expect(document.activeElement).toBe(thumbs()[0]);
  });

  it('open(i) desde el código; sin imágenes no abre nada', async () => {
    const { fixture, container, slot } = await setup();
    fixture.componentInstance.preview().open(2);
    await settle(fixture);
    expect(slot<HTMLImageElement>('image').getAttribute('src')).toBe('/c.jpg');
    fixture.componentInstance.preview().close();
    await settle(fixture);
    fixture.componentInstance.images.set([]);
    await settle(fixture);
    fixture.componentInstance.preview().open(0);
    await settle(fixture);
    expect(container()).toBeNull();
  });
});
