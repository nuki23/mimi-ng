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

  describe('moverse con zoom', () => {
    /** El marco mide 300 × 400 y la imagen 300 × 200 (jsdom no mide nada). */
    async function zoomSetup() {
      const base = await setup();
      await base.click(base.thumbs()[0]);
      const frame = () => base.slot('frame');
      const image = () => base.slot<HTMLImageElement>('image');
      const measure = () => {
        Object.defineProperty(frame(), 'clientWidth', { value: 300, configurable: true });
        Object.defineProperty(frame(), 'clientHeight', { value: 400, configurable: true });
        Object.defineProperty(image(), 'offsetWidth', { value: 300, configurable: true });
        Object.defineProperty(image(), 'offsetHeight', { value: 200, configurable: true });
        frame().getBoundingClientRect = () => new DOMRect(0, 0, 300, 400);
      };
      measure();
      const pointer = async (type: string, x: number, y: number, init: PointerEventInit = {}) => {
        frame().dispatchEvent(
          new PointerEvent(type, {
            bubbles: true,
            cancelable: true,
            pointerId: 1,
            pointerType: 'touch',
            button: 0,
            clientX: x,
            clientY: y,
            ...init,
          }),
        );
        await settle(base.fixture);
      };
      const tap = async (x: number, y: number) => {
        await pointer('pointerdown', x, y);
        await pointer('pointerup', x, y);
      };
      /** El desplazamiento de la imagen, en píxeles. */
      const pan = () => image().style.translate || '0px 0px';
      const scale = () => Number(/scale\(([\d.]+)\)/.exec(image().style.transform)![1]);
      return { ...base, frame, image, pointer, tap, pan, scale };
    }

    it('arrastrar mueve la imagen, sin pasarse de sus bordes; sin zoom, no la mueve', async () => {
      const { slot, click, pointer, pan, frame } = await zoomSetup();
      await pointer('pointerdown', 150, 200);
      await pointer('pointermove', 100, 200);
      await pointer('pointerup', 100, 200);
      expect(pan()).toBe('0px 0px');

      await click(slot('zoom-in'));
      await click(slot('zoom-in')); // 2×: 600 × 400 en un marco de 300 × 400.
      await pointer('pointerdown', 150, 200);
      await pointer('pointermove', 100, 180);
      expect(frame().hasAttribute('data-dragging')).toBe(true);
      // A lo ancho sobran 150 px por lado; a lo alto cabe justa: no se mueve.
      expect(pan()).toBe('-50px 0px');
      await pointer('pointermove', -900, 180);
      expect(pan()).toBe('-150px 0px');
      await pointer('pointerup', -900, 180);
      expect(frame().hasAttribute('data-dragging')).toBe(false);
      // Sin el dedo, ya no se mueve.
      await pointer('pointermove', 0, 0);
      expect(pan()).toBe('-150px 0px');
    });

    it('doble toque acerca en ese punto; otra vez, vuelve al tamaño normal y al centro', async () => {
      const { tap, pan, scale } = await zoomSetup();
      await tap(200, 200);
      expect(scale()).toBe(1);
      await tap(200, 200);
      expect(scale()).toBe(2);
      // El punto tocado, a 50 px del centro, sigue debajo del dedo: 50 − 50 × 2.
      expect(pan()).toBe('-50px 0px');
      await tap(200, 200);
      await tap(200, 200);
      expect(scale()).toBe(1);
      expect(pan()).toBe('0px 0px');
    });

    it('un arrastre no cuenta como toque, ni dos toques lejos uno del otro', async () => {
      const { pointer, tap, scale } = await zoomSetup();
      await tap(100, 100);
      await tap(250, 300);
      expect(scale()).toBe(1);
      await pointer('pointerdown', 250, 300);
      await pointer('pointermove', 200, 300);
      await pointer('pointerup', 250, 300);
      expect(scale()).toBe(1);
    });

    it('pellizcar hace zoom alrededor de los dedos, entre 1 y 3', async () => {
      const { pointer, pan, scale, frame } = await zoomSetup();
      // El navegador no hace zoom a la página con el gesto.
      expect(frame().classList).toContain('touch-none');
      await pointer('pointerdown', 200, 200, { pointerId: 1 });
      await pointer('pointerdown', 240, 200, { pointerId: 2 });
      await pointer('pointermove', 180, 200, { pointerId: 1 });
      await pointer('pointermove', 260, 200, { pointerId: 2 });
      expect(scale()).toBeCloseTo(2);
      // El centro de los dedos (220) queda donde estaba: 70 − 70 × 2.
      const [x] = pan().split(' ').map(parseFloat);
      expect(x).toBeCloseTo(-70);
      await pointer('pointermove', 900, 200, { pointerId: 2 });
      expect(scale()).toBe(3);
      await pointer('pointermove', 181, 200, { pointerId: 2 });
      expect(scale()).toBe(1);
      expect(pan()).toBe('0px 0px');
      await pointer('pointerup', 180, 200, { pointerId: 1 });
      await pointer('pointerup', 181, 200, { pointerId: 2 });
      // Levantar los dos dedos no es un doble toque.
      expect(scale()).toBe(1);
    });

    it('teclado: con zoom, las flechas mueven la imagen; «0» vuelve al tamaño normal', async () => {
      const { slot, click, key, pan, scale, image } = await zoomSetup();
      await click(slot('zoom-in'));
      await click(slot('zoom-in'));
      const event = await key('ArrowRight');
      expect(event.defaultPrevented).toBe(true);
      // La flecha derecha enseña lo que hay a la derecha, y no pasa de imagen.
      expect(pan()).toBe('-60px 0px');
      expect(image().getAttribute('src')).toBe('/a.jpg');
      for (let i = 0; i < 4; i++) await key('ArrowRight');
      expect(pan()).toBe('-150px 0px');
      await key('ArrowLeft');
      expect(pan()).toBe('-90px 0px');
      await click(slot('zoom-in')); // 2,5×: a lo alto sobran 50 px por lado.
      await key('ArrowDown');
      expect(pan().split(' ')[1]).toBe('-50px');
      await key('ArrowUp');
      expect(pan().split(' ')[1]).toBe('10px');
      await key('0');
      expect(scale()).toBe(1);
      expect(pan()).toBe('0px 0px');
      // Sin zoom, otra vez pasan de imagen; arriba y abajo no hacen nada.
      expect((await key('ArrowDown')).defaultPrevented).toBe(false);
      await key('ArrowRight');
      expect(image().getAttribute('src')).toBe('/b.jpg');
    });

    it('girar, quitar el zoom o pasar de imagen vuelve al centro', async () => {
      const { slot, click, key, pan, scale } = await zoomSetup();
      const away = async () => {
        await click(slot('zoom-in'));
        await click(slot('zoom-in'));
        await key('ArrowRight');
        expect(pan()).toBe('-60px 0px');
      };
      await away();
      await click(slot('rotate'));
      expect(pan()).toBe('0px 0px');
      await key('0');
      for (let i = 0; i < 3; i++) await click(slot('rotate'));
      await away();
      await click(slot('zoom-out'));
      await click(slot('zoom-out'));
      expect(scale()).toBe(1);
      expect(pan()).toBe('0px 0px');
      await away();
      await click(slot('next'));
      expect(scale()).toBe(1);
      expect(pan()).toBe('0px 0px');
    });

    it('sin animación al arrastrar ni con movimiento reducido', async () => {
      const { slot, click, pointer, image } = await zoomSetup();
      expect(image().className).toContain('motion-reduce:transition-none');
      await click(slot('zoom-in'));
      expect(image().classList).not.toContain('transition-none');
      await pointer('pointerdown', 150, 200);
      await pointer('pointermove', 140, 200);
      expect(image().classList).toContain('transition-none');
    });

    it('la ayuda del teclado describe los botones del zoom, y el cambio se anuncia', async () => {
      const { slot, click, viewer } = await zoomSetup();
      for (const name of ['zoom-in', 'zoom-out']) {
        const id = slot(name).getAttribute('aria-describedby');
        expect(viewer()!.querySelector(`#${id}`)!.textContent!.trim()).toBe(
          'Con zoom, las flechas mueven la imagen y 0 vuelve al tamaño normal.',
        );
      }
      await click(slot('zoom-in'));
      expect(slot('status').textContent!.trim()).toBe('150 %');
    });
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

  it('la tira lleva a la vista la miniatura actual al pasar de imagen (M.45)', async () => {
    const { thumbs, slot, click } = await setup();
    await click(thumbs()[0]);
    const strip = slot('strip');
    const buttons = Array.from(strip.querySelectorAll('button'));
    // jsdom no mide: una tira de 100 px con las miniaturas cada 48.
    Object.defineProperty(strip, 'clientWidth', { value: 100 });
    strip.getBoundingClientRect = () => ({ left: 0, right: 100 }) as DOMRect;
    buttons.forEach((button, i) => {
      button.getBoundingClientRect = () =>
        ({ left: i * 48 - strip.scrollLeft, right: i * 48 + 40 - strip.scrollLeft }) as DOMRect;
    });
    await click(slot('next'));
    expect(strip.scrollLeft).toBe(0);
    await click(slot('next'));
    const box = buttons[2].getBoundingClientRect();
    expect(box.right).toBeLessThanOrEqual(100);
    expect(box.left).toBeGreaterThanOrEqual(0);
  });

  it('un clic en un hueco del visor no deja sin teclado: el visor toma el foco (M.45)', async () => {
    const { thumbs, viewer, slot, key, click } = await setup();
    await click(thumbs()[0]);
    expect(viewer()!.getAttribute('tabindex')).toBe('-1');
    viewer()!.focus();
    await key('ArrowRight');
    expect(slot('counter').textContent!.trim()).toBe('2 / 3');
  });

  it('abierto desde otro botón, el foco vuelve a ese botón (M.49)', async () => {
    const { fixture, container, key } = await setup();
    const button = document.createElement('button');
    document.body.appendChild(button);
    button.focus();
    fixture.componentInstance.preview().open(1);
    await settle(fixture);
    await key('ArrowRight');
    await key('Escape');
    expect(container()).toBeNull();
    expect(document.activeElement).toBe(button);
    button.remove();
  });

  it('si nadie tenía el foco (Safari no enfoca al hacer clic), vuelve a la miniatura que se abrió', async () => {
    const { thumbs, key, click } = await setup();
    (document.activeElement as HTMLElement | null)?.blur();
    await click(thumbs()[1]);
    await key('ArrowRight');
    await key('Escape');
    expect(document.activeElement).toBe(thumbs()[1]);
  });

  it('Escape cierra y el foco vuelve a la miniatura que lo abrió (M.49)', async () => {
    const { thumbs, container, key, click } = await setup();
    thumbs()[0].focus();
    await click(thumbs()[0]);
    await key('ArrowRight');
    await key('ArrowRight');
    await key('Escape');
    expect(container()).toBeNull();
    expect(document.activeElement).toBe(thumbs()[0]);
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
