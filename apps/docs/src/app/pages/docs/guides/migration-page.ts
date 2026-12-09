import { ChangeDetectionStrategy, Component } from '@angular/core';
import { GuidePageView } from '../../../guide-page/guide-page';
import { MIGRATION_ES } from './migration.es';

@Component({
  selector: 'app-migration-page',
  imports: [GuidePageView],
  template: '<app-guide-page [page]="page" />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MigrationPage {
  protected readonly page = MIGRATION_ES;
}
