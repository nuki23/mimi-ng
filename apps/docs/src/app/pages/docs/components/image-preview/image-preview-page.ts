import { ChangeDetectionStrategy, Component } from '@angular/core';
import {
  MIMI_IMAGE_PREVIEW_TEXT_ES,
  provideMimiImagePreviewText,
} from '@/components/ui/image-preview';
import { DocPageView } from '../../../../doc-page/doc-page';
import { injectLocalized } from '../../../../i18n/localized';
import { IMAGE_PREVIEW_PAGE } from './image-preview.page';
import { IMAGE_PREVIEW_PAGE_EN } from './image-preview.page.en';

/** Documentación de Image Preview: la configuración está en image-preview.page.ts. */
@Component({
  selector: 'app-image-preview-page',
  imports: [DocPageView],
  // Los textos están en inglés por defecto; las demos van en español (como Rating).
  providers: [provideMimiImagePreviewText(MIMI_IMAGE_PREVIEW_TEXT_ES)],
  template: '<app-doc-page [page]="page" />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ImagePreviewPage {
  protected readonly page = injectLocalized(IMAGE_PREVIEW_PAGE, IMAGE_PREVIEW_PAGE_EN);
}
