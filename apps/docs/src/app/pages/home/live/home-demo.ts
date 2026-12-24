import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  signal,
} from '@angular/core';
import { MimiButton } from '@/components/ui/button';
import {
  MIMI_CALENDAR_TEXT_EN,
  MIMI_CALENDAR_TEXT_ES,
  provideMimiCalendarText,
} from '@/components/ui/calendar/calendar-texts';
import {
  MIMI_DATA_TABLE_TEXT_EN,
  MIMI_DATA_TABLE_TEXT_ES,
  provideMimiDataTableText,
} from '@/components/ui/data-table/data-table-texts';
import {
  MIMI_PAGINATION_TEXT_EN,
  MIMI_PAGINATION_TEXT_ES,
  provideMimiPaginationText,
} from '@/components/ui/pagination/pagination-texts';
import {
  MIMI_SELECT_TEXT_EN,
  MIMI_SELECT_TEXT_ES,
  provideMimiSelectText,
} from '@/components/ui/select/select-texts';
import {
  MIMI_SORTABLE_TEXT_EN,
  MIMI_SORTABLE_TEXT_ES,
  provideMimiSortableText,
} from '@/components/ui/sortable-list/sortable-list-texts';
import { MimiTabsImports } from '@/components/ui/tabs';
import { injectComponentsStyled } from '../../../core/components-styled';
import { SitePresetService } from '../../../core/site-preset.service';
import { SiteSizeService } from '../../../core/site-size.service';
import { byLocale } from '../../../i18n/locale';
import { HomeIcon, type HomeIconName } from '../home-icon';
import { DemoCalendar } from './demo-calendar';
import { DemoPanel } from './demo-panel';
import { DemoProject } from './demo-project';
import { DemoSettings } from './demo-settings';
import { DemoTeam } from './demo-team';
import { DEMO_VIEWS, type DemoView, injectDemoText } from './demo-text';

/** Los componentes de la demo, para el pie (`home-demo.spec.ts` comprueba que se usan todos). */
export const DEMO_COMPONENTS = [
  'Card',
  'Badge',
  'Button',
  'Toggle Group',
  'Date Range',
  'Table',
  'Data Table',
  'Sortable List',
  'Chip',
  'Avatar',
  'Calendar',
  'Popover',
  'Checkbox',
  'Pagination',
  'Tabs',
  'Input',
  'Textarea',
  'Select',
  'Switch',
  'Slider',
  'Toast',
] as const;

const ICONS: Readonly<Record<DemoView, HomeIconName>> = {
  panel: 'grid',
  project: 'kanban',
  calendar: 'calendar',
  team: 'users',
  settings: 'settings',
};

/**
 * La app de ejemplo de la portada, hecha con componentes de Mimi (1.0-16). Cambia de vista sola:
 * la barra de la pestaña es una animación de CSS de 6 s y, al terminar, pasa a la siguiente (sin
 * temporizador). Se detiene con el puntero o el foco encima, fuera de la pantalla y con «Pausar»;
 * con movimiento reducido no hay barra ni cambio; y al elegir una vista o tocar la demo, se queda.
 *
 * Sus clases van en `components.css` (`data-components-scope`): se pinta cuando esa hoja está.
 */
@Component({
  selector: 'app-home-demo',
  imports: [
    MimiButton,
    MimiTabsImports,
    HomeIcon,
    DemoPanel,
    DemoProject,
    DemoCalendar,
    DemoTeam,
    DemoSettings,
  ],
  providers: [
    provideMimiCalendarText(byLocale(MIMI_CALENDAR_TEXT_ES, MIMI_CALENDAR_TEXT_EN)),
    provideMimiDataTableText(byLocale(MIMI_DATA_TABLE_TEXT_ES, MIMI_DATA_TABLE_TEXT_EN)),
    provideMimiSortableText(byLocale(MIMI_SORTABLE_TEXT_ES, MIMI_SORTABLE_TEXT_EN)),
    provideMimiPaginationText(byLocale(MIMI_PAGINATION_TEXT_ES, MIMI_PAGINATION_TEXT_EN)),
    provideMimiSelectText(byLocale(MIMI_SELECT_TEXT_ES, MIMI_SELECT_TEXT_EN)),
  ],
  templateUrl: './home-demo.html',
  host: { class: 'block' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeDemo {
  protected readonly t = injectDemoText();
  protected readonly size = inject(SiteSizeService).size;
  /** En «Mimi», la barra que marca el cambio de vista no se ve (sigue contando). */
  protected readonly preset = inject(SitePresetService).preset;
  protected readonly views = DEMO_VIEWS;
  protected readonly icons = ICONS;
  protected readonly names = DEMO_COMPONENTS.slice(0, -1).join(', ');
  protected readonly lastName = DEMO_COMPONENTS.at(-1);

  /** La hoja de los componentes ya está (o no llegó a tiempo). */
  protected readonly styled = injectComponentsStyled();
  protected readonly view = signal<DemoView>('panel');
  /** Cambia sola hasta que alguien elige una vista o usa la demo. */
  protected readonly auto = signal(true);
  protected readonly paused = signal(false);
  protected readonly onScreen = signal(true);
  protected readonly playing = computed(() => this.auto() && !this.paused());

  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      if (typeof IntersectionObserver === 'undefined') return;
      const observer = new IntersectionObserver(([entry]) =>
        this.onScreen.set(entry.isIntersecting),
      );
      observer.observe(host);
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }

  protected next(): void {
    const i = DEMO_VIEWS.indexOf(this.view());
    this.view.set(DEMO_VIEWS[(i + 1) % DEMO_VIEWS.length]);
  }

  protected pick(view: string | undefined): void {
    if (view) this.view.set(view as DemoView);
    this.auto.set(false);
  }

  protected toggle(): void {
    if (this.playing()) {
      this.paused.set(true);
    } else {
      this.paused.set(false);
      this.auto.set(true);
    }
  }
}
