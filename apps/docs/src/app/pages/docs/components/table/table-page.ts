import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DocPageView } from '../../../../doc-page/doc-page';
import { injectLocalized } from '../../../../i18n/localized';
import { TABLE_PAGE } from './table.page';
import { TABLE_PAGE_EN } from './table.page.en';

/** Documentación de Table: la configuración está en table.page.ts (plantilla de página). */
@Component({
  selector: 'app-table-page',
  imports: [DocPageView],
  template: '<app-doc-page [page]="page" />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TablePage {
  protected readonly page = injectLocalized(TABLE_PAGE, TABLE_PAGE_EN);
}
