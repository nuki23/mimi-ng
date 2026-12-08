import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MimiBadge } from '@/components/ui/badge';
import { MimiDropdownMenuImports } from '@/components/ui/dropdown-menu';
import type { MimiSize } from '@/components/ui/utils/size';
import { SiteSizeService } from '../core/site-size.service';
import { SiteIconButton } from './icon-button';

const SIZES: readonly MimiSize[] = ['sm', 'md', 'lg'];

/**
 * Los menús «Idioma» y «Tema» de la cabecera (diseño nuevo, 08/12/2026; D11), con el Dropdown Menu
 * de Mimi. Van en un chunk diferido (`@defer` en `site-header.html`): Dropdown Menu trae
 * `@angular/cdk/overlay`, `@angular/aria` y `tailwind-merge`, que no van en `main` (M.25). Mientras
 * carga, la cabecera pinta los mismos disparadores, iguales y sin menú.
 *
 * - **Idioma:** Español marcado; English desactivado con «Pronto» hasta la traducción (1.0-22).
 * - **Tema:** los temas que tiene el sitio (hoy, Mimi; los otros cuatro son la 1.0-21), el tamaño
 *   de los componentes (`sm · md · lg`, todo el sitio) y «Crea el tuyo · Próximamente».
 */
@Component({
  selector: 'app-site-header-menus',
  imports: [MimiDropdownMenuImports, MimiBadge, SiteIconButton],
  template: `
    <!--
      [align] y no align="end": el atributo se queda en el elemento y Chrome lo aplica como
      text-align: end al panel, que se monta dentro (fallo previo de Dropdown Menu, anotado en el
      informe de la tanda diseno-3a, 08/12/2026).
    -->
    <mimi-dropdown-menu [align]="'end'" aria-label="Idioma">
      <!-- En el teléfono, el idioma va en el menú (mobile-nav). -->
      <button
        type="button"
        appIconBtn="text"
        mimiDropdownMenuTrigger
        class="font-mono max-lg:hidden"
      >
        <!-- El nombre empieza por lo visible («ES»): 2.5.3, nombre que contiene la etiqueta. -->
        ES<span class="sr-only">, idioma: Español</span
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
        <mimi-menu-radio-group value="es" aria-label="Idioma">
          <mimi-menu-radio-item value="es">Español</mimi-menu-radio-item>
          <mimi-menu-radio-item value="en" disabled textValue="English">
            English
            <span mimiBadge variant="soft" tone="secondary" size="sm" class="ml-auto">Pronto</span>
          </mimi-menu-radio-item>
        </mimi-menu-radio-group>
      </ng-template>
    </mimi-dropdown-menu>

    <mimi-dropdown-menu [align]="'end'" aria-label="Tema" sheetTitle="Tema">
      <!-- Un solo disparador: con texto desde lg; en el teléfono, el punto en un botón de 44 px. -->
      <button
        type="button"
        appIconBtn="text"
        mimiDropdownMenuTrigger
        aria-label="Tema: Mimi"
        class="max-lg:size-11 max-lg:px-0"
      >
        <span
          aria-hidden="true"
          class="size-4 rounded-full border border-input bg-primary lg:size-2.5"
        ></span>
        <span aria-hidden="true" class="max-lg:hidden">Tema: Mimi</span>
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
      <ng-template mimiDropdownMenuContent>
        <mimi-menu-label>Tema</mimi-menu-label>
        <mimi-menu-radio-group value="mimi" aria-label="Tema">
          <mimi-menu-radio-item value="mimi" textValue="Mimi">
            <span class="flex flex-col">
              <span class="font-semibold">Mimi</span>
              <span class="text-xs text-muted-foreground"
                >El de siempre: violeta y grises malva</span
              >
            </span>
          </mimi-menu-radio-item>
        </mimi-menu-radio-group>
        <mimi-menu-separator />
        <mimi-menu-label>Tamaño de los componentes</mimi-menu-label>
        <mimi-menu-radio-group
          [value]="size.size()"
          (valueChange)="pickSize($event)"
          aria-label="Tamaño de los componentes"
        >
          @for (option of sizes; track option) {
            <mimi-menu-radio-item [value]="option" class="font-mono">{{
              option
            }}</mimi-menu-radio-item>
          }
        </mimi-menu-radio-group>
        <mimi-menu-separator />
        <mimi-menu-item disabled textValue="Crea el tuyo">
          Crea el tuyo
          <span mimiBadge variant="outline" size="sm" class="ml-auto">Próximamente</span>
        </mimi-menu-item>
      </ng-template>
    </mimi-dropdown-menu>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SiteHeaderMenus {
  protected readonly size = inject(SiteSizeService);
  protected readonly sizes = SIZES;

  protected pickSize(value: unknown): void {
    if (SIZES.includes(value as MimiSize)) this.size.set(value as MimiSize);
  }
}
