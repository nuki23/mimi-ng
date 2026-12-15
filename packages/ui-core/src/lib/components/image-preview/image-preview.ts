import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Injector,
  type TemplateRef,
  computed,
  inject,
  input,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';
import { MimiDialogService, type MimiDialogRef } from '@/components/ui/dialog';
import { cn } from '@/components/ui/utils/cn';
import { buttonFocusStyles } from '@/components/ui/utils/control-styles';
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

const THUMB =
  'group/thumb relative block aspect-[4/3] cursor-zoom-in overflow-hidden rounded-[var(--mimi-image-preview-radius,var(--mimi-radius-md))] border-0 bg-muted p-0 mimi-transition active:scale-(--mimi-press-scale)';
/** Los botones redondos del visor (36 px), sobre la superficie de los menús. */
const TOOL =
  'inline-flex size-[var(--mimi-image-preview-tool,36px)] shrink-0 cursor-pointer items-center justify-center rounded-full border-0 bg-popover text-popover-foreground shadow-[shadow:var(--mimi-shadow-popover)] mimi-transition hover:bg-accent active:scale-(--mimi-press-scale-sm) aria-disabled:cursor-not-allowed aria-disabled:opacity-[var(--mimi-disabled-opacity,0.5)] aria-disabled:hover:bg-popover aria-disabled:active:scale-100 [&_svg]:size-[18px]';
/** Las miniaturas del visor (40 × 28 px); la actual, con un borde de la superficie. */
const STRIP_THUMB =
  'h-7 w-10 shrink-0 cursor-pointer overflow-hidden rounded-[var(--mimi-radius-sm)] border-[length:calc(var(--mimi-border-width,1px)*2)] border-transparent p-0 opacity-60 mimi-transition hover:opacity-100 aria-[current=true]:border-[color:var(--mimi-popover)] aria-[current=true]:opacity-100';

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
 * oscurece con desenfoque y las animaciones son las suyas. Al cerrar, el foco vuelve a la
 * miniatura de la imagen que se estaba viendo.
 */
@Component({
  selector: 'mimi-image-preview',
  exportAs: 'mimiImagePreview',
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
      <div
        data-slot="viewer"
        class="flex h-full min-h-0 flex-col gap-3 p-3 text-popover-foreground"
        (keydown)="onKeydown($event)"
      >
        @if (current(); as image) {
          <div data-slot="toolbar" class="flex items-center gap-3">
            <p
              data-slot="title"
              class="m-0 flex min-w-0 items-center gap-2 rounded-full bg-popover px-3 py-1.5 text-sm shadow-[shadow:var(--mimi-shadow-popover)]"
            >
              <span class="truncate font-medium">{{ name(image) }}</span>
              <span
                data-slot="counter"
                class="shrink-0 font-mono text-xs whitespace-nowrap text-muted-foreground tabular-nums"
              >
                {{ index() + 1 }} / {{ images().length }}
              </span>
            </p>
            <div role="group" [attr.aria-label]="text.viewer" class="ms-auto flex gap-2">
              <button
                type="button"
                data-slot="zoom-out"
                [class]="toolClasses"
                [attr.aria-label]="text.zoomOut"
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
            <button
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
              </svg>
            </button>
            <div class="flex size-full min-w-0 items-center justify-center overflow-hidden">
              <img
                data-slot="image"
                [src]="image.src"
                [alt]="image.alt"
                [style.transform]="transform()"
                class="max-h-full max-w-full rounded-[var(--mimi-radius-md)] object-contain mimi-transition [transition-property:transform]"
              />
            </div>
            <button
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
              </svg>
            </button>
          </div>

          <ul
            data-slot="strip"
            [attr.aria-label]="text.thumbnails"
            class="m-0 flex list-none justify-center gap-2 overflow-x-auto p-1"
          >
            @for (item of images(); track item.src; let i = $index) {
              <li>
                <button
                  type="button"
                  [class]="stripClasses"
                  [attr.aria-label]="text.view(name(item))"
                  [attr.aria-current]="i === index() ? 'true' : null"
                  (click)="show(i)"
                >
                  <img [src]="item.thumbnail ?? item.src" alt="" class="size-full object-cover" />
                </button>
              </li>
            }
          </ul>
          <!-- Lo anuncia al pasar de imagen: «2 de 6, Atardecer». -->
          <p data-slot="status" role="status" class="sr-only">{{ announcement() }}</p>
        }
      </div>
    </ng-template>
  `,
  host: { 'data-slot': 'image-preview', '[class]': 'hostClasses()' },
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
  private readonly viewer = viewChild.required<TemplateRef<unknown>>('viewer');
  private readonly thumbs = viewChildren<ElementRef<HTMLButtonElement>>('thumb');
  private ref: MimiDialogRef | null = null;

  /** La imagen que se ve en el visor. */
  readonly index = signal(0);
  protected readonly zoom = signal(1);
  protected readonly rotation = signal(0);
  protected readonly zoomMin = ZOOM_MIN;
  protected readonly zoomMax = ZOOM_MAX;

  protected readonly current = computed(() => this.images()[this.index()] ?? null);
  protected readonly transform = computed(
    () => `scale(${this.zoom()}) rotate(${this.rotation()}deg)`,
  );
  protected readonly announcement = computed(() => {
    const image = this.current();
    return image
      ? `${this.text.counter(this.index() + 1, this.images().length)}, ${this.name(image)}`
      : '';
  });

  protected readonly hostClasses = computed(() => cn('block', this.userClass()));
  protected readonly galleryClasses = computed(() =>
    cn('m-0 grid list-none grid-cols-3 gap-2 p-0', this.galleryClass()),
  );
  protected readonly thumbClasses = cn(THUMB, buttonFocusStyles);
  protected readonly toolClasses = cn(TOOL, buttonFocusStyles);
  protected readonly stripClasses = cn(STRIP_THUMB, buttonFocusStyles);

  protected name(image: MimiImage): string {
    return image.name ?? image.alt;
  }

  /** Abre el visor en la imagen `index`. */
  open(index = 0): void {
    if (this.ref || !this.images().length) return;
    this.show(index);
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
      this.ref = null;
      // El Dialog devuelve el foco a la miniatura que lo abrió; si se pasó de imagen, a la actual.
      this.thumbs()[this.index()]?.nativeElement.focus();
    });
  }

  /** Cierra el visor. */
  close(): void {
    this.ref?.close();
  }

  protected show(index: number): void {
    const last = this.images().length - 1;
    this.index.set(Math.min(Math.max(index, 0), last));
    this.zoom.set(1);
    this.rotation.set(0);
  }

  /** Pasa de imagen; en los extremos no hace nada (ni pierde el zoom). */
  protected go(delta: number): void {
    const next = this.index() + delta;
    if (next < 0 || next >= this.images().length) return;
    this.show(next);
  }

  protected zoomBy(direction: 1 | -1): void {
    this.zoom.update((z) => Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, z + direction * ZOOM_STEP)));
  }

  protected rotate(): void {
    this.rotation.update((r) => r + 90);
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const rtl = getComputedStyle(event.currentTarget as HTMLElement).direction === 'rtl';
    const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    this.go(rtl ? -step : step);
  }
}

/** Todas las piezas de Image Preview, para importarlas juntas. */
export const MimiImagePreviewImports = [MimiImagePreview] as const;
