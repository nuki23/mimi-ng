import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  computed,
  inject,
  input,
} from '@angular/core';
import { Router } from '@angular/router';
import { MimiButton } from '@/components/ui/button';
import { MimiDropdownMenuImports } from '@/components/ui/dropdown-menu';
import { siteText } from '../i18n/locale';
import {
  type DocsNavKind,
  type DocsNavSection,
  DOCS_NAV,
  findDocsNavEntry,
} from '../layout/docs-nav';

/** Qué grupos del menú lista cada sección. */
const KINDS: Record<'docs' | 'components' | 'blocks', readonly DocsNavKind[]> = {
  docs: ['start', 'guides', 'ai'],
  components: ['components'],
  blocks: ['blocks'],
};

/**
 * El desplegable «Componentes · Button» del teléfono, encima del título (plantilla nueva, por
 * debajo de lg; diseño `ButtonMovil.dc.html`, 08/12/2026). Abre la lista de la sección actual
 * (componentes, Blocks o guías) en la hoja del Dropdown Menu, con la página actual marcada
 * (`menuitemradio` con `aria-checked`); elegir otra navega.
 */
@Component({
  selector: 'app-section-menu',
  imports: [MimiButton, MimiDropdownMenuImports],
  template: `
    @if (current(); as c) {
      <mimi-dropdown-menu
        presentation="sheet"
        [sheetTitle]="c.section"
        [aria-label]="c.section"
        (openChange)="onOpen($event)"
      >
        <button
          type="button"
          mimiBtn
          variant="soft"
          tone="secondary"
          mimiDropdownMenuTrigger
          data-slot="section-menu"
          class="h-11 w-full justify-between"
          [attr.aria-label]="text.sectionMenu.label(c.section, c.page)"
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
        <ng-template mimiDropdownMenuContent>
          <mimi-menu-radio-group
            [value]="c.path"
            (valueChange)="go($event)"
            [aria-label]="c.section"
          >
            @for (group of c.groups; track group.title) {
              <mimi-menu-label>{{ group.title }}</mimi-menu-label>
              @for (item of group.items; track item.path) {
                <mimi-menu-radio-item [value]="item.path" [textValue]="item.title">
                  {{ item.title }}
                </mimi-menu-radio-item>
              }
            }
          </mimi-menu-radio-group>
        </ng-template>
      </mimi-dropdown-menu>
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
  private readonly router = inject(Router);
  private readonly document = inject(DOCUMENT);

  protected readonly current = computed(() => {
    const entry = findDocsNavEntry(this.path(), this.nav());
    if (!entry) return null;
    const key =
      entry.section.kind === 'components' || entry.section.kind === 'blocks'
        ? entry.section.kind
        : 'docs';
    const groups = this.nav()
      .filter((s) => KINDS[key].includes(s.kind))
      .map((s) => ({ title: s.title, items: s.items.filter((i) => i.status === 'ready') }))
      .filter((s) => s.items.length);
    return {
      section: this.text.sectionMenu[key],
      page: entry.item.title,
      path: entry.item.path,
      groups,
    };
  });

  /**
   * Al abrir, el foco va a la página actual y la lista se desplaza hasta ella (con 40
   * componentes, la marcada quedaría fuera de la vista). Después del foco inicial del menú.
   */
  protected onOpen(open: boolean): void {
    if (!open) return;
    const win = this.document.defaultView;
    win?.requestAnimationFrame(() =>
      win.requestAnimationFrame(() => {
        const item = this.document.querySelector<HTMLElement>(
          '[role="menu"] [role="menuitemradio"][aria-checked="true"]',
        );
        // El ítem activo del menú (@angular/aria) no sigue al foco del DOM; sí al `mouseover`,
        // que lo hace activo. Así ↓ y ↑ siguen desde la página actual.
        item?.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
        item?.focus({ preventScroll: true });
        item?.scrollIntoView({ block: 'center' });
      }),
    );
  }

  protected go(path: unknown): void {
    if (typeof path === 'string' && path !== this.current()?.path) {
      void this.router.navigateByUrl(path);
    }
  }
}
