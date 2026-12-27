import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { MimiButton } from '@/components/ui/button';
import { MimiCardTitle } from '@/components/ui/card';
import { MimiScrollArea } from '@/components/ui/scroll-area';
import { MIMI_SIZE } from '@/components/ui/utils/size';
import { SITE_LOCALE } from '../../../../i18n/locale';
import { CANVAS_OVERLAY_PROVIDERS } from './canvas-overlay';
import { EditorState } from './editor-state';
import { injectEditorText } from './editor-text';
import { SampleIcon } from './samples/sample-ui';
import { SamplesComponents } from './samples/samples-components';
import { SamplesForms } from './samples/samples-forms';
import { SamplesScreens } from './samples/samples-screens';

/** El ancho de los ejemplos: cuatro columnas de 380 px con su separación y su margen (diseño). */
const CONTENT_WIDTH = 1680;
const ZOOM = { min: 0.3, max: 1.5, step: 0.1 };

/**
 * El lienzo del editor: las páginas de ejemplos, con su propio tema, modo y tamaño (`EditorState`),
 * que se desplazan en las dos direcciones, y sus controles de zoom y de página, que son del sitio.
 */
@Component({
  selector: 'app-editor-canvas',
  imports: [
    MimiButton,
    MimiCardTitle,
    MimiScrollArea,
    SampleIcon,
    SamplesComponents,
    SamplesForms,
    SamplesScreens,
  ],
  template: `
    @let zoomed = zoom();
    <!-- Antes que los ejemplos: con Tab se llega sin pasar por todos sus controles. En un teléfono
         angosto no caben en una fila: las páginas bajan a otra, sin taparse. -->
    <div
      class="pointer-events-none absolute inset-x-3 bottom-3 z-10 flex flex-wrap items-end justify-between gap-2 *:pointer-events-auto"
    >
      <div role="group" [attr.aria-label]="t.zoom.group" [class]="floating">
        <!-- En el límite siguen recibiendo el foco: el botón no desaparece al llegar. -->
        <button
          mimiBtn
          type="button"
          variant="ghost"
          size="icon"
          [class]="round"
          [attr.aria-label]="t.zoom.out"
          [attr.aria-disabled]="zoomed <= min || null"
          (click)="step(-1)"
        >
          <svg sampleIcon="minus"></svg>
        </button>
        <button
          mimiBtn
          type="button"
          variant="ghost"
          class="h-9 min-w-14 rounded-full px-2 text-[0.8125rem] tabular-nums max-sm:min-w-12 max-sm:px-1"
          [attr.aria-label]="t.zoom.reset(percent())"
          (click)="zoom.set(1)"
        >
          {{ percent() }}
        </button>
        <button
          mimiBtn
          type="button"
          variant="ghost"
          size="icon"
          [class]="round"
          [attr.aria-label]="t.zoom.in"
          [attr.aria-disabled]="zoomed >= max || null"
          (click)="step(1)"
        >
          <svg sampleIcon="plus"></svg>
        </button>
        <button
          mimiBtn
          type="button"
          variant="ghost"
          class="h-9 rounded-full px-3 text-[0.8125rem] max-sm:px-2"
          (click)="fit()"
        >
          {{ t.zoom.fit }}
        </button>
        <span role="status" class="sr-only">{{ percent() }}</span>
      </div>

      <div role="group" [attr.aria-label]="t.pages" [class]="floating">
        @for (page of t.page; track page.name) {
          <button
            mimiBtn
            type="button"
            variant="ghost"
            class="h-9 min-w-10 rounded-full px-2 font-mono text-[0.8125rem] aria-pressed:bg-[color:var(--mimi-selected-bg)] aria-pressed:text-[color:var(--mimi-selected-fg)] aria-pressed:shadow-[shadow:var(--mimi-selected-shadow,none)] max-sm:min-w-9 max-sm:px-1 forced-colors:border forced-colors:border-[color:Canvas] forced-colors:aria-pressed:border-[color:Highlight]"
            [attr.aria-label]="'0' + ($index + 1) + ', ' + page.name"
            [attr.aria-pressed]="state.page() === $index"
            (click)="open($index)"
          >
            0{{ $index + 1 }}
          </button>
        }
      </div>
    </div>

    <!-- El margen del scroll: lo que recibe el foco no queda debajo de esos controles. -->
    <div
      #scroller
      mimiScrollArea
      orientation="both"
      data-theme-canvas
      data-slot="canvas"
      [aria-label]="t.scroller"
      [attr.data-mode]="state.mode()"
      [attr.data-size]="state.size()"
      [style.color-scheme]="state.mode()"
      class="h-full scroll-pb-20 overscroll-contain rounded-[inherit] bg-background font-sans text-foreground max-sm:scroll-pb-32"
    >
      <!-- La caja mide lo que se ve: así el scroll llega justo al final con cualquier zoom. -->
      <div
        class="relative overflow-clip"
        [style.width.px]="contentWidth * zoomed"
        [style.height.px]="height() * zoomed"
      >
        <div
          #content
          class="absolute top-0 left-0 flex origin-top-left flex-col gap-6 p-9 pb-20"
          [style.width.px]="contentWidth"
          [style.transform]="zoomed === 1 ? null : 'scale(' + zoomed + ')'"
        >
          @if (state.themes()) {
            @let page = t.page[state.page()];
            <header class="flex flex-col gap-1 px-1">
              <span class="font-mono text-xs text-muted-foreground">0{{ state.page() + 1 }}</span>
              <h2 mimiCardTitle class="text-2xl">{{ page.name }}</h2>
              <p class="text-sm text-muted-foreground">{{ page.text }}</p>
            </header>
            <!-- Cada página de ejemplos se descarga al abrirla. -->
            @switch (state.page()) {
              @case (1) {
                @defer (on immediate) {
                  <app-samples-screens />
                } @placeholder {
                  <p class="p-1 text-sm text-muted-foreground">{{ t.loading }}</p>
                } @error {
                  <p class="p-1 text-sm">{{ t.loadError }}</p>
                }
              }
              @case (2) {
                @defer (on immediate) {
                  <app-samples-forms />
                } @placeholder {
                  <p class="p-1 text-sm text-muted-foreground">{{ t.loading }}</p>
                } @error {
                  <p class="p-1 text-sm">{{ t.loadError }}</p>
                }
              }
              @default {
                @defer (on immediate) {
                  <app-samples-components />
                } @placeholder {
                  <p class="p-1 text-sm text-muted-foreground">{{ t.loading }}</p>
                } @error {
                  <p class="p-1 text-sm">{{ t.loadError }}</p>
                }
              }
            }
          }
        </div>
      </div>
    </div>
  `,
  providers: [CANVAS_OVERLAY_PROVIDERS, { provide: MIMI_SIZE, useExisting: EditorState }],
  host: { class: 'relative block' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EditorCanvas {
  protected readonly state = inject(EditorState);
  protected readonly t = injectEditorText();
  protected readonly contentWidth = CONTENT_WIDTH;
  protected readonly min = ZOOM.min;
  protected readonly max = ZOOM.max;
  protected readonly floating =
    'flex max-w-full flex-wrap gap-0.5 rounded-3xl border border-border bg-popover p-1 text-popover-foreground shadow-popover';
  protected readonly round = 'size-9 rounded-full aria-disabled:opacity-50';
  private readonly scroller = viewChild.required<string, ElementRef<HTMLElement>>('scroller', {
    read: ElementRef,
  });
  private readonly content = viewChild.required<ElementRef<HTMLElement>>('content');

  protected readonly zoom = signal(1);
  protected readonly height = signal(0);
  private readonly spanish = inject(SITE_LOCALE) === 'es';
  protected readonly percent = computed(
    () => `${Math.round(this.zoom() * 100)}${this.spanish ? ' ' : ''}%`,
  );

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      if (typeof ResizeObserver === 'undefined') return;
      const element = this.content().nativeElement;
      const observer = new ResizeObserver(() => this.height.set(element.offsetHeight));
      observer.observe(element);
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }

  protected open(page: number): void {
    this.state.page.set(page);
    this.scroller().nativeElement.scrollTo?.({ left: 0, top: 0 });
  }

  protected step(direction: 1 | -1): void {
    const zoom = this.zoom();
    const next = Math.round((zoom + direction * ZOOM.step) * 10) / 10;
    // «Ajustar» puede dejarlo por debajo del mínimo: alejar desde ahí no acerca.
    this.zoom.set(Math.min(ZOOM.max, Math.max(Math.min(zoom, ZOOM.min), next)));
  }

  /** Todas las columnas a lo ancho. */
  protected fit(): void {
    const width = this.scroller().nativeElement.clientWidth;
    this.zoom.set(Math.min(1, Math.max(0.1, Math.floor((width / CONTENT_WIDTH) * 100) / 100)));
  }
}
