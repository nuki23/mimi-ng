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
import { injectIsEnglish, injectThemeText } from './theme-text';

/** «Personalizar»: el color principal, el radio y la densidad. */
@Component({
  selector: 'app-theme-customize',
  imports: [MimiToggleGroupImports],
  template: `
    @let t = editor;
    <div class="flex flex-col gap-2">
      <span id="theme-primary" class="text-[0.875rem] font-medium">{{ tx.primary }}</span>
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
            class="mimi-shape size-8 cursor-pointer rounded-[var(--mimi-field-radius,6px)] border border-input bg-transparent p-1 [&::-moz-color-swatch]:rounded-full [&::-webkit-color-swatch]:rounded-full [&::-webkit-color-swatch-wrapper]:p-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            [value]="t.custom()"
            (input)="t.pickCustom($event)"
          />
          {{ tx.custom }}
        </label>
      </div>
    </div>
    <div class="flex flex-wrap gap-6">
      <div class="flex flex-col gap-2">
        <span id="theme-radius" class="text-[0.875rem] font-medium">{{ tx.radius }}</span>
        <mimi-toggle-group aria-labelledby="theme-radius" [(value)]="t.radius">
          @for (r of t.radii; track r.value) {
            <button [mimiToggleGroupItem]="r.value">{{ r.label }}</button>
          }
        </mimi-toggle-group>
      </div>
      <div class="flex flex-col gap-2">
        <span id="theme-density" class="text-[0.875rem] font-medium">{{ tx.density }}</span>
        <mimi-toggle-group aria-labelledby="theme-density" [(value)]="t.density">
          @for (d of t.densities; track d.value) {
            <button [mimiToggleGroupItem]="d.value">{{ d.label }}</button>
          }
        </mimi-toggle-group>
      </div>
    </div>
  `,
  // Los controles, en una tarjeta del sitio (sin la luz), como el panel del diseño del editor.
  host: { class: 'flex flex-col gap-5 rounded-card border bg-card p-4 sm:p-5' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ThemeCustomize {
  protected readonly editor = inject(THEME_EDITOR);
  protected readonly tx = injectThemeText();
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
        {{ tx.siteDark }}
      </p>
    } @else {
      <mimi-toggle-group class="max-w-xs" [aria-label]="tx.previewMode" [(value)]="t.previewMode">
        <button mimiToggleGroupItem="light">{{ tx.light }}</button>
        <button mimiToggleGroupItem="dark">{{ tx.dark }}</button>
      </mimi-toggle-group>
    }
    <div
      data-slot="theme-preview"
      class="rounded-card border bg-background p-4 text-foreground sm:p-6"
      [class.dark]="t.previewDark()"
    >
      <div mimiCard class="mx-auto flex max-w-md flex-col">
        <div mimiCardHeader>
          <h3 mimiCardTitle>{{ tx.card.title }}</h3>
          <p mimiCardDescription>{{ tx.card.description }}</p>
        </div>
        <div mimiCardContent class="flex flex-col gap-4">
          <input mimiInput [attr.aria-label]="tx.card.name" [placeholder]="tx.card.name" />
          <div class="flex flex-wrap items-center gap-2">
            <span mimiBadge>{{ tx.card.new }}</span>
            <span mimiBadge variant="soft">Beta</span>
            <span mimiBadge variant="outline">v0.3</span>
          </div>
          <div class="flex flex-wrap items-center gap-4 text-[0.875rem]">
            <label class="inline-flex items-center gap-2"
              ><mimi-switch [checked]="true" />{{ tx.card.public }}</label
            >
            <label class="inline-flex items-center gap-2"
              ><mimi-checkbox [checked]="true" />{{ tx.card.notices }}</label
            >
          </div>
          <mimi-toggle-group [aria-label]="tx.card.visibility" value="team">
            <button mimiToggleGroupItem="me">{{ tx.card.me }}</button>
            <button mimiToggleGroupItem="team">{{ tx.card.team }}</button>
            <button mimiToggleGroupItem="all">{{ tx.card.all }}</button>
          </mimi-toggle-group>
        </div>
        <div mimiCardFooter class="flex justify-end gap-2">
          <button mimiBtn variant="outline">{{ tx.card.cancel }}</button>
          <button mimiBtn>{{ tx.card.create }}</button>
        </div>
      </div>
    </div>
  `,
  host: { class: 'flex flex-col gap-5' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ThemePreview {
  protected readonly editor = inject(THEME_EDITOR);
  protected readonly tx = injectThemeText();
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
          {{ tx.lowContrast(t.ratioText()) }}
        </p>
      } @else {
        <p class="text-[0.875rem] text-muted-foreground">
          {{ tx.contrast(t.ratioText()) }}
        </p>
      }
    }
    <p data-slot="primary-text-note" class="text-[0.875rem] text-pretty text-muted-foreground">
      @if (en) {
        The primary is also a
        <strong class="font-semibold text-foreground">text color</strong> in some components: the
        selected Tree item, the Tabs counter, the Combobox "Create" row, the Data Table filter and
        Button
        <code class="rounded-[6px] bg-muted px-1.5 py-0.5 font-mono text-[0.8125rem]">link</code>.
        With the default violet they pass AA (4.70:1 at the lowest); with a light primary (yellow,
        lime) they can fall below 4.5:1 on the background. In light mode, pick a darker shade of
        your color.
      } @else {
        El principal también es
        <strong class="font-semibold text-foreground">color de texto</strong> en algunos
        componentes: el elemento elegido del Tree, el contador de Tabs, la fila «Crear» del
        Combobox, el filtro de Data Table y Button
        <code class="rounded-[6px] bg-muted px-1.5 py-0.5 font-mono text-[0.8125rem]">link</code>.
        Con el violeta de fábrica pasan AA (4,70:1 lo más bajo); con un principal claro (amarillo,
        lima) pueden quedarse por debajo de 4,5:1 sobre el fondo. En modo claro, elige un tono más
        oscuro de tu color.
      }
    </p>
    <div class="mt-2 flex items-center justify-between gap-2">
      <h3 id="export-preset" data-toc="Preset" class="text-[1rem] font-semibold">Preset</h3>
      <app-copy-button [text]="t.code()" [label]="tx.copyPreset" />
    </div>
    <app-code-block
      [code]="t.code()"
      lang="angular-ts"
      [copyable]="false"
      [label]="tx.presetCode"
    />
    <div class="mt-2 flex items-center justify-between gap-2">
      <h3 id="export-css" data-toc="CSS" class="text-[1rem] font-semibold">CSS</h3>
      <app-copy-button [text]="t.css()" [label]="tx.copyCss" />
    </div>
    <app-code-block [code]="t.css()" lang="css" [copyable]="false" [label]="tx.cssCode" />
  `,
  host: { class: 'flex flex-col gap-3.5' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ThemeExport {
  protected readonly editor = inject(THEME_EDITOR);
  protected readonly tx = injectThemeText();
  protected readonly en = injectIsEnglish();
}
