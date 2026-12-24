import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { MimiAvatarImports } from '@/components/ui/avatar';
import { MimiBadge, type MimiBadgeTone } from '@/components/ui/badge';
import { MimiButton } from '@/components/ui/button';
import {
  MimiDataTableImports,
  type MimiTableColumn,
  type MimiTableFilters,
} from '@/components/ui/data-table';
import { MimiInput } from '@/components/ui/input';
import { injectMimiToast } from '@/components/ui/toast';
import { MimiToggleGroupImports } from '@/components/ui/toggle-group';
import { HomeIcon } from '../home-icon';
import { type MemberState, injectDemoText } from './demo-text';

const PAGE_SIZE = 8;
const TONES: Readonly<Record<MemberState, MimiBadgeTone>> = {
  active: 'success',
  away: 'warning',
  invited: 'secondary',
};

interface Person {
  readonly name: string;
  readonly email: string;
  readonly initials: string;
  readonly role: string;
  readonly state: MemberState;
  readonly label: string;
  readonly last: string;
}

/** Vista «Equipo» de la app de ejemplo: Data Table con búsqueda, filtro, selección y páginas. */
@Component({
  selector: 'app-demo-team',
  imports: [
    MimiAvatarImports,
    MimiBadge,
    MimiButton,
    MimiDataTableImports,
    MimiInput,
    MimiToggleGroupImports,
    HomeIcon,
  ],
  templateUrl: './demo-team.html',
  host: { class: 'flex flex-col' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DemoTeam {
  private readonly text = injectDemoText();
  protected readonly t = this.text.team;
  protected readonly toast = injectMimiToast();
  protected readonly pageSize = PAGE_SIZE;

  protected readonly people: readonly Person[] = this.t.people.map(
    ([name, user, role, state, label, last]) => ({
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
    }),
  );
  protected readonly columns: readonly MimiTableColumn<Person>[] = [
    { id: 'name', header: this.t.person },
    { id: 'role', header: this.t.role, searchable: false },
    { id: 'label', header: this.t.state, searchable: false },
    { id: 'last', header: this.t.last, searchable: false },
  ];
  protected readonly email = (person: Person) => person.email;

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
  protected readonly filters = signal<MimiTableFilters>({});
  protected readonly role = computed(() => (this.filters()['role']?.[0] as string) ?? '');
  protected readonly page = signal(1);
  protected readonly selected = signal<unknown[]>(this.people.slice(0, 2).map(this.email));

  protected search(query: string): void {
    this.query.set(query);
    this.page.set(1);
  }

  protected filter(role: string | null): void {
    this.filters.set(role ? { role: [role] } : {});
    this.page.set(1);
  }

  protected tone(person: Person): MimiBadgeTone {
    return TONES[person.state];
  }
}
