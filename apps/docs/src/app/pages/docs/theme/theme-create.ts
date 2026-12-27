import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MimiButton } from '@/components/ui/button';
import { injectThemeText } from './theme-text';

/** «Crea el tuyo»: el botón que abre el editor de temas. */
@Component({
  selector: 'app-theme-create',
  imports: [MimiButton, RouterLink],
  template: `<a mimiBtn routerLink="/docs/theme/editor">{{ tx.openEditor }}</a>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ThemeCreate {
  protected readonly tx = injectThemeText();
}
