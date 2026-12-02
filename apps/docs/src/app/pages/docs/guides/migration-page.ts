import { ChangeDetectionStrategy, Component } from '@angular/core';
import { GuidePageView } from '../../../guide-page/guide-page';
import { MIGRATION_GUIDE } from './migration.guide';

@Component({
  selector: 'app-migration-page',
  imports: [GuidePageView],
  template: '<app-guide-page [page]="page" />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MigrationPage {
  protected readonly page = MIGRATION_GUIDE;
}
