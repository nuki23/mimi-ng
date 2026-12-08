import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { MimiSelectImports } from '@/components/ui/select';

// 60 países, en orden alfabético.
const COUNTRIES = (
  'Alemania,Argentina,Australia,Austria,Bélgica,Bolivia,Brasil,Canadá,Chile,China,Colombia,' +
  'Corea del Sur,Costa Rica,Croacia,Cuba,Dinamarca,Ecuador,Egipto,El Salvador,Eslovaquia,' +
  'España,Estados Unidos,Estonia,Filipinas,Finlandia,Francia,Grecia,Guatemala,Honduras,' +
  'Hungría,India,Indonesia,Irlanda,Islandia,Israel,Italia,Japón,Kenia,Marruecos,México,' +
  'Nicaragua,Noruega,Nueva Zelanda,Países Bajos,Panamá,Paraguay,Perú,Polonia,Portugal,' +
  'Puerto Rico,Reino Unido,República Checa,Rumania,Suecia,Suiza,Tailandia,Turquía,Ucrania,' +
  'Uruguay,Venezuela'
).split(',');

@Component({
  selector: 'app-select-long-list-example',
  imports: [MimiSelectImports],
  template: `
    <div class="grid w-full max-w-md gap-4 sm:grid-cols-2">
      <div class="flex flex-col gap-1.5">
        <label for="select-long-search" class="text-sm font-medium">País</label>
        <mimi-select
          id="select-long-search"
          search
          searchPlaceholder="Buscar país…"
          [(value)]="withSearch"
        >
          @for (country of countries; track country) {
            <mimi-option [value]="country">{{ country }}</mimi-option>
          }
        </mimi-select>
      </div>
      <div class="flex flex-col gap-1.5">
        <label for="select-long" class="text-sm font-medium">País, sin buscador</label>
        <mimi-select id="select-long" [(value)]="plain">
          @for (country of countries; track country) {
            <mimi-option [value]="country">{{ country }}</mimi-option>
          }
        </mimi-select>
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SelectLongListExample {
  protected readonly countries = COUNTRIES;
  // La opción 50: al abrir, la lista se desplaza hasta ella.
  protected readonly withSearch = signal<string | null>(COUNTRIES[49]);
  protected readonly plain = signal<string | null>(COUNTRIES[49]);
}
