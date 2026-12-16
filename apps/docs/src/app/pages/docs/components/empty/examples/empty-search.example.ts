import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { LucideSearchX } from '@lucide/angular';
import { MimiButton } from '@/components/ui/button';
import { MimiEmptyImports } from '@/components/ui/empty';
import { MimiInput } from '@/components/ui/input';

const PEOPLE = ['Ana Ruiz', 'Bruno Díaz', 'Carla Méndez', 'Diego Soto'];

@Component({
  selector: 'app-empty-search-example',
  imports: [MimiEmptyImports, MimiButton, MimiInput, LucideSearchX],
  template: `
    <div class="flex w-full max-w-sm flex-col gap-3">
      <input
        #search
        mimiInput
        type="search"
        aria-label="Buscar personas"
        [value]="query()"
        (input)="query.set($any($event.target).value)"
      />
      @if (results().length) {
        <ul class="text-sm">
          @for (name of results(); track name) {
            <li class="py-1">{{ name }}</li>
          }
        </ul>
      }
      <!-- La región existe siempre: así el lector anuncia el vacío cuando aparece. -->
      <div role="status">
        @if (!results().length) {
          <mimi-empty size="sm">
            <span mimiEmptyIcon><svg lucideSearchX></svg></span>
            <h3 mimiEmptyTitle>Nadie coincide con «{{ query() }}»</h3>
            <p mimiEmptyDescription>Revisa cómo está escrito o busca por otro nombre.</p>
            <div mimiEmptyActions>
              <!-- El botón desaparece con el vacío: el foco pasa al buscador. -->
              <button mimiBtn variant="outline" size="sm" (click)="query.set(''); search.focus()">
                Borrar la búsqueda
              </button>
            </div>
          </mimi-empty>
        }
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmptySearchExample {
  protected readonly query = signal('Zoe');
  protected readonly results = computed(() => {
    const text = this.query().trim().toLowerCase();
    return PEOPLE.filter((name) => name.toLowerCase().includes(text));
  });
}
