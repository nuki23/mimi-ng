import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  DestroyRef,
  ElementRef,
  Injector,
  type TemplateRef,
  afterRenderEffect,
  computed,
  inject,
  input,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';
import { MimiDialogService, type MimiDialogRef } from '@/components/ui/dialog';
import { cn } from '@/components/ui/utils/cn';
import { buttonFocusOutsideStyles } from '@/components/ui/utils/control-styles';
import { pickedForcedStyles } from '@/components/ui/utils/picked';
import { MimiSized } from '@/components/ui/utils/size';
import { MIMI_IMAGE_PREVIEW_TEXT } from './image-preview-texts';

/** Una imagen de la galería. */
export interface MimiImage {
  /** La imagen grande, la del visor. */
  src: string;
  /** El texto alternativo: lo que se ve en la imagen. */
  alt: string;
  /** La miniatura (por defecto, `src`). */
  thumbnail?: string;
  /** Un nombre corto, para el visor y el botón de la miniatura (por defecto, `alt`). */
  name?: string;
}

const ZOOM_MIN = 1;
const ZOOM_MAX = 3;
const ZOOM_STEP = 0.5;
/** El zoom del doble toque y del doble clic. */
const ZOOM_TAP = 2;
/** Cuánto mueve cada flecha la imagen con zoom, en píxeles. */
const PAN_STEP = 60;
/** Dos toques son un doble toque si van seguidos (ms) y cerca (px). */
const TAP_TIME = { mouse: 500, touch: 300 };
const TAP_SLOP = 24;
/** Desde cuántos píxeles un toque ya es un arrastre. */
const DRAG_SLOP = 6;

/** Un punto del visor, en píxeles. */
interface Point {
  x: number;
  y: number;
}

const CENTER: Point = { x: 0, y: 0 };
/** Cada flecha enseña lo que hay de ese lado: la imagen va al contrario (también en RTL). */
const PAN_KEYS: Partial<Record<string, Point>> = {
  ArrowRight: { x: -PAN_STEP, y: 0 },
  ArrowLeft: { x: PAN_STEP, y: 0 },
  ArrowDown: { x: 0, y: -PAN_STEP },
  ArrowUp: { x: 0, y: PAN_STEP },
};

const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);

let nextId = 0;

const THUMB =
  'group/thumb relative block aspect-[4/3] cursor-zoom-in overflow-hidden rounded-[var(--mimi-image-preview-radius,var(--mimi-image-preview-thumb,calc(var(--mimi-radius)_-_2px)))] border-0 bg-muted p-0 mimi-transition active:scale-(--mimi-press-scale)';
/** El vidrio y el borde de lo que flota sobre la imagen; en «Simple» no hay barra. */
const GLASS =
  'border-[length:var(--mimi-rim-width,0px)] border-[color:var(--mimi-rim,transparent)] [backdrop-filter:var(--mimi-panel-filter,none)]';
/** Una barra de vidrio: las herramientas van juntas, y cada flecha, en la suya. */
const BAR = cn(
  GLASS,
  'inline-flex max-w-full shrink-0 flex-wrap items-center gap-[var(--mimi-image-preview-gap,0.5rem)] rounded-[var(--mimi-radius-full,9999px)] bg-[color:var(--mimi-panel-glass,transparent)] p-[var(--mimi-image-preview-bar-p,0px)] shadow-[shadow:var(--mimi-float-shadow,0_0_transparent)] pointer-coarse:gap-[max(var(--mimi-image-preview-gap,0.5rem),6px)]',
);
/** El nombre y el contador, en su propia cápsula, del alto de la barra. */
const TITLE = cn(
  GLASS,
  'm-0 flex min-h-[var(--mimi-group-h,0px)] max-w-full min-w-0 items-center gap-2 rounded-[var(--mimi-radius-full,9999px)] bg-[color:var(--mimi-panel-glass,var(--mimi-popover))] px-[var(--mimi-image-preview-px,0.75rem)] py-1.5 text-[length:var(--mimi-row-text,0.875rem)] leading-5 shadow-[shadow:var(--mimi-float-shadow,var(--mimi-shadow-popover))]',
);
/** Los botones redondos del visor: 10 px menos que su barra (como mucho, 40 px). */
const TOOL =
  'relative mimi-touch-y inline-flex size-[var(--mimi-image-preview-tool,min(var(--mimi-group-piece-h,36px),40px))] shrink-0 cursor-pointer items-center justify-center rounded-[var(--mimi-radius-full,9999px)] border-0 bg-[color:var(--mimi-image-preview-disc,var(--mimi-popover))] text-popover-foreground shadow-[shadow:var(--mimi-image-preview-disc-shadow,var(--mimi-shadow-popover))] mimi-transition hover:bg-[color:var(--mimi-highlight-bg,var(--mimi-accent))] active:scale-(--mimi-press-scale-sm) aria-disabled:cursor-not-allowed aria-disabled:opacity-[var(--mimi-disabled-opacity,0.5)] aria-disabled:hover:bg-[color:var(--mimi-image-preview-disc,var(--mimi-popover))] aria-disabled:active:scale-100 [&_svg]:size-[min(calc(var(--mimi-group-piece-h,36px)*0.667),18px)]';
/**
 * El foco de los botones del visor, dentro: sobre su superficie y no sobre el fondo oscurecido. En
 * uno deshabilitado se atenúa el ícono y no el botón, que se llevaría el anillo.
 */
const TOOL_FOCUS =
  'focus-visible:-outline-offset-4 aria-disabled:focus-visible:opacity-100 aria-disabled:focus-visible:[&>*]:opacity-[var(--mimi-disabled-opacity,0.5)]';
/** La tira: una caja de vidrio en paralelo a sus miniaturas. */
const STRIP = cn(
  GLASS,
  'mx-auto my-0 flex max-w-full shrink-0 list-none gap-[var(--mimi-image-preview-strip-gap,0.5rem)] overflow-x-auto rounded-[var(--mimi-image-preview-strip,0px)] bg-[color:var(--mimi-panel-glass,transparent)] p-[var(--mimi-image-preview-strip-p,0.25rem)] shadow-[shadow:var(--mimi-float-shadow,0_0_transparent)]',
);
/**
 * Las miniaturas del visor. En «Mimi», la actual lleva el anillo violeta separado 2 px. En «Simple»
 * (40 × 28 px), la actual y la del foco llevan alrededor una banda de la superficie y, junto a ella,
 * una línea que contrasta (su borde o el anillo). Las dos se distinguen sobre cualquier imagen.
 */
const STRIP_THUMB =
  'h-[var(--mimi-image-preview-strip-h,1.75rem)] w-[var(--mimi-image-preview-strip-w,2.5rem)] shrink-0 cursor-pointer overflow-hidden rounded-[var(--mimi-image-preview-thumb,var(--mimi-radius-sm))] border-[length:var(--mimi-image-preview-strip-line,calc(var(--mimi-border-width,1px)*2))] border-transparent p-0 opacity-[var(--mimi-image-preview-strip-opacity,0.6)] ring-popover mimi-transition hover:opacity-100 focus-visible:opacity-100 focus-visible:ring-[length:var(--mimi-image-preview-strip-line,calc(var(--mimi-focus-ring-width,3px)_+_1px))] focus-visible:outline-offset-[var(--mimi-picked-focus,0px)] aria-[current=true]:border-popover-foreground aria-[current=true]:opacity-100 aria-[current=true]:ring-[length:var(--mimi-image-preview-strip-line,calc(var(--mimi-focus-ring-width,3px)_+_1px))]';
const STRIP_CURRENT = cn(
  'shadow-[shadow:var(--mimi-picked-ring,0_0_transparent)]',
  pickedForcedStyles,
);

/**
 * Image Preview: una galería de miniaturas que abre un visor sobre Dialog.
 *
 * ```html
 * <mimi-image-preview [images]="fotos" />
 * ```
 *
 * Cada miniatura es un botón («Ver <nombre>»). El visor tiene el nombre y el contador, acercar,
 * alejar, girar, descargar y cerrar, «Anterior» y «Siguiente» (también ← y →) y la tira de
 * miniaturas. Lo demás es de Dialog: Escape cierra, el foco queda atrapado, el fondo se
 * oscurece con desenfoque y las animaciones son las suyas. Al cerrar, el foco vuelve a quien lo
 * abrió: la miniatura o tu botón.
 *
 * Zoom: los botones, doble toque o doble clic (acerca en ese punto; otra vez, vuelve) o pellizcar.
 * Con zoom, la imagen se arrastra y las flechas la mueven, sin pasarse de sus bordes; «0» vuelve
 * al tamaño normal.
 */
@Component({
  selector: 'mimi-image-preview',
  exportAs: 'mimiImagePreview',
  hostDirectives: [MimiSized],
  template: `
    <ul data-slot="gallery" [class]="galleryClasses()">
      @for (image of images(); track image.src; let i = $index) {
        <li class="contents">
          <button
            #thumb
            type="button"
            data-slot="thumbnail"
            [class]="thumbClasses"
            [attr.aria-label]="text.view(name(image))"
            (click)="open(i)"
          >
            <img
              [src]="image.thumbnail ?? image.src"
              alt=""
              loading="lazy"
              class="size-full object-cover mimi-transition group-hover/thumb:scale-105 motion-reduce:group-hover/thumb:scale-100"
            />
          </button>
        </li>
      }
    </ul>

    <ng-template #viewer>
      <!-- tabindex -1: un clic en un hueco deja el foco aquí, y las flechas siguen funcionando. -->
      <div
        data-slot="viewer"
        [attr.data-size]="sized.effective()"
        tabindex="-1"
        class="flex h-full min-h-0 flex-col gap-3 p-3 text-popover-foreground outline-none"
        (keydown)="onKeydown($event)"
      >
        @if (current(); as image) {
          <!-- La píldora mide lo que su nombre (como mucho, la barra): si no cabe al lado de las
               herramientas, estas pasan a otra fila antes de cortarlo. Solo se corta si no cabe
               ni en una fila propia; el contador no se encoge. -->
          <div data-slot="toolbar" class="flex flex-wrap items-center gap-x-3 gap-y-2">
            <p data-slot="title" [class]="titleClasses">
              <span class="truncate font-medium">{{ name(image) }}</span>
              <span
                data-slot="counter"
                class="shrink-0 font-mono text-xs whitespace-nowrap text-muted-foreground tabular-nums"
              >
                {{ index() + 1 }} / {{ images().length }}
              </span>
            </p>
            <div role="group" [attr.aria-label]="text.viewer" class="ms-auto" [class]="barClasses">
              <button
                type="button"
                data-slot="zoom-out"
                [class]="toolClasses"
                [attr.aria-label]="text.zoomOut"
                [attr.aria-describedby]="text.zoomHelp ? helpId : null"
                [attr.aria-disabled]="zoom() <= zoomMin || null"
                (click)="zoomBy(-1)"
              >
                <!-- Lucide zoom-out (ISC) -->
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.35-4.35M8 11h6" />
                </svg>
              </button>
              <button
                type="button"
                data-slot="zoom-in"
                [class]="toolClasses"
                [attr.aria-label]="text.zoomIn"
                [attr.aria-describedby]="text.zoomHelp ? helpId : null"
                [attr.aria-disabled]="zoom() >= zoomMax || null"
                (click)="zoomBy(1)"
              >
                <!-- Lucide zoom-in (ISC) -->
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.35-4.35M11 8v6M8 11h6" />
                </svg>
              </button>
              <button
                type="button"
                data-slot="rotate"
                [class]="toolClasses"
                [attr.aria-label]="text.rotate"
                (click)="rotate()"
              >
                <!-- Lucide rotate-cw (ISC) -->
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" />
                  <path d="M21 3v5h-5" />
                </svg>
              </button>
              <a
                data-slot="download"
                [class]="toolClasses"
                [attr.aria-label]="text.download"
                [href]="image.src"
                [attr.target]="external() ? '_blank' : null"
                [attr.rel]="external() ? 'noopener noreferrer' : null"
                download
              >
                <!-- Lucide download (ISC) -->
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <path d="m7 10 5 5 5-5M12 15V3" />
                </svg>
              </a>
              <!-- Aparta «Cerrar» de lo demás; en «Simple» no se ve. -->
              <span
                aria-hidden="true"
                class="mx-1 h-5 w-px bg-[color:var(--mimi-rim,var(--mimi-border))] [display:var(--mimi-image-preview-line,none)]"
              ></span>
              <button
                type="button"
                data-slot="close"
                [class]="toolClasses"
                [attr.aria-label]="text.close"
                (click)="close()"
              >
                <!-- Lucide x (ISC) -->
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>

          <div
            data-slot="stage"
            class="relative flex min-h-0 flex-1 items-center justify-center gap-3"
          >
            <span [class]="barClasses"
              ><button
                type="button"
                data-slot="previous"
                [class]="toolClasses"
                [attr.aria-label]="text.previous"
                [attr.aria-disabled]="index() === 0 || null"
                (click)="go(-1)"
              >
                <!-- Lucide chevron-left (ISC) -->
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <path d="m15 18-6-6 6-6" />
                </svg></button
            ></span>
            <!-- touch-none: pellizcar y arrastrar son del visor, no del navegador. Sin el mousedown
                 por defecto, el clic no se lleva el foco y las flechas siguen llegando al visor. -->
            <div
              #frame
              data-slot="frame"
              [attr.data-zoomed]="zoom() > zoomMin ? '' : null"
              [attr.data-dragging]="dragging() ? '' : null"
              class="flex size-full min-w-0 touch-none items-center justify-center overflow-hidden select-none data-zoomed:cursor-grab data-dragging:cursor-grabbing"
              (mousedown)="$event.preventDefault()"
              (pointerdown)="onPointerDown($event)"
              (pointermove)="onPointerMove($event)"
              (pointerup)="onPointerUp($event)"
              (pointercancel)="onPointerUp($event)"
            >
              <img
                #picture
                data-slot="image"
                draggable="false"
                [src]="image.src"
                [alt]="image.alt"
                [style.transform]="transform()"
                [style.translate]="translate()"
                [class]="imageClasses()"
              />
            </div>
            <span [class]="barClasses"
              ><button
                type="button"
                data-slot="next"
                [class]="toolClasses"
                [attr.aria-label]="text.next"
                [attr.aria-disabled]="index() === images().length - 1 || null"
                (click)="go(1)"
              >
                <!-- Lucide chevron-right (ISC) -->
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <path d="m9 18 6-6-6-6" />
                </svg></button
            ></span>
          </div>

          <!-- Centrada con márgenes, no con justify-center: si no cabe, las primeras se alcanzan. -->
          <ul #strip data-slot="strip" [attr.aria-label]="text.thumbnails" [class]="stripClasses">
            @for (item of images(); track item.src; let i = $index) {
              <li class="shrink-0 [display:var(--mimi-image-preview-cell,list-item)]">
                <button
                  type="button"
                  [class]="i === index() ? stripCurrent : stripThumb"
                  [attr.aria-label]="text.view(name(item))"
                  [attr.aria-current]="i === index() ? 'true' : null"
                  (click)="show(i)"
                >
                  <img [src]="item.thumbnail ?? item.src" alt="" class="size-full object-cover" />
                </button>
              </li>
            }
          </ul>
          <!-- Lo anuncia al pasar de imagen, «2 de 6, Atardecer», y al cambiar el zoom, «150 %». -->
          <p data-slot="status" role="status" class="sr-only">{{ announcement() }}</p>
          @if (text.zoomHelp) {
            <p [id]="helpId" hidden>{{ text.zoomHelp }}</p>
          }
        }
      </div>
    </ng-template>
  `,
  host: {
    'data-slot': 'image-preview',
    '[class]': 'hostClasses()',
    // Al girar el teléfono cambian los bordes: la imagen movida se queda dentro.
    '(window:resize)': 'moveTo(pan())',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MimiImagePreview {
  /** Las imágenes, en orden. */
  readonly images = input.required<readonly MimiImage[]>();
  readonly userClass = input('', { alias: 'class' });
  /** Clases de la cuadrícula de miniaturas (por defecto, 3 columnas). */
  readonly galleryClass = input('');

  protected readonly text = inject(MIMI_IMAGE_PREVIEW_TEXT);
  private readonly dialog = inject(MimiDialogService);
  private readonly injector = inject(Injector);
  private readonly document = inject(DOCUMENT);
  private readonly viewer = viewChild.required<TemplateRef<unknown>>('viewer');
  private readonly thumbs = viewChildren<ElementRef<HTMLButtonElement>>('thumb');
  private ref: MimiDialogRef | null = null;

  /** La imagen que se ve en el visor. */
  readonly index = signal(0);
  protected readonly zoom = signal(1);
  protected readonly rotation = signal(0);
  protected readonly zoomMin = ZOOM_MIN;
  protected readonly zoomMax = ZOOM_MAX;
  protected readonly helpId = `mimi-image-preview-${nextId++}-help`;

  private readonly frame = viewChild<ElementRef<HTMLElement>>('frame');
  private readonly picture = viewChild<ElementRef<HTMLImageElement>>('picture');
  /** Cuánto está movida la imagen desde el centro. */
  protected readonly pan = signal(CENTER);
  protected readonly dragging = signal(false);
  /** El zoom o el giro por anunciar; null, se anuncia la imagen. */
  private readonly said = signal<string | null>(null);
  /** Los dedos (o el ratón) sobre la imagen, por `pointerId`. */
  private readonly pointers = new Map<number, Point>();
  private downAt: Point | null = null;
  private lastTap: (Point & { time: number }) | null = null;

  protected readonly current = computed(() => this.images()[this.index()] ?? null);
  /**
   * La imagen es de otro origen (un CDN): el navegador no la descarga, la abre. En otra pestaña,
   * para no sacar de la app. Las `data:` y las `blob:` sí se descargan.
   */
  protected readonly external = computed(() => {
    const src = this.current()?.src;
    const { baseURI } = this.document;
    try {
      const { protocol, origin } = new URL(src ?? '', baseURI);
      return /^https?:$/.test(protocol) && origin !== new URL(baseURI).origin;
    } catch {
      return false;
    }
  });
  protected readonly transform = computed(
    () => `scale(${this.zoom()}) rotate(${this.rotation()}deg)`,
  );
  protected readonly translate = computed(() => `${this.pan().x}px ${this.pan().y}px`);
  protected readonly imageClasses = computed(() =>
    cn(
      'max-h-full max-w-full rounded-[var(--mimi-image-preview-photo,calc(var(--mimi-radius)_-_2px))] object-contain',
      // Al arrastrar, la imagen va con el dedo: sin transición.
      this.dragging()
        ? 'transition-none'
        : 'transition-[transform,translate] duration-[calc(200ms*var(--mimi-motion-scale,1))] ease-[ease] motion-reduce:transition-none',
    ),
  );
  protected readonly announcement = computed(() => {
    const said = this.said();
    if (said !== null) return said;
    const image = this.current();
    return image
      ? `${this.text.counter(this.index() + 1, this.images().length)}, ${this.name(image)}`
      : '';
  });

  protected readonly hostClasses = computed(() => cn('block', this.userClass()));
  protected readonly galleryClasses = computed(() =>
    cn('m-0 grid list-none grid-cols-3 gap-2 p-0', this.galleryClass()),
  );
  protected readonly thumbClasses = cn(THUMB, buttonFocusOutsideStyles);
  protected readonly toolClasses = cn(TOOL, buttonFocusOutsideStyles, TOOL_FOCUS);
  protected readonly barClasses = BAR;
  protected readonly titleClasses = TITLE;
  protected readonly stripClasses = STRIP;
  protected readonly stripThumb = cn(buttonFocusOutsideStyles, STRIP_THUMB);
  protected readonly stripCurrent = cn(this.stripThumb, STRIP_CURRENT);
  /** El visor va en un overlay, fuera del anfitrión: lleva su propio `data-size`. */
  protected readonly sized = inject(MimiSized);

  private readonly strip = viewChild<ElementRef<HTMLElement>>('strip');

  constructor() {
    // Si la galería se destruye con el visor abierto, se va con ella (como Dialog).
    inject(DestroyRef).onDestroy(() => {
      const ref = this.ref;
      this.ref = null;
      ref?.finish();
    });
    // Si la tira no cabe, la miniatura actual queda a la vista (sin mover el foco ni la página).
    afterRenderEffect({
      mixedReadWrite: () => {
        const index = this.index();
        const strip = this.strip()?.nativeElement;
        const thumb = strip?.querySelectorAll('button')[index];
        if (!strip || !thumb) return;
        const box = strip.getBoundingClientRect();
        const { left, right } = thumb.getBoundingClientRect();
        // El aire hasta el borde de la tira, para el anillo: su relleno.
        const edge = parseFloat(getComputedStyle(strip).paddingLeft) || 0;
        if (left < box.left) strip.scrollLeft += left - box.left - edge;
        else if (right > box.right) strip.scrollLeft += right - box.right + edge;
      },
    });
  }

  protected name(image: MimiImage): string {
    return image.name ?? image.alt;
  }

  /** Abre el visor en la imagen `index`. */
  open(index = 0): void {
    if (this.ref || !this.images().length) return;
    this.show(index);
    const opened = this.index();
    // Safari no enfoca un botón al hacer clic: sin nadie con el foco, Dialog no tiene a quién
    // devolverlo, y va a la miniatura que se abrió.
    const { activeElement, body } = this.document;
    const orphan = !activeElement || activeElement === body;
    const ref = this.dialog.open(this.viewer(), {
      chrome: 'none',
      ariaLabel: this.text.viewer,
      autoFocus: '[data-slot="close"]',
      injector: this.injector,
      width: 'calc(100vw - 32px)',
      class: 'h-[calc(100dvh_-_32px)] overflow-hidden border-0 bg-transparent shadow-none',
    });
    this.ref = ref;
    ref.afterClosed().subscribe(() => {
      if (this.ref !== ref) return;
      this.ref = null;
      if (orphan) this.thumbs()[opened]?.nativeElement.focus();
    });
  }

  /** Cierra el visor. */
  close(): void {
    this.ref?.close();
  }

  protected show(index: number): void {
    const last = this.images().length - 1;
    this.index.set(Math.min(Math.max(index, 0), last));
    this.zoom.set(ZOOM_MIN);
    this.rotation.set(0);
    this.pan.set(CENTER);
    this.said.set(null);
    this.pointers.clear();
    this.dragging.set(false);
    this.lastTap = null;
  }

  /** Pasa de imagen; en los extremos no hace nada (ni pierde el zoom). */
  protected go(delta: number): void {
    const next = this.index() + delta;
    if (next < 0 || next >= this.images().length) return;
    this.show(next);
  }

  protected zoomBy(direction: 1 | -1): void {
    this.zoomAt(this.zoom() + direction * ZOOM_STEP, CENTER);
    this.sayZoom();
  }

  protected rotate(): void {
    this.rotation.update((r) => r + 90);
    this.pan.set(CENTER);
    this.said.set(this.text.rotated?.(this.rotation() % 360) ?? null);
  }

  /** Cambia el zoom sin mover el punto `at` (desde el centro del marco). */
  private zoomAt(zoom: number, at: Point): void {
    const before = this.zoom();
    const next = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, zoom));
    const { x, y } = this.pan();
    this.zoom.set(next);
    this.moveTo({
      x: at.x - ((at.x - x) * next) / before,
      y: at.y - ((at.y - y) * next) / before,
    });
  }

  private sayZoom(): void {
    this.said.set(this.text.zoomLevel?.(Math.round(this.zoom() * 100)) ?? null);
  }

  /** Mueve la imagen hasta `to`, sin pasarse de sus bordes; sin zoom, al centro. */
  protected moveTo(to: Point): void {
    const frame = this.frame()?.nativeElement;
    const picture = this.picture()?.nativeElement;
    if (!frame || !picture || this.zoom() <= ZOOM_MIN) {
      this.pan.set(CENTER);
      return;
    }
    const sideways = this.rotation() % 180 !== 0;
    const width = sideways ? picture.offsetHeight : picture.offsetWidth;
    const height = sideways ? picture.offsetWidth : picture.offsetHeight;
    const limit = (value: number, size: number, room: number) => {
      const max = Math.max(0, (size * this.zoom() - room) / 2);
      // «|| 0»: sin −0 en el estilo.
      return Math.min(max, Math.max(-max, value)) || 0;
    };
    this.pan.set({
      x: limit(to.x, width, frame.clientWidth),
      y: limit(to.y, height, frame.clientHeight),
    });
  }

  /** El punto del evento, desde el centro del marco. */
  private pointOf(event: PointerEvent): Point {
    const box = this.frame()!.nativeElement.getBoundingClientRect();
    return {
      x: event.clientX - box.left - box.width / 2,
      y: event.clientY - box.top - box.height / 2,
    };
  }

  protected onPointerDown(event: PointerEvent): void {
    if (event.button !== 0 || this.pointers.size === 2) return;
    (event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId);
    const point = this.pointOf(event);
    this.pointers.set(event.pointerId, point);
    // El segundo dedo es un pellizco: ya no es un toque.
    this.downAt = this.pointers.size === 1 ? point : null;
    if (this.pointers.size === 2) {
      this.lastTap = null;
      this.dragging.set(true);
    }
  }

  protected onPointerMove(event: PointerEvent): void {
    const from = this.pointers.get(event.pointerId);
    if (!from) return;
    const to = this.pointOf(event);
    if (this.downAt) {
      if (distance(this.downAt, to) < DRAG_SLOP) return;
      this.downAt = null;
      this.lastTap = null;
    }
    const other = [...this.pointers].find(([id]) => id !== event.pointerId)?.[1];
    this.pointers.set(event.pointerId, to);
    if (other) {
      const middle = { x: (from.x + other.x) / 2, y: (from.y + other.y) / 2 };
      const spread = Math.max(1, distance(from, other));
      this.zoomAt((this.zoom() * distance(to, other)) / spread, middle);
    } else if (this.zoom() > ZOOM_MIN) {
      this.dragging.set(true);
    }
    // Con dos dedos, la imagen sigue al punto medio: la mitad de lo que se movió este.
    const share = other ? 0.5 : 1;
    const { x, y } = this.pan();
    this.moveTo({ x: x + (to.x - from.x) * share, y: y + (to.y - from.y) * share });
  }

  protected onPointerUp(event: PointerEvent): void {
    const pinching = this.pointers.size === 2;
    if (!this.pointers.delete(event.pointerId)) return;
    if (pinching) this.sayZoom();
    // Si queda un dedo, sigue arrastrando desde donde está.
    if (!this.pointers.size) this.dragging.set(false);
    if (event.type === 'pointerup' && this.downAt) this.onTap(event);
    this.downAt = null;
  }

  /** El doble toque y el doble clic: acerca en ese punto; con zoom, vuelve al tamaño normal. */
  private onTap(event: PointerEvent): void {
    const tap = { ...this.pointOf(event), time: event.timeStamp };
    const last = this.lastTap;
    const wait = event.pointerType === 'mouse' ? TAP_TIME.mouse : TAP_TIME.touch;
    if (!last || tap.time - last.time > wait || distance(last, tap) > TAP_SLOP) {
      this.lastTap = tap;
      return;
    }
    this.lastTap = null;
    this.zoomAt(this.zoom() > ZOOM_MIN ? ZOOM_MIN : ZOOM_TAP, tap);
    this.sayZoom();
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (this.zoom() > ZOOM_MIN) {
      const move = PAN_KEYS[event.key];
      if (!move && event.key !== '0') return;
      event.preventDefault();
      if (move) {
        const { x, y } = this.pan();
        this.moveTo({ x: x + move.x, y: y + move.y });
      } else {
        this.zoomAt(ZOOM_MIN, CENTER);
        this.sayZoom();
      }
      return;
    }
    const rtl = getComputedStyle(event.currentTarget as HTMLElement).direction === 'rtl';
    const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    this.go(rtl ? -step : step);
  }
}

/** Todas las piezas de Image Preview, para importarlas juntas. */
export const MimiImagePreviewImports = [MimiImagePreview] as const;
