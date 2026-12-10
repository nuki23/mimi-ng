import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { MimiBadge } from '@/components/ui/badge';
import { MimiButton } from '@/components/ui/button';
import { MimiCardImports } from '@/components/ui/card';
import { MimiCheckbox } from '@/components/ui/checkbox';
import { MimiInput } from '@/components/ui/input';
import { MimiSwitch } from '@/components/ui/switch';
import { MimiToggleGroupImports } from '@/components/ui/toggle-group';
import { CodeBlock } from '../../../code/code-block';
import { CopyButton } from '../../../code/copy-button';
import { ThemeService } from '../../../core/theme.service';
import { THEME_EDITOR } from './theme-editor';

/** «Personalizar»: el color principal, el radio y la densidad. */
@Component({
  selector: 'app-theme-customize',
  imports: [MimiToggleGroupImports],
  template: `
    @let t = editor;
    <div class="flex flex-col gap-2">
      <span id="theme-primary" class="text-[0.875rem] font-medium">Color principal</span>
      <div class="flex flex-wrap items-center gap-3">
        <!-- A su ancho natural, con scroll lateral si no cabe (a 390 px las cinco columnas iguales
             del Toggle Group se pisaban). -->
        <!-- Una sombra en el borde (con el color del texto del tema, muy suave) avisa que hay más
             colores de ese lado; no tapa clics ni se anuncia (09/12/2026). El degradado va en
             style y no en una clase: es solo de esta página y así no pesa en el CSS global. En
             oscuro, más opaca (el texto claro al 18 % sobre el fondo oscuro casi no se veía). -->
        <div class="relative max-w-full" [style.--mimi-docs-edge]="edgeMix()">
          <span
            aria-hidden="true"
            data-slot="primary-more-start"
            class="pointer-events-none absolute inset-y-0 left-0 z-10 w-4"
            style="
              background: linear-gradient(
                to right,
                color-mix(in oklab, var(--mimi-foreground) var(--mimi-docs-edge, 18%), transparent),
                transparent
              );
            "
            [class.hidden]="!more().start"
          ></span>
          <span
            aria-hidden="true"
            data-slot="primary-more-end"
            class="pointer-events-none absolute inset-y-0 right-0 z-10 w-4"
            style="
              background: linear-gradient(
                to left,
                color-mix(in oklab, var(--mimi-foreground) var(--mimi-docs-edge, 18%), transparent),
                transparent
              );
            "
            [class.hidden]="!more().end"
          ></span>
          <div
            #scroller
            class="max-w-full overflow-x-auto"
            data-slot="primary-scroll"
            (scroll)="measure()"
          >
            <mimi-toggle-group class="w-max" aria-labelledby="theme-primary" [(value)]="t.primary">
              @for (swatch of t.swatches; track swatch.value) {
                <button [mimiToggleGroupItem]="swatch.value">
                  <span
                    aria-hidden="true"
                    class="size-3 shrink-0 rounded-full border"
                    [class.bg-foreground]="swatch.value === 'base'"
                    [style.background]="swatch.value === 'base' ? null : swatch.value"
                  ></span>
                  {{ swatch.label }}
                </button>
              }
            </mimi-toggle-group>
          </div>
        </div>
        <label class="inline-flex items-center gap-2 text-[0.875rem]">
          <input
            type="color"
            class="size-8 cursor-pointer rounded-md border bg-transparent p-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            [value]="t.custom()"
            (input)="t.pickCustom($event)"
          />
          Otro color
        </label>
      </div>
    </div>
    <div class="flex flex-wrap gap-6">
      <div class="flex flex-col gap-2">
        <span id="theme-radius" class="text-[0.875rem] font-medium">Radio</span>
        <mimi-toggle-group aria-labelledby="theme-radius" [(value)]="t.radius">
          @for (r of t.radii; track r.value) {
            <button [mimiToggleGroupItem]="r.value">{{ r.label }}</button>
          }
        </mimi-toggle-group>
      </div>
      <div class="flex flex-col gap-2">
        <span id="theme-density" class="text-[0.875rem] font-medium">Densidad</span>
        <mimi-toggle-group aria-labelledby="theme-density" [(value)]="t.density">
          @for (d of t.densities; track d.value) {
            <button [mimiToggleGroupItem]="d.value">{{ d.label }}</button>
          }
        </mimi-toggle-group>
      </div>
    </div>
  `,
  host: { class: 'flex flex-col gap-5' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ThemeCustomize {
  protected readonly editor = inject(THEME_EDITOR);
  private readonly site = inject(ThemeService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly scroller = viewChild.required<ElementRef<HTMLElement>>('scroller');
  /** La opacidad de la sombra del borde: en oscuro, más (10/12/2026). */
  protected readonly edgeMix = computed(() => (this.site.isDark() ? '30%' : '18%'));
  /** De qué lado hay más colores fuera de la vista. */
  protected readonly more = signal({ start: false, end: false });

  constructor() {
    // Al pintar y cada vez que cambia el ancho (girar el teléfono, cambiar el tema).
    afterNextRender(() => {
      const el = this.scroller().nativeElement;
      this.measure();
      if (typeof ResizeObserver === 'undefined') return;
      const observer = new ResizeObserver(() => this.measure());
      observer.observe(el);
      if (el.firstElementChild) observer.observe(el.firstElementChild);
      this.destroyRef.onDestroy(() => observer.disconnect());
    });
  }

  protected measure(): void {
    const el = this.scroller().nativeElement;
    const start = el.scrollLeft > 1;
    const end = el.scrollLeft + el.clientWidth < el.scrollWidth - 1;
    const now = this.more();
    if (now.start !== start || now.end !== end) this.more.set({ start, end });
  }
}

/** «Vista previa»: componentes reales con el tema elegido, en claro u oscuro. */
@Component({
  selector: 'app-theme-preview',
  imports: [
    MimiToggleGroupImports,
    MimiButton,
    MimiBadge,
    MimiInput,
    MimiSwitch,
    MimiCheckbox,
    MimiCardImports,
  ],
  template: `
    @let t = editor;
    @if (t.siteDark()) {
      <p class="text-[0.875rem] text-pretty text-muted-foreground">
        El sitio está en modo oscuro, así que la vista previa también. Para verla en claro, cambia
        el modo del sitio con el botón del encabezado.
      </p>
    } @else {
      <mimi-toggle-group aria-label="Modo de la vista previa" [(value)]="t.previewMode">
        <button mimiToggleGroupItem="light">Claro</button>
        <button mimiToggleGroupItem="dark">Oscuro</button>
      </mimi-toggle-group>
    }
    <div
      data-slot="theme-preview"
      class="rounded-card border bg-background p-6 text-foreground"
      [class.dark]="t.previewDark()"
    >
      <div mimiCard class="flex max-w-md flex-col">
        <div mimiCardHeader>
          <h3 mimiCardTitle>Crear proyecto</h3>
          <p mimiCardDescription>Así se ven los componentes con tu tema.</p>
        </div>
        <div mimiCardContent class="flex flex-col gap-4">
          <input mimiInput aria-label="Nombre del proyecto" placeholder="Nombre del proyecto" />
          <div class="flex flex-wrap items-center gap-2">
            <span mimiBadge>Nuevo</span>
            <span mimiBadge variant="soft">Beta</span>
            <span mimiBadge variant="outline">v0.3</span>
          </div>
          <div class="flex flex-wrap items-center gap-4 text-[0.875rem]">
            <label class="inline-flex items-center gap-2"
              ><mimi-switch [checked]="true" />Público</label
            >
            <label class="inline-flex items-center gap-2"
              ><mimi-checkbox [checked]="true" />Avisos</label
            >
          </div>
          <mimi-toggle-group aria-label="Visibilidad de ejemplo" value="team">
            <button mimiToggleGroupItem="me">Solo yo</button>
            <button mimiToggleGroupItem="team">Equipo</button>
            <button mimiToggleGroupItem="all">Todos</button>
          </mimi-toggle-group>
        </div>
        <div mimiCardFooter class="flex justify-end gap-2">
          <button mimiBtn variant="outline">Cancelar</button>
          <button mimiBtn>Crear</button>
        </div>
      </div>
    </div>
  `,
  host: { class: 'flex flex-col gap-5' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ThemePreview {
  protected readonly editor = inject(THEME_EDITOR);
}

/** «Exportar»: el aviso de contraste, el preset y el CSS, para copiar. */
@Component({
  selector: 'app-theme-export',
  imports: [CodeBlock, CopyButton],
  template: `
    @let t = editor;
    @if (t.contrast()) {
      @if (t.lowContrast()) {
        <p
          data-slot="contrast-warning"
          role="status"
          class="rounded-lg border border-warning-border bg-warning-soft px-4 py-3 text-[0.875rem] text-pretty text-warning-soft-foreground"
        >
          El texto sobre este color llega a {{ t.ratioText() }}:1, por debajo de 4,5:1 (WCAG AA).
          Los botones con este color se leerán mal: elige un color más claro o más oscuro antes de
          exportar.
        </p>
      } @else {
        <p class="text-[0.875rem] text-muted-foreground">
          Texto sobre el color principal: {{ t.ratioText() }}:1 (AA desde 4,5:1).
        </p>
      }
    }
    <p data-slot="primary-text-note" class="text-[0.875rem] text-pretty text-muted-foreground">
      El principal también es <strong class="font-semibold text-foreground">color de texto</strong>
      en algunos componentes: el elemento elegido del Tree, el contador de Tabs, la fila «Crear» del
      Combobox, el filtro de Data Table y Button
      <code class="rounded-[6px] bg-muted px-1.5 py-0.5 font-mono text-[0.8125rem]">link</code>. Con
      el violeta de fábrica pasan AA (4,70:1 lo más bajo); con un principal claro (amarillo, lima)
      pueden quedarse por debajo de 4,5:1 sobre el fondo. En modo claro, elige un tono más oscuro de
      tu color.
    </p>
    <div class="mt-2 flex items-center justify-between gap-2">
      <h3 id="export-preset" data-toc="Preset" class="text-[1rem] font-semibold">Preset</h3>
      <app-copy-button [text]="t.code()" label="Copiar preset" />
    </div>
    <app-code-block
      [code]="t.code()"
      lang="angular-ts"
      [copyable]="false"
      label="Preset del tema"
    />
    <div class="mt-2 flex items-center justify-between gap-2">
      <h3 id="export-css" data-toc="CSS" class="text-[1rem] font-semibold">CSS</h3>
      <app-copy-button [text]="t.css()" label="Copiar CSS" />
    </div>
    <app-code-block [code]="t.css()" lang="css" [copyable]="false" label="CSS del tema" />
  `,
  host: { class: 'flex flex-col gap-3.5' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ThemeExport {
  protected readonly editor = inject(THEME_EDITOR);
}
