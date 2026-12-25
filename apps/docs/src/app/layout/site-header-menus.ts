import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MimiBadge } from '@/components/ui/badge';
import { MimiDropdownMenuImports } from '@/components/ui/dropdown-menu';
import { MimiListPill } from '@/components/ui/utils/list-pill';
import type { MimiSize } from '@/components/ui/utils/size';
import { SITE_PRESETS, type SitePreset, SitePresetService } from '../core/site-preset.service';
import { SiteSizeService } from '../core/site-size.service';
import { LANGUAGES, SITE_LOCALE } from '../i18n/locale';
import { SiteLocaleService } from '../i18n/site-locale.service';
import { SiteIconButton } from './icon-button';
import { injectShellText } from './shell-text';

const SIZES: readonly MimiSize[] = ['sm', 'md', 'lg'];
/** El anillo del foco de teclado también en lo elegido: su sombra (el borde violeta) lo tapaba. */
const CHECKED_RING =
  'in-data-[nav=keyboard]:aria-checked:focus-visible:shadow-[shadow:inset_0_0_0_calc(var(--mimi-focus-ring-width,3px)_-_1px)_var(--mimi-ring)]';
const SWATCH =
  'flex shrink-0 [&>*]:size-[18px] [&>*]:rounded-full [&>*]:border-2 [&>*]:border-[color:var(--mimi-popover)] [&>:last-child]:-ml-[7px]';

/** El check de lo elegido: solo en «Simple» y en alto contraste; en «Mimi» lo dice la píldora. */
@Component({
  selector: 'svg[appMenuCheck]',
  template: '<svg:path d="M20 6 9 17l-5-5" />',
  host: {
    'data-slot': 'check',
    class:
      'size-4 shrink-0 text-primary [display:var(--mimi-list-check,block)] forced-colors:block',
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    'stroke-width': '2.5',
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
    'aria-hidden': 'true',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MenuCheck {}

/**
 * Los menús «Idioma» y «Tema» de la cabecera (diseño nuevo, 08/12/2026; D11), con el Dropdown Menu
 * de Mimi. Van en un chunk diferido (`@defer` en `site-header.html`): Dropdown Menu trae
 * `@angular/cdk/overlay`, `@angular/aria` y `tailwind-merge`, que no van en `main` (M.25). Mientras
 * carga, la cabecera pinta los mismos disparadores, iguales y sin menú.
 *
 * - **Idioma:** Español e English (1.0-22): el actual marcado; el otro abre la misma página en ese
 *   idioma, recargando (`switchLocale`).
 * - **Tema:** los temas que tiene el sitio (Mimi y Simple; los otros son la 1.0-21), el tamaño
 *   de los componentes (`sm · md · lg`, todo el sitio) y «Crea el tuyo · Próximamente».
 */
@Component({
  selector: 'app-site-header-menus',
  imports: [MimiDropdownMenuImports, MimiBadge, MimiListPill, MenuCheck, SiteIconButton],
  template: `
    <!-- align="end" como atributo funciona desde el arreglo de Dropdown Menu del 08/12/2026. -->
    <mimi-dropdown-menu
      align="end"
      [aria-label]="t.language"
      class="w-[13.125rem] p-1.5 sm:[--mimi-list-h:2.5rem]!"
    >
      <!-- En el teléfono, el idioma va en el menú (mobile-nav). -->
      <button
        type="button"
        appIconBtn="text"
        mimiDropdownMenuTrigger
        class="font-mono max-lg:hidden"
      >
        <!-- El nombre empieza por lo visible («ES»): 2.5.3, nombre que contiene la etiqueta. -->
        {{ t.languageCode }}<span class="sr-only">{{ t.languageName }}</span
        ><svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
      <ng-template mimiDropdownMenuContent>
        <!-- Elegir el otro idioma abre la misma página en ese idioma (recarga; 1.0-22). La misma
             píldora que el menú «Tema»: vuelve al idioma de la página. -->
        <mimi-menu-radio-group
          mimiListPill="return"
          [value]="locale"
          (valueChange)="pickLocale($event)"
          [aria-label]="t.language"
          class="relative isolate gap-1"
        >
          @for (option of languages; track option.locale) {
            <!-- lang en la opción misma: es lo que lee el lector de pantalla al enfocarla. -->
            <mimi-menu-radio-item
              [value]="option.locale"
              [attr.lang]="option.locale"
              [textValue]="option.name"
              [class]="themeItem"
            >
              <span class="flex min-w-0 flex-1 items-center gap-2.5 text-left">
                <span class="min-w-0 flex-1 truncate">{{ option.name }}</span>
                <svg appMenuCheck></svg>
              </span>
            </mimi-menu-radio-item>
          }
        </mimi-menu-radio-group>
      </ng-template>
    </mimi-dropdown-menu>

    <mimi-dropdown-menu
      align="end"
      [aria-label]="t.theme"
      [sheetTitle]="t.theme"
      class="w-[15.625rem] max-w-[calc(100vw_-_1rem)] p-1.5 sm:[--mimi-list-h:2.5rem]!"
    >
      <!-- Un solo disparador: con texto desde lg; en el teléfono, el punto en un botón de 44 px. -->
      <button
        type="button"
        appIconBtn="text"
        mimiDropdownMenuTrigger
        [attr.aria-label]="t.theme + ': ' + preset.name()"
        class="max-lg:size-11 max-lg:px-0"
      >
        <span
          aria-hidden="true"
          class="size-4 rounded-full border border-input bg-primary lg:size-2.5"
        ></span>
        <span aria-hidden="true" class="max-lg:hidden">{{ t.theme }}: {{ preset.name() }}</span>
        <svg
          class="max-lg:hidden"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
      <!-- Diseño del 24/12/2026 (docs/diseno/estilo-mimi/DISENO.md, «Ajustes 0.11.0»): solo el
           nombre; cómo es cada tema lo dice la página «Tema». -->
      <ng-template mimiDropdownMenuContent>
        <!-- Una sola píldora: sigue al puntero y al teclado, y vuelve al tema elegido. -->
        <mimi-menu-radio-group
          mimiListPill="return"
          [value]="preset.preset()"
          (valueChange)="pickPreset($event)"
          [aria-label]="t.theme"
          class="relative isolate gap-1"
        >
          @for (theme of themes; track theme.id) {
            <mimi-menu-radio-item [value]="theme.id" [textValue]="theme.name" [class]="themeItem">
              <span class="flex min-w-0 flex-1 items-center gap-2.5 text-left">
                <!-- Dos círculos: Mimi, del color principal; Simple, en gris (tokens). -->
                <span aria-hidden="true" data-slot="swatch" [class]="swatch[theme.id]">
                  <span></span><span></span>
                </span>
                <span class="min-w-0 flex-1 truncate">{{ theme.name }}</span>
                <svg appMenuCheck></svg>
              </span>
            </mimi-menu-radio-item>
          }
        </mimi-menu-radio-group>
        <mimi-menu-separator class="mx-1.5 my-2" />
        <!-- La etiqueta encima y sm · md · lg en una fila: un grupo de menuitemradio.
             data-list-pill: la píldora del menú no entra aquí (en un control segmentado, solo se
             marca lo elegido). -->
        <mimi-menu-label
          class="px-2 pt-0 pb-2 text-[0.78125rem] font-normal tracking-normal normal-case"
        >
          {{ t.size }}
        </mimi-menu-label>
        <mimi-menu-radio-group
          [value]="size.size()"
          (valueChange)="pickSize($event)"
          [aria-label]="t.size"
          data-slot="size-segmented"
          data-list-pill
          [class]="segmented"
        >
          @for (option of sizes; track option) {
            <mimi-menu-radio-item [value]="option" [class]="sizeItem">{{
              option
            }}</mimi-menu-radio-item>
          }
        </mimi-menu-radio-group>
        <mimi-menu-separator class="mx-1.5 my-2" />
        <!-- Con el texto ampliado, la insignia baja a otra línea y la fila crece (1.4.4). -->
        <mimi-menu-item
          disabled
          [textValue]="t.create"
          class="h-auto min-h-[var(--mimi-menu-item-h,var(--mimi-menu-item-height,32px))] py-1 [&>span]:whitespace-normal"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            aria-hidden="true"
          >
            <path d="M12 5v14M5 12h14" />
          </svg>
          <span class="flex w-full flex-wrap items-center gap-x-2 gap-y-1">
            {{ t.create }}
            <span mimiBadge variant="outline" size="sm" class="ml-auto">{{ t.comingSoon }}</span>
          </span>
        </mimi-menu-item>
      </ng-template>
    </mimi-dropdown-menu>
  `,
  // Los dos botones, en la fila de la cabecera, con su separación (como mientras carga).
  host: { class: 'contents [&>mimi-dropdown-menu]:contents' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SiteHeaderMenus {
  protected readonly size = inject(SiteSizeService);
  protected readonly sizes = SIZES;
  protected readonly preset = inject(SitePresetService);
  protected readonly themes = SITE_PRESETS;
  protected readonly t = injectShellText();
  protected readonly locale = inject(SITE_LOCALE);
  protected readonly languages = LANGUAGES;
  private readonly siteLocale = inject(SiteLocaleService);

  protected pickLocale(value: unknown): void {
    const option = LANGUAGES.find((l) => l.locale === value);
    if (option) this.siteLocale.switchTo(option.locale);
  }
  /**
   * Fila de un tema o de un idioma (40 px; 44 en la hoja), sin el punto del radio. El elegido, en
   * violeta suave con borde (lo pinta la píldora; sin deslizamiento, la fila); en «Simple» y en
   * alto contraste, con el check de la derecha.
   */
  protected readonly themeItem = [
    '[&>[data-slot=menu-mark]]:hidden [&:not([aria-checked=true])_[data-slot=check]]:invisible',
    'aria-checked:font-[weight:var(--mimi-selected-font-weight,600)] aria-checked:text-[color:var(--mimi-selected-fg,inherit)]',
    'aria-checked:[--mimi-pill-bg:var(--mimi-selected-bg,var(--mimi-highlight-bg,var(--mimi-accent)))] aria-checked:bg-[color:var(--mimi-pill-paint,var(--mimi-selected-bg,transparent))] aria-checked:shadow-[shadow:var(--mimi-pill-edge,var(--mimi-selected-shadow,0_0_transparent))]',
    CHECKED_RING,
  ].join(' ');

  /** Los dos círculos de cada tema: 18 px, uno sobre otro, con un filo del color del panel. */
  protected readonly swatch: Record<SitePreset, string> = {
    mimi: `${SWATCH} [&>:first-child]:bg-primary [&>:last-child]:bg-[color:color-mix(in_srgb,var(--mimi-primary)_42%,var(--mimi-popover))]`,
    simple: `${SWATCH} [&>:first-child]:bg-muted-foreground [&>:last-child]:bg-[color:color-mix(in_srgb,var(--mimi-muted-foreground)_35%,var(--mimi-popover))]`,
  };

  /**
   * El control segmentado, como Toggle Group: 38 px por fuera y piezas de 28 (en la hoja, 54 y 44).
   * Las esquinas son paralelas: `mimi-shape` da el radio de la pieza y la caja le suma 4 px y el
   * borde. `--mimi-pill-paint`, a su valor inicial: aquí cada pieza pinta su fondo.
   */
  protected readonly segmented = [
    'mimi-shape [--mimi-input-h:38px]! max-sm:[--mimi-input-h:54px]! [--mimi-pill-paint:initial]',
    'mx-0.5 mb-0.5 flex-row gap-0.5 p-1 rounded-[calc(var(--mimi-group-piece-radius,var(--mimi-radius))_+_4px_+_var(--mimi-rim-width,0px))]',
    'border-[length:var(--mimi-rim-width,0px)] border-[color:var(--mimi-rim,transparent)] bg-[color:var(--mimi-soft-bg,var(--mimi-muted))]',
  ].join(' ');
  protected readonly sizeItem = [
    'h-7 flex-1 justify-center px-0 text-[0.8125rem] font-medium text-muted-foreground hover:text-foreground focus-visible:text-foreground rounded-[var(--mimi-group-piece-radius,var(--mimi-radius))]',
    '[--mimi-pill-bg:var(--mimi-group-hover,color-mix(in_oklab,var(--mimi-foreground)_6%,transparent))] [&>[data-slot=menu-mark]]:hidden [&>span]:flex-none',
    'forced-colors:aria-checked:underline aria-checked:font-semibold aria-checked:text-[color:var(--mimi-selected-fg,var(--mimi-foreground))] aria-checked:bg-[color:var(--mimi-selected-bg,var(--mimi-background))] aria-checked:[--mimi-pill-bg:var(--mimi-selected-bg,var(--mimi-background))]',
    'aria-checked:shadow-[shadow:var(--mimi-selected-shadow,0_1px_3px_0_rgb(0_0_0/0.1),0_1px_2px_-1px_rgb(0_0_0/0.1))]',
    CHECKED_RING,
  ].join(' ');

  protected pickPreset(value: unknown): void {
    const option = SITE_PRESETS.find((p) => p.id === value);
    if (option) void this.preset.set(option.id);
  }

  protected pickSize(value: unknown): void {
    if (SIZES.includes(value as MimiSize)) this.size.set(value as MimiSize);
  }
}
