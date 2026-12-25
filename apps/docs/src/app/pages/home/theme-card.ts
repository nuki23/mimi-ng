import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { MimiButton } from '@/components/ui/button';
import { MimiCardImports } from '@/components/ui/card';
import { MimiFormField } from '@/components/ui/form-field';
import { MimiInput } from '@/components/ui/input';
import { injectMimiToast } from '@/components/ui/toast';
import { injectComponentsStyled } from '../../core/components-styled';
import { SITE_LOCALE } from '../../i18n/locale';
import { THEME_VALUES } from './sections-text';

const TEXT = {
  es: {
    title: 'Editar perfil',
    text: 'Tus datos de contacto.',
    name: 'Nombre',
    email: 'Correo',
    mail: 'ana@ejemplo.com',
    save: 'Guardar',
    cancel: 'Cancelar',
    saved: 'Cambios guardados',
  },
  en: {
    title: 'Edit profile',
    text: 'Your contact details.',
    name: 'Name',
    email: 'Email',
    mail: 'ana@example.com',
    save: 'Save',
    cancel: 'Cancel',
    saved: 'Changes saved',
  },
};

/** «Tu sistema de diseño»: un formulario real con tres valores del tema señalados alrededor. */
@Component({
  selector: 'app-theme-card',
  imports: [MimiButton, MimiCardImports, MimiFormField, MimiInput],
  template: `
    @if (styled()) {
      <div class="relative" data-slot="live" data-components-scope>
        <span
          aria-hidden="true"
          class="-top-6 left-0 bg-primary-subtle text-brand-text"
          [class]="tag"
          >radius: {{ values.radius }}</span
        >
        <span
          aria-hidden="true"
          class="-top-6 right-0 bg-primary-subtle text-brand-text"
          [class]="tag"
          >primary: {{ values.primary }}</span
        >
        <span
          aria-hidden="true"
          class="right-0 -bottom-6 bg-success-soft text-success-soft-foreground"
          [class]="tag"
          >font: Outfit</span
        >
        <div mimiCard class="flex flex-col gap-3.5 p-4">
          <div>
            <p class="text-sm font-semibold">{{ t.title }}</p>
            <p class="mt-0.5 text-xs text-muted-foreground">{{ t.text }}</p>
          </div>
          <mimi-form-field [label]="t.name">
            <input
              mimiInput
              autocomplete="off"
              [value]="name()"
              (input)="name.set($any($event.target).value)"
            />
          </mimi-form-field>
          <mimi-form-field [label]="t.email">
            <input
              mimiInput
              type="email"
              autocomplete="off"
              [value]="email()"
              (input)="email.set($any($event.target).value)"
            />
          </mimi-form-field>
          <div class="flex gap-2">
            <button mimiBtn type="button" class="flex-1" (click)="toast.success(t.saved)">
              {{ t.save }}
            </button>
            <button mimiBtn type="button" variant="outline" (click)="reset()">
              {{ t.cancel }}
            </button>
          </div>
        </div>
      </div>
    }
  `,
  host: { class: 'block min-h-[270px]' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ThemeCard {
  /** Input y Form Field tienen sus clases en `components.css`, no en el CSS global (0.11.0). */
  protected readonly styled = injectComponentsStyled();
  protected readonly toast = injectMimiToast();
  protected readonly t = TEXT[inject(SITE_LOCALE)];
  protected readonly values = THEME_VALUES;
  protected readonly tag =
    'absolute rounded-[4px] px-1.5 py-1 font-mono text-[10.5px] leading-none whitespace-nowrap';

  protected readonly name = signal('Ana Gómez');
  protected readonly email = signal(this.t.mail);

  protected reset(): void {
    this.name.set('Ana Gómez');
    this.email.set(this.t.mail);
  }
}
