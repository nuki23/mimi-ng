import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Directive,
  DOCUMENT,
  ElementRef,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { Router } from '@angular/router';
import { MimiButton } from '@/components/ui/button';
import { MimiCommand, type MimiCommandGroup, type MimiCommandItem } from '@/components/ui/command';
import { MimiSheetImports } from '@/components/ui/sheet';
import { siteText } from '../i18n/locale';
import {
  type DocsNavKind,
  type DocsNavSection,
  DOCS_NAV,
  findDocsNavEntry,
} from '../layout/docs-nav';

/**
 * Escape con el filtro vacío cierra la hoja. Command corta la propagación de Escape (lo usa para
 * borrar el texto, y para cerrar solo su propio diálogo, Command Dialog), así que la hoja no lo
 * ve: se escucha en la fase de captura. Con texto, no hace nada y Command lo borra.
 */
@Directive({ selector: '[appEmptyEscape]' })
export class EmptyEscape {
  readonly appEmptyEscape = output<void>();

  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const listener = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.altKey || event.ctrlKey || event.metaKey) return;
      const field = event.target as HTMLInputElement | null;
      if (field?.tagName === 'INPUT' && field.value) return;
      event.preventDefault();
      event.stopPropagation();
      this.appEmptyEscape.emit();
    };
    host.addEventListener('keydown', listener, true);
    inject(DestroyRef).onDestroy(() => host.removeEventListener('keydown', listener, true));
  }
}

/** Qué grupos del menú lista cada sección. */
const KINDS: Record<'docs' | 'components' | 'blocks', readonly DocsNavKind[]> = {
  docs: ['start', 'guides', 'ai'],
  components: ['components'],
  blocks: ['blocks'],
};

/**
 * El desplegable «Componentes · Button» del teléfono, encima del título (plantilla nueva, por
 * debajo de lg; diseño `ButtonMovil.dc.html`, 08/12/2026). Abre una hoja inferior con «Filtrar…»
 * y la lista de la sección actual (componentes, Blocks o guías), con la página actual marcada
 * («Actual») y a la vista; elegir otra navega. La lista es el Command de Mimi (combobox y
 * listbox de @angular/aria): se escribe para filtrar, ↑ ↓ y Enter eligen, Escape cierra la hoja y
 * el foco vuelve al botón.
 */
@Component({
  selector: 'app-section-menu',
  imports: [EmptyEscape, MimiButton, MimiCommand, MimiSheetImports],
  template: `
    @if (current(); as c) {
      <button
        type="button"
        mimiBtn
        variant="soft"
        tone="secondary"
        data-slot="section-menu"
        class="h-11 w-full justify-between"
        aria-haspopup="dialog"
        [attr.aria-expanded]="open()"
        [attr.aria-label]="text.sectionMenu.label(c.section, c.page)"
        (click)="show()"
      >
        <span class="truncate">{{ c.section }} · {{ c.page }}</span>
        <svg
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
      <!-- De borde a borde, como la hoja de Select y de los menús (sin el margen de Sheet). -->
      <mimi-sheet
        side="bottom"
        class="rounded-b-none border-x-0 border-b-0 pb-[env(safe-area-inset-bottom)] [--mimi-sheet-inset:0px]"
        [closeButton]="false"
        [aria-label]="c.section"
        [(open)]="open"
      >
        <ng-template mimiSheetContent>
          <!-- md con el alto del diseño: 44 px de área táctil (receta de «una zona», Tamaños); la
               fila del buscador, 45 px con su borde de 1 px. -->
          <mimi-command
            data-slot="section-filter"
            size="md"
            class="max-h-[min(38.75rem,80dvh)] rounded-none border-0 shadow-none [--mimi-command-input-height:2.8125rem] [--mimi-command-item-height:2.75rem] [&_[data-slot=footer]]:hidden"
            [items]="c.groups"
            [placeholder]="text.sectionMenu.filter"
            [aria-label]="text.sectionMenu.filterLabel(c.section)"
            (run)="go($event)"
            (appEmptyEscape)="open.set(false)"
          />
        </ng-template>
      </mimi-sheet>
    }
  `,
  // Con estilos del componente y no con `block lg:hidden`: `components.css` va después del CSS
  // global y su `.block` le ganaba a `lg:hidden` (se veía en escritorio).
  styles: ':host { display: block } @media (width >= 64rem) { :host { display: none } }',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SectionMenu {
  /** La ruta de la página (sin fragmento ni query). */
  readonly path = input.required<string>();
  /** El menú del sitio (en las pruebas, otro). */
  readonly nav = input<DocsNavSection[]>(DOCS_NAV);

  protected readonly text = siteText();
  protected readonly open = signal(false);
  private readonly router = inject(Router);
  private readonly document = inject(DOCUMENT);

  protected readonly current = computed(() => {
    const entry = findDocsNavEntry(this.path(), this.nav());
    if (!entry) return null;
    const key =
      entry.section.kind === 'components' || entry.section.kind === 'blocks'
        ? entry.section.kind
        : 'docs';
    const groups: MimiCommandGroup<string>[] = this.nav()
      .filter((s) => KINDS[key].includes(s.kind))
      .map((s) => ({
        label: s.title,
        items: s.items
          .filter((i) => i.status === 'ready')
          .map((i): MimiCommandItem<string> => ({
            id: i.path,
            label: i.title,
            // Los Blocks también se encuentran por su id (login-01).
            keywords: i.hint ? [i.hint] : undefined,
            shortcut: i.path === entry.item.path ? [this.text.sectionMenu.current] : undefined,
            data: i.path,
          })),
      }))
      .filter((s) => s.items.length);
    return {
      section: this.text.sectionMenu[key],
      page: entry.item.title,
      path: entry.item.path,
      groups,
    };
  });

  /** Abre la hoja y, con 40 componentes, lleva la página actual a la vista. */
  protected show(): void {
    this.open.set(true);
    const win = this.document.defaultView;
    win?.requestAnimationFrame(() =>
      win.requestAnimationFrame(() => {
        const mark = this.document.querySelector<HTMLElement>(
          '[data-slot="section-filter"] [role="option"]:has([data-slot="shortcut"])',
        );
        mark?.scrollIntoView({ block: 'center' });
      }),
    );
  }

  protected go(item: MimiCommandItem<unknown>): void {
    this.open.set(false);
    const path = item.data;
    if (typeof path === 'string' && path !== this.current()?.path) {
      void this.router.navigateByUrl(path);
    }
  }
}
