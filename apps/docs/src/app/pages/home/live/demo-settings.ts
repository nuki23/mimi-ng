import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { MimiAvatarImports } from '@/components/ui/avatar';
import { MimiButton } from '@/components/ui/button';
import { MimiCard } from '@/components/ui/card';
import { MimiCheckbox } from '@/components/ui/checkbox';
import { MimiFormField } from '@/components/ui/form-field';
import { MimiInput } from '@/components/ui/input';
import { MimiSelect } from '@/components/ui/select';
import { MimiSlider } from '@/components/ui/slider';
import { MimiSwitch } from '@/components/ui/switch';
import { MimiTabsImports } from '@/components/ui/tabs';
import { MimiTextarea } from '@/components/ui/textarea';
import { injectMimiToast } from '@/components/ui/toast';
import { injectDemoText } from './demo-text';

/** Vista «Ajustes» de la app de ejemplo: el perfil y los avisos, en un formulario que funciona. */
@Component({
  selector: 'app-demo-settings',
  imports: [
    MimiAvatarImports,
    MimiButton,
    MimiCard,
    MimiCheckbox,
    MimiFormField,
    MimiInput,
    MimiSelect,
    MimiSlider,
    MimiSwitch,
    MimiTabsImports,
    MimiTextarea,
  ],
  templateUrl: './demo-settings.html',
  host: { class: 'block' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DemoSettings {
  private readonly text = injectDemoText();
  protected readonly t = this.text.settings;
  protected readonly toast = injectMimiToast();
  protected readonly zones = this.t.zones.map((label) => ({ label, value: label }));
  protected readonly percent = (value: number) => `${value} %`;

  private readonly initial = () => ({
    name: 'Ana',
    surname: 'Gómez',
    email: `ana@${this.t.domain}`,
    about: this.t.aboutValue,
  });
  protected readonly form = signal(this.initial());
  protected readonly zone = signal<string | null>(this.t.zones[0]);
  protected readonly switches = signal(this.t.switches.map((item) => item.on));
  protected readonly monday = signal(true);
  protected readonly volume = signal<number | [number, number] | null>(60);

  protected edit(field: 'name' | 'surname' | 'email' | 'about', event: Event): void {
    const { value } = event.target as HTMLInputElement;
    this.form.update((form) => ({ ...form, [field]: value }));
  }

  protected turn(index: number, on: boolean): void {
    this.switches.update((all) => all.map((value, i) => (i === index ? on : value)));
  }

  protected cancel(): void {
    this.form.set(this.initial());
    this.zone.set(this.t.zones[0]);
    this.switches.set(this.t.switches.map((item) => item.on));
    this.monday.set(true);
    this.volume.set(60);
    this.toast(this.t.cancelled);
  }
}
