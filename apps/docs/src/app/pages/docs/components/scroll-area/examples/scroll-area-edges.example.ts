import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MimiScrollArea } from '@/components/ui/scroll-area';

@Component({
  selector: 'app-scroll-area-edges-example',
  imports: [MimiScrollArea],
  template: `
    <!-- Sobre una tarjeta: el fondo de la zona es el de la tarjeta, para que la tapa no se vea. -->
    <div class="w-full max-w-sm rounded-card border bg-card p-4 text-card-foreground">
      <p class="mb-3 text-sm font-medium">Condiciones del servicio</p>
      <div
        mimiScrollArea
        edges
        aria-label="Condiciones del servicio"
        class="h-48 pe-2 text-sm text-muted-foreground [--mimi-scrollbar-fade:var(--mimi-card)]"
      >
        @for (clause of clauses; track $index) {
          <p class="mb-3">{{ $index + 1 }}. {{ clause }}</p>
        }
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ScrollAreaEdgesExample {
  protected readonly clauses = [
    'El servicio se presta tal como está, sin garantías de disponibilidad continua.',
    'Puedes cancelar tu cuenta cuando quieras desde la configuración.',
    'Guardamos tus datos mientras la cuenta esté activa y 30 días después.',
    'Los precios pueden cambiar; te avisamos con un mes de anticipación.',
    'No compartimos tus datos con terceros sin tu permiso.',
    'Las disputas se resuelven según la ley del país del proveedor.',
    'Estas condiciones pueden cambiar; la versión vigente está siempre en esta página.',
  ];
}
