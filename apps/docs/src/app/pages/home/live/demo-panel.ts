import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { MimiBadge, type MimiBadgeTone } from '@/components/ui/badge';
import { MimiButton } from '@/components/ui/button';
import type { MimiDateRange } from '@/components/ui/calendar/dates';
import { MimiCard } from '@/components/ui/card';
import { MimiDateRangePicker } from '@/components/ui/date-range';
import { MimiInput } from '@/components/ui/input';
import { MimiTableImports } from '@/components/ui/table';
import { injectMimiToast } from '@/components/ui/toast';
import { MimiToggleGroupImports } from '@/components/ui/toggle-group';
import { HomeIcon, type HomeIconName } from '../home-icon';
import { type OrderState, injectDemoText } from './demo-text';

type Period = 'week' | 'month' | 'year';

/** El alto de cada barra, en %. */
const BARS: Readonly<Record<Period, readonly number[]>> = {
  week: [46, 58, 41, 66, 72, 88, 64],
  month: [38, 52, 45, 61, 48, 70, 58, 66, 74, 63, 81, 92],
  year: [30, 34, 42, 39, 51, 47, 60, 64, 58, 71, 79, 90],
};

const ORDERS: readonly { who: string; state: OrderState; total: string }[] = [
  { who: 'Laura M.', state: 'paid', total: '$ 129' },
  { who: 'Diego R.', state: 'pending', total: '$ 48' },
  { who: 'Sofía P.', state: 'paid', total: '$ 310' },
  { who: 'Andrés T.', state: 'draft', total: '$ 75' },
  { who: 'Camila R.', state: 'paid', total: '$ 92' },
  { who: 'Mateo G.', state: 'pending', total: '$ 164' },
  { who: 'Valentina C.', state: 'paid', total: '$ 58' },
];

const TONES: Readonly<Record<OrderState, MimiBadgeTone>> = {
  paid: 'success',
  pending: 'warning',
  draft: 'secondary',
};

/** Compara sin tildes ni mayúsculas: «sofia» encuentra a «Sofía». */
export const plain = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

/** Vista «Panel» de la app de ejemplo: cifras, barras y los pedidos recientes. */
@Component({
  selector: 'app-demo-panel',
  imports: [
    MimiBadge,
    MimiButton,
    MimiCard,
    MimiDateRangePicker,
    MimiInput,
    MimiTableImports,
    MimiToggleGroupImports,
    HomeIcon,
  ],
  templateUrl: './demo-panel.html',
  host: { class: 'flex flex-col' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DemoPanel {
  private readonly text = injectDemoText();
  protected readonly t = this.text.panel;
  protected readonly locale = this.text.locale;
  protected readonly toast = injectMimiToast();
  protected readonly tones = TONES;
  protected readonly kpis = this.t.kpis.map((kpi) => ({
    ...kpi,
    tone: kpi.tone as MimiBadgeTone,
    icon: kpi.icon as HomeIconName,
  }));

  protected readonly period = signal<Period | null>('month');
  protected readonly periods = (['week', 'month', 'year'] as const).map((value) => ({
    value,
    label: this.t.periods[value],
  }));
  protected readonly bars = computed(() => BARS[this.period() ?? 'month']);
  protected readonly dates = signal<MimiDateRange | null>({
    start: '2026-12-01',
    end: '2026-12-07',
  });
  protected readonly weekStart = this.text.weekStart;
  protected readonly dateFormat: Intl.DateTimeFormatOptions = {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  };

  protected readonly query = signal('');
  protected readonly orders = computed(() =>
    ORDERS.filter((order) => plain(order.who).includes(plain(this.query().trim()))),
  );
  /** Lo que se anuncia al buscar. */
  protected readonly news = signal('');

  protected search(query: string): void {
    this.query.set(query);
    const n = this.orders().length;
    this.news.set(n ? `${n} ${this.t.found[n === 1 ? 0 : 1]}` : this.t.none);
  }
}
