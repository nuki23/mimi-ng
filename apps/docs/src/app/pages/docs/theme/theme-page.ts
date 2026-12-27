import { ChangeDetectionStrategy, Component } from '@angular/core';
import { GuidePageView } from '../../../guide-page/guide-page';
import { injectLocalized } from '../../../i18n/localized';
import { THEME_EN } from './theme.en';
import { THEME_ES } from './theme.es';

/**
 * Página «Tema» (plan 5.2; spec 11), con la plantilla de guía: los seis temas (`theme-gallery.ts`) y
 * el botón al editor, que tiene su página (`editor/`, 1.0-30).
 */
@Component({
  selector: 'app-theme-page',
  imports: [GuidePageView],
  template: '<app-guide-page [page]="page" />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ThemePage {
  protected readonly page = injectLocalized(THEME_ES, THEME_EN);
}
