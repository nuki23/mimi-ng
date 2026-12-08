import { ChangeDetectionStrategy, Component } from '@angular/core';
import { GuidePageView } from '../../guide-page/guide-page';
import { INSTALLATION_ES } from './guides/installation.es';

/**
 * Instalación, con la plantilla nueva de guía (1.0-20). Los textos están en
 * `guides/installation.es.ts` (D12), contra lo que la CLI hace de verdad (tareas 3.7 y 3.9).
 */
@Component({
  selector: 'app-installation-page',
  imports: [GuidePageView],
  template: '<app-guide-page [page]="page" />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InstallationPage {
  protected readonly page = INSTALLATION_ES;
}
