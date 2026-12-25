import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { MimiFormField } from '@/components/ui/form-field';
import { MimiSelect } from '@/components/ui/select';
import {
  MIMI_SELECT_TEXT_EN,
  MIMI_SELECT_TEXT_ES,
  provideMimiSelectText,
} from '@/components/ui/select/select-texts';
import { injectComponentsStyled } from '../../core/components-styled';
import { SITE_LOCALE, byLocale } from '../../i18n/locale';

const TEXT = {
  es: {
    label: 'País',
    hint: 'Ábrelo con el teclado.',
    countries: ['Colombia', 'México', 'Perú', 'Chile'],
  },
  en: {
    label: 'Country',
    hint: 'Open it with the keyboard.',
    countries: ['Colombia', 'Mexico', 'Peru', 'Chile'],
  },
};

const KEYS = [
  { key: 'Tab', text: 'Tab' },
  { key: 'ArrowUp', text: '↑' },
  { key: 'ArrowDown', text: '↓' },
  { key: 'Enter', text: 'Enter' },
  { key: 'Escape', text: 'Esc' },
] as const;

/** «Accesible desde el inicio»: un Select real y las teclas con las que se usa, que se encienden. */
@Component({
  selector: 'app-keyboard-card',
  imports: [MimiFormField, MimiSelect],
  providers: [provideMimiSelectText(byLocale(MIMI_SELECT_TEXT_ES, MIMI_SELECT_TEXT_EN))],
  template: `
    @if (styled()) {
      <div data-slot="live" data-components-scope class="flex flex-col items-center gap-10">
        <mimi-form-field class="w-full max-w-60" [label]="t.label" [description]="t.hint">
          <mimi-select [options]="options" [(value)]="country" />
        </mimi-form-field>
        <div aria-hidden="true" class="flex flex-wrap justify-center gap-1.5">
          @for (item of keys; track item.key) {
            <kbd
              [attr.data-state]="pressed() === item.key ? 'active' : 'inactive'"
              class="grid h-7 min-w-8 place-items-center rounded-[6px] border bg-card px-2 font-mono text-[11px] text-muted-foreground data-[state=active]:border-primary data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
              >{{ item.text }}</kbd
            >
          }
        </div>
      </div>
    }
  `,
  host: {
    class: 'block min-h-[150px]',
    '(document:keydown)': 'pressed.set($any($event).key)',
    '(document:keyup)': 'pressed.set(null)',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class KeyboardCard {
  protected readonly t = TEXT[inject(SITE_LOCALE)];
  /** Select y Form Field tienen sus clases en `components.css`, no en el CSS global (0.11.0). */
  protected readonly styled = injectComponentsStyled();
  protected readonly keys = KEYS;
  protected readonly options = this.t.countries.map((label) => ({ label, value: label }));
  protected readonly country = signal<string | null>('Colombia');
  /** La tecla que se está pulsando. */
  protected readonly pressed = signal<string | null>(null);
}
