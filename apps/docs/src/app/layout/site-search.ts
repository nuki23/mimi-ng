import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  ElementRef,
  computed,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { Router } from '@angular/router';
import {
  MIMI_COMMAND_TEXT,
  MIMI_COMMAND_TEXT_EN,
  MIMI_COMMAND_TEXT_ES,
  MimiCommandImports,
  type MimiCommandGroup,
  type MimiCommandItem,
} from '@/components/ui/command';
import { MimiSheetImports } from '@/components/ui/sheet';
import { COMPONENTS_STYLES_WAIT_MS, afterComponentsStyles } from '../core/components-styles';
import { SitePresetService } from '../core/site-preset.service';
import { ThemeService } from '../core/theme.service';
import { SITE_LOCALE } from '../i18n/locale';
import { SHELL_TEXT, injectShellText } from './shell-text';
import { DOCS_NAV, type DocsNavItem, type DocsNavSection } from './docs-nav';
import { SiteIconButton } from './icon-button';
import { SEARCH_FIELD_CLASSES, shortcutLabel } from './site-search-trigger';

/**
 * El buscador en «Mimi» (docs/diseno/estilo-mimi/DISENO.md): el campo, redondo y dentro del panel;
 * las opciones, de radio 14, con el gris de lo resaltado. Son clases del sitio sobre las piezas de
 * Command; en «Simple» no van.
 */
const MIMI_SEARCH_CLASSES =
  '[--mimi-command-item-radius:14px] [--mimi-command-active:color-mix(in_srgb,var(--mimi-foreground)_8%,transparent)] [&_[data-slot=search]]:mx-2 [&_[data-slot=search]]:mt-2 [&_[data-slot=search]]:mb-0.5 [&_[data-slot=search]]:rounded-2xl [&_[data-slot=search]]:border [&_[data-slot=search]]:border-[color:var(--mimi-rim)] [&_[data-slot=search]]:bg-[color:var(--mimi-soft-bg)] [&_[data-slot=search]]:shadow-[shadow:var(--mimi-top-light)] [&_[data-slot=search]]:focus-within:border-[color:var(--mimi-rim-hover)] [&_[data-slot=search]]:focus-within:shadow-[shadow:0_0_0_3px_var(--mimi-ring-soft)]';

/**
 * El panel del escritorio: de vidrio, de radio 22 y más ancho. Al 92 % y no al 84 % del diseño: en
 * claro, con la página oscurecida detrás, los títulos de los grupos no llegaban a 4,5:1.
 */
const MIMI_DIALOG_CLASSES = `${MIMI_SEARCH_CLASSES} [--mimi-command-width:600px] [--mimi-command-top:min(88px,10dvh)] [--mimi-command-input-height:44px] rounded-[22px] bg-[color:color-mix(in_srgb,var(--mimi-popover)_92%,transparent)] backdrop-blur-[24px] backdrop-saturate-[1.8] [&_mimi-command]:bg-transparent`;

/** Lo que hace un resultado: ir a una página o una acción. */
export type SiteSearchData = { path: string } | { action: 'toggle-theme' | 'copy-install' };

/** El comando que copia la acción «Copiar». */
export const INSTALL_COMMAND = 'ng add @mimi-ng/cli';

/**
 * Componentes, Blocks y Guías, a partir del menú y por la ruta de cada página (no por los títulos
 * de las secciones, que cambian con el menú nuevo de la 1.0-20).
 */
export function searchGroups(
  nav: readonly DocsNavSection[],
  labels: { components: string; blocks: string; guides: string } = {
    components: 'Componentes',
    blocks: 'Blocks',
    guides: 'Guías',
  },
): MimiCommandGroup<SiteSearchData>[] {
  const all = nav.flatMap((s) => s.items).filter((item) => item.status === 'ready');
  const isComponent = (item: DocsNavItem) => item.path.startsWith('/docs/components/');
  const isBlock = (item: DocsNavItem) => item.path.startsWith('/docs/blocks/');
  return [
    { label: labels.components, items: pages(all.filter(isComponent)) },
    { label: labels.blocks, items: pages(all.filter(isBlock), true) },
    { label: labels.guides, items: pages(all.filter((i) => !isComponent(i) && !isBlock(i))) },
  ];
}

/** Páginas del menú como resultados. */
function pages(items: readonly DocsNavItem[], ids = false): MimiCommandItem<SiteSearchData>[] {
  return items.map((item) => {
    const id = item.path.split('/').pop()!;
    return {
      id: item.path,
      label: item.title,
      // Un Block se encuentra por su nombre o por su id (diseño, «Buscador Ctrl K»); los
      // componentes, también por su nombre en la URL (`date-picker`).
      keywords: ids ? [id, id.replace(/-/g, ' ')] : [id],
      data: { path: item.path },
    };
  });
}

/**
 * Buscador Ctrl K del sitio (5.8, D11; diseño nuevo, 08/12/2026, «Buscador Ctrl K»): el Command de
 * Mimi en un Dialog (`mimi-command-dialog`) o, en el teléfono, en un Sheet desde abajo (M.50), con
 * los resultados agrupados en Componentes, Blocks, Guías y Acciones. No distingue tildes (el filtro
 * de Command). Se abre con Ctrl K (⌘K en Mac) o con el campo de la cabecera. Va en un chunk diferido (`@defer` en `site-header.html`): Command trae
 * `@angular/aria`, el cdk y `tailwind-merge`, que no van en `main` (M.25).
 */
@Component({
  selector: 'app-site-search',
  imports: [MimiCommandImports, MimiSheetImports, SiteIconButton],
  providers: [
    // Los textos de Command en el idioma de la página, con los del buscador del sitio.
    {
      provide: MIMI_COMMAND_TEXT,
      useFactory: () => {
        const locale = inject(SITE_LOCALE);
        const t = SHELL_TEXT[locale].searchDialog;
        return {
          ...(locale === 'en' ? MIMI_COMMAND_TEXT_EN : MIMI_COMMAND_TEXT_ES),
          placeholder: t.placeholder,
          label: t.label,
          noResultsHint: t.noResultsHint,
        };
      },
    },
  ],
  template: `
    <!-- El campo de la cabecera (desde lg): abre el buscador. «max-lg:hidden» también fijo: el
         bloque diferido se crea antes de aplicar [class], y sin él, en el teléfono, se veía el
         campo sin estilos y la página se desplazaba de lado (CI de la 0.9.3, iPhone). -->
    <button
      type="button"
      data-slot="search-field"
      aria-haspopup="dialog"
      class="max-lg:hidden"
      [class]="fieldClasses"
      (click)="show()"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="m21 21-4.34-4.34" />
        <circle cx="11" cy="11" r="8" />
      </svg>
      <span class="min-w-0 flex-1 truncate text-start">{{ t.search }}</span>
      <kbd class="rounded-md border px-1.5 py-px font-mono text-[0.6875rem]">{{
        shortcutLabel
      }}</kbd>
    </button>
    <!-- En el teléfono: un botón de 44 px. Safari no lo enfoca al tocarlo: con focus(), el buscador
         sabe a quién devolver el foco. -->
    <button
      #searchButton
      type="button"
      appIconBtn="touch"
      aria-haspopup="dialog"
      [attr.aria-label]="t.searchLabel"
      class="lg:hidden"
      (click)="searchButton.focus(); show()"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="m21 21-4.34-4.34" />
        <circle cx="11" cy="11" r="8" />
      </svg>
    </button>

    <!-- El atajo lo atiende esta clase: elige entre el diálogo y la hoja. -->
    <mimi-command-dialog
      [(open)]="open"
      shortcut=""
      [class]="dialogClasses()"
      [items]="items()"
      (run)="run($event)"
    />

    <!-- En el teléfono, una hoja desde abajo (M.50): siempre tan alta como la deja el tope de
         Sheet (90 % o, con el teclado abierto, lo que queda a la vista), para que no salte al
         escribir. -->
    <mimi-sheet
      side="bottom"
      class="h-dvh [--mimi-sheet-max-h:90dvh]"
      [closeButton]="false"
      [aria-label]="t.searchDialog.label"
      [(open)]="sheet"
    >
      <ng-template mimiSheetContent>
        <!-- md, con 44 px por fila para el dedo y 16 px en el campo (con menos, el iPhone acerca
             la página al escribir). La lista llena lo que queda y el pie va siempre abajo. -->
        <mimi-command
          #sheetCommand
          size="md"
          [class]="sheetClasses()"
          style="
            --mimi-command-input-font-size: 1rem;
            --mimi-command-item-height: 2.75rem;
            --mimi-command-list-height: none;
          "
          [items]="items()"
          [aria-label]="t.searchDialog.label"
          (run)="sheet.set(false); run($event)"
        />
      </ng-template>
    </mimi-sheet>
    <p class="sr-only" role="status">{{ status() }}</p>
  `,
  host: { class: 'contents', '(document:keydown)': 'onShortcut($event)' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SiteSearch {
  private readonly router = inject(Router);
  private readonly theme = inject(ThemeService);
  private readonly preset = inject(SitePresetService);
  private readonly document = inject(DOCUMENT);
  private readonly window = this.document.defaultView;
  private readonly stylesWait = inject(COMPONENTS_STYLES_WAIT_MS);

  /** Abierto en el diálogo centrado. */
  readonly open = signal(false);
  /** Abierto en la hoja del teléfono. */
  readonly sheet = signal(false);
  private readonly sheetCommand = viewChild('sheetCommand', {
    read: ElementRef<HTMLElement>,
  });
  /** Lo que se anuncia después de una acción (por ejemplo, «Copiado»). */
  protected readonly status = signal('');

  private readonly mimi = computed(() => this.preset.preset() === 'mimi');
  protected readonly dialogClasses = computed(() => (this.mimi() ? MIMI_DIALOG_CLASSES : ''));
  protected readonly sheetClasses = computed(
    () =>
      `min-h-0 flex-1 rounded-none border-0 bg-transparent shadow-none [&_[data-slot=footer]]:mt-auto ${this.mimi() ? MIMI_SEARCH_CLASSES : ''}`,
  );
  protected readonly fieldClasses = SEARCH_FIELD_CLASSES;
  protected readonly shortcutLabel = shortcutLabel(this.window?.navigator.platform);

  protected readonly t = injectShellText();
  private readonly pageGroups: MimiCommandGroup<SiteSearchData>[] = searchGroups(
    DOCS_NAV,
    this.t.searchDialog.groups,
  );

  protected readonly items = computed<MimiCommandGroup<SiteSearchData>[]>(() => [
    ...this.pageGroups,
    {
      label: this.t.searchDialog.groups.actions,
      items: [
        {
          id: 'toggle-theme',
          label: this.theme.isDark() ? this.t.toLight : this.t.toDark,
          keywords: ['tema', 'modo', 'oscuro', 'claro', 'theme', 'mode', 'dark', 'light'],
          data: { action: 'toggle-theme' },
        },
        {
          id: 'copy-install',
          label: `${this.t.searchDialog.copy} ${INSTALL_COMMAND}`,
          keywords: ['instalar', 'cli', 'install'],
          data: { action: 'copy-install' },
        },
      ],
    },
  ]);

  constructor() {
    // Escape cierra la hoja también con texto, como el diálogo. Command lo borraría primero y no
    // deja pasar la tecla, así que se escucha antes que él (en captura).
    effect(() => {
      this.sheetCommand()?.nativeElement.addEventListener(
        'keydown',
        (event: KeyboardEvent) => {
          if (event.key !== 'Escape' || event.isComposing) return;
          event.preventDefault();
          event.stopPropagation();
          this.sheet.set(false);
        },
        { capture: true },
      );
    });
  }

  /**
   * Abre el buscador: la hoja si la pantalla es de teléfono (el corte de las hojas de Mimi). Las
   * clases de Command están en la hoja de los componentes, no en el CSS global (M.55): se abre
   * cuando llega, para no verse ni un fotograma sin estilos.
   */
  protected show(): void {
    afterComponentsStyles(this.document, this.stylesWait, () => {
      const phone = this.window?.matchMedia?.('(max-width: 639.98px)').matches;
      (phone ? this.sheet : this.open).set(true);
    });
  }

  /** Ctrl K (⌘K en Mac) lo abre y lo cierra. */
  protected onShortcut(event: KeyboardEvent): void {
    if (event.defaultPrevented || event.repeat || event.key.toLowerCase() !== 'k') return;
    if (!(event.metaKey || event.ctrlKey) || event.altKey || event.shiftKey) return;
    event.preventDefault();
    if (this.open() || this.sheet()) {
      this.open.set(false);
      this.sheet.set(false);
    } else this.show();
  }

  protected run(item: MimiCommandItem<SiteSearchData>): void {
    const data = item.data;
    if (!data) return;
    if ('path' in data) {
      void this.router.navigateByUrl(data.path);
    } else if (data.action === 'toggle-theme') {
      this.theme.toggle();
    } else {
      void this.copy(INSTALL_COMMAND);
    }
  }

  private async copy(text: string): Promise<void> {
    try {
      await this.window?.navigator.clipboard.writeText(text);
      this.status.set(`${this.t.searchDialog.copied}: ${text}`);
    } catch {
      this.status.set(this.t.searchDialog.copyFailed);
    }
  }
}
