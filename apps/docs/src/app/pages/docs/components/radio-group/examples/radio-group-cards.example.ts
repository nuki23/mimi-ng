import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { LucideBuilding, LucideRocket, LucideSprout } from '@lucide/angular';
import { MimiRadioGroupImports } from '@/components/ui/radio-group';

@Component({
  selector: 'app-radio-group-cards-example',
  imports: [MimiRadioGroupImports, LucideSprout, LucideRocket, LucideBuilding],
  template: `
    <div class="flex w-full flex-col gap-3">
      <mimi-radio-group
        aria-label="Plan de suscripción"
        variant="card"
        orientation="horizontal"
        [(value)]="plan"
      >
        <mimi-radio-group-item value="free">
          <span mimiRadioGroupIcon><svg lucideSprout></svg></span>
          Gratis
          <span mimiRadioGroupDescription>Un proyecto y 1 GB.</span>
        </mimi-radio-group-item>
        <mimi-radio-group-item value="pro">
          <span mimiRadioGroupIcon><svg lucideRocket></svg></span>
          Pro · 12 € al mes
          <span mimiRadioGroupDescription>Proyectos ilimitados y 100 GB.</span>
        </mimi-radio-group-item>
        <mimi-radio-group-item value="team">
          <span mimiRadioGroupIcon><svg lucideBuilding></svg></span>
          Equipo · 40 € al mes
          <span mimiRadioGroupDescription>Hasta 10 personas, con roles.</span>
        </mimi-radio-group-item>
      </mimi-radio-group>
      <p class="text-sm text-muted-foreground">Plan: {{ plan() }}</p>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RadioGroupCardsExample {
  protected readonly plan = signal('pro');
}
