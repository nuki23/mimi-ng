import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { MimiAvatarImports } from '@/components/ui/avatar';
import { MimiBadge, type MimiBadgeTone } from '@/components/ui/badge';
import { MimiButton } from '@/components/ui/button';
import { MimiCard } from '@/components/ui/card';
import { MimiCheckbox } from '@/components/ui/checkbox';
import { MimiInput } from '@/components/ui/input';
import { MimiPagination } from '@/components/ui/pagination';
import { MimiTableImports } from '@/components/ui/table';
import { injectMimiToast } from '@/components/ui/toast';
import { MimiToggleGroupImports } from '@/components/ui/toggle-group';
import { HomeIcon } from '../home-icon';
import { plain } from './demo-panel';
import { type MemberState, injectDemoText } from './demo-text';

const PAGE_SIZE = 5;
const TONES: Readonly<Record<MemberState, MimiBadgeTone>> = {
  active: 'success',
  away: 'warning',
  invited: 'secondary',
};

/** Vista «Equipo» de la app de ejemplo: una tabla con búsqueda, filtro, selección y páginas. */
@Component({
  selector: 'app-demo-team',
  imports: [
    MimiAvatarImports,
    MimiBadge,
    MimiButton,
    MimiCard,
    MimiCheckbox,
    MimiInput,
    MimiPagination,
    MimiTableImports,
    MimiToggleGroupImports,
    HomeIcon,
  ],
  templateUrl: './demo-team.html',
  host: { class: 'block' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DemoTeam {
  private readonly text = injectDemoText();
  protected readonly t = this.text.team;
  protected readonly toast = injectMimiToast();
  protected readonly tones = TONES;
  protected readonly pageSize = PAGE_SIZE;

  private readonly people = this.t.people.map(([name, user, role, state, label, last]) => ({
    name,
    role,
    state,
    label,
    last,
    email: `${user}@${this.text.settings.domain}`,
    initials: name
      .split(' ')
      .map((word) => word[0])
      .join(''),
  }));

  /** Los roles con cuántas personas tiene cada uno; `''`, todos. */
  protected readonly roles = [
    { value: '', label: this.t.everyone, count: this.people.length },
    ...[...new Set(this.people.map((person) => person.role))].map((role) => ({
      value: role,
      label: role,
      count: this.people.filter((person) => person.role === role).length,
    })),
  ];

  protected readonly query = signal('');
  protected readonly role = signal<string | null>('');
  protected readonly page = signal(1);
  protected readonly selected = signal<ReadonlySet<string>>(
    new Set(this.people.slice(0, 2).map((person) => person.email)),
  );

  protected readonly found = computed(() =>
    this.people.filter(
      (person) =>
        (!this.role() || person.role === this.role()) &&
        plain(person.name).includes(plain(this.query().trim())),
    ),
  );
  protected readonly rows = computed(() =>
    this.found().slice((this.page() - 1) * PAGE_SIZE, this.page() * PAGE_SIZE),
  );
  private readonly selectedRows = computed(
    () => this.rows().filter((person) => this.selected().has(person.email)).length,
  );
  protected readonly allSelected = computed(
    () => this.rows().length > 0 && this.selectedRows() === this.rows().length,
  );
  protected readonly someSelected = computed(() => this.selectedRows() > 0 && !this.allSelected());

  protected search(query: string): void {
    this.query.set(query);
    this.page.set(1);
  }

  protected filter(role: string | null): void {
    this.role.set(role);
    this.page.set(1);
  }

  protected toggle(emails: readonly string[], on: boolean): void {
    this.selected.update((current) => {
      const next = new Set(current);
      for (const email of emails) {
        if (on) next.add(email);
        else next.delete(email);
      }
      return next;
    });
  }

  protected toggleAll(on: boolean): void {
    this.toggle(
      this.rows().map((person) => person.email),
      on,
    );
  }
}
