import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MimiBadge } from '@/components/ui/badge';
import { MimiDropdownMenuImports } from '@/components/ui/dropdown-menu';
import type { MimiSize } from '@/components/ui/utils/size';
import { SITE_PRESETS, SitePresetService } from '../core/site-preset.service';
import { SiteSizeService } from '../core/site-size.service';
import { LANGUAGES, SITE_LOCALE } from '../i18n/locale';
import { SiteLocaleService } from '../i18n/site-locale.service';
import { SiteIconButton } from './icon-button';
import { injectShellText } from './shell-text';

const SIZES: readonly MimiSize[] = ['sm', 'md', 'lg'];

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
  imports: [MimiDropdownMenuImports, MimiBadge, SiteIconButton],
  template: `
    <!-- align="end" como atributo funciona desde el arreglo de Dropdown Menu del 08/12/2026. -->
    <mimi-dropdown-menu align="end" [aria-label]="t.language">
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
        <!-- Elegir el otro idioma abre la misma página en ese idioma (recarga; 1.0-22). -->
        <mimi-menu-radio-group
          [value]="locale"
          (valueChange)="pickLocale($event)"
          [aria-label]="t.language"
        >
          @for (option of languages; track option.locale) {
            <!-- lang en la opción misma: es lo que lee el lector de pantalla al enfocarla. -->
            <mimi-menu-radio-item [value]="option.locale" [attr.lang]="option.locale">{{
              option.name
            }}</mimi-menu-radio-item>
          }
        </mimi-menu-radio-group>
      </ng-template>
    </mimi-dropdown-menu>

    <mimi-dropdown-menu
      align="end"
      [aria-label]="t.theme"
      [sheetTitle]="t.theme"
      class="w-[290px] p-1.5"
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
      <!-- Diseño del 08/12/2026 (docs/diseno/sitio-nuevo.md, «Cabecera»; Button.dc.html). -->
      <ng-template mimiDropdownMenuContent>
        <mimi-menu-radio-group
          [value]="preset.preset()"
          (valueChange)="pickPreset($event)"
          [aria-label]="t.theme"
        >
          @for (theme of themes; track theme.id) {
            <mimi-menu-radio-item [value]="theme.id" [textValue]="theme.name" [class]="themeItem">
              <span class="flex min-w-0 flex-1 items-center gap-2.5 text-left">
                <!-- Las tres franjas del tema, con sus propios colores (tokens). -->
                <span aria-hidden="true" data-slot="swatch" class="flex shrink-0">
                  <span class="h-6 w-3.5 rounded-l-[4px] border border-border bg-background"></span>
                  <span class="h-6 w-3.5 border-y border-border bg-primary"></span>
                  <span class="h-6 w-3.5 rounded-r-[4px] border border-border bg-foreground"></span>
                </span>
                <span class="flex min-w-0 flex-1 flex-col">
                  <span class="text-sm font-semibold">{{ theme.name }}</span>
                  <span
                    class="text-xs whitespace-normal text-[color:var(--mimi-highlight-muted,var(--mimi-muted-foreground))]"
                    >{{ t.themes[theme.id] }}</span
                  >
                </span>
                <svg
                  data-slot="check"
                  class="size-4 shrink-0 text-primary [display:var(--mimi-list-check,block)] forced-colors:block"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2.5"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  aria-hidden="true"
                >
                  <path d="M20 6 9 17l-5-5" />
                </svg>
              </span>
            </mimi-menu-radio-item>
          }
        </mimi-menu-radio-group>
        <mimi-menu-separator />
        <!-- La etiqueta encima y sm · md · lg en una fila: un grupo de menuitemradio. -->
        <mimi-menu-label class="pt-2 text-xs font-normal tracking-normal normal-case">
          {{ t.size }}
        </mimi-menu-label>
        <mimi-menu-radio-group
          [value]="size.size()"
          (valueChange)="pickSize($event)"
          [aria-label]="t.size"
          data-slot="size-segmented"
          class="mx-2 mb-1.5 flex-row gap-0.5 rounded-[var(--mimi-radius)] bg-muted p-0.5"
        >
          @for (option of sizes; track option) {
            <mimi-menu-radio-item [value]="option" [class]="sizeItem">{{
              option
            }}</mimi-menu-radio-item>
          }
        </mimi-menu-radio-group>
        <mimi-menu-separator />
        <mimi-menu-item disabled [textValue]="t.create" class="min-h-11">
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
          <span class="flex w-full items-center gap-2">
            {{ t.create }}
            <span mimiBadge variant="outline" size="sm" class="ml-auto">{{ t.comingSoon }}</span>
          </span>
        </mimi-menu-item>
      </ng-template>
    </mimi-dropdown-menu>
  `,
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
   * Fila de un tema: alta, sin el punto del radio. El elegido, en violeta suave con borde; en
   * «Simple» y en alto contraste, con el check de la derecha.
   */
  protected readonly themeItem =
    'h-auto! min-h-12 py-2 aria-checked:bg-[color:var(--mimi-selected-bg,transparent)] aria-checked:text-[color:var(--mimi-selected-fg,inherit)] aria-checked:shadow-[shadow:var(--mimi-selected-shadow,0_0_transparent)] [&>[data-slot=menu-mark]]:hidden [&:not([aria-checked=true])_[data-slot=check]]:invisible';
  /** Un botón del control segmentado: el elegido, como el tema elegido; en mono, centrado. */
  protected readonly sizeItem =
    'h-8 flex-1 justify-center px-0 font-mono text-[0.8125rem] text-muted-foreground [&>[data-slot=menu-mark]]:hidden [&>span]:flex-none aria-checked:bg-[color:var(--mimi-selected-bg,var(--mimi-background))] aria-checked:text-[color:var(--mimi-selected-fg,var(--mimi-foreground))] aria-checked:shadow-[shadow:var(--mimi-selected-shadow,0_1px_3px_0_rgb(0_0_0/0.1),0_1px_2px_-1px_rgb(0_0_0/0.1))]';

  protected pickPreset(value: unknown): void {
    const option = SITE_PRESETS.find((p) => p.id === value);
    if (option) void this.preset.set(option.id);
  }

  protected pickSize(value: unknown): void {
    if (SIZES.includes(value as MimiSize)) this.size.set(value as MimiSize);
  }
}
