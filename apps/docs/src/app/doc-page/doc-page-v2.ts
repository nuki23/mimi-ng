import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CodeBlock } from '../code/code-block';
import { CssVariables } from '../code/css-variables';
import { FormsTabs } from '../code/forms-tabs';
import { InstallCommand } from '../code/install-command';
import { siteText } from '../i18n/locale';
import { ExampleCard } from '../page-v2/example-card';
import { docPageMarkdown } from '../page-v2/markdown';
import { PageHead } from '../page-v2/page-head';
import { PagePager } from '../page-v2/page-pager';
import { ApiTable } from './api-table';
import { DocText } from './doc-text';
import {
  DOC_API_TITLES,
  DOC_EXAMPLE_CATEGORIES,
  DOC_FORMS_ID,
  type DocExample,
  type DocPage,
  tokenTables,
} from './doc-page.types';
import { docTextsCode, docTextsSentence } from './doc-texts';
import { InstallExtrasView } from './install-extras';
import { More } from './more';

type ExampleBlock = { kind: 'example'; example: DocExample } | { kind: 'forms'; spec: string };

/**
 * La página de un componente con la plantilla nueva (1.0-20, primera parte; diseño, «Plantilla de
 * componente»): cabecera con «Copiar como Markdown» y flechas, Uso (la demo grande con el código
 * plegado), Instalación, Ejemplos por tipo (cada uno con su código plegado), Personalización, API,
 * Accesibilidad, Relacionados y anterior/siguiente. La pinta `<app-doc-page>` cuando la
 * configuración dice `layout: 'v2'`: la página sigue siendo solo `<app-doc-page>`.
 */
@Component({
  selector: 'app-doc-page-v2',
  imports: [
    ApiTable,
    CodeBlock,
    CssVariables,
    DocText,
    ExampleCard,
    FormsTabs,
    InstallCommand,
    InstallExtrasView,
    More,
    PageHead,
    PagePager,
    RouterLink,
  ],
  templateUrl: './doc-page-v2.html',
  host: { class: 'contents' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DocPageV2View {
  readonly page = input.required<DocPage>();

  protected readonly text = siteText();
  protected readonly apiTitles = DOC_API_TITLES;
  protected readonly formsId = DOC_FORMS_ID;
  protected readonly h2 = 'text-[1.25rem] font-semibold tracking-[-0.015em]';
  protected readonly h3 = 'text-[0.9375rem] font-semibold';

  /** «Textos» (el proveedor de textos), dentro de API, después de Servicio: el orden de la spec. */
  protected readonly textsSentence = computed(() => docTextsSentence(this.page().texts ?? []));
  protected readonly textsCode = computed(() => docTextsCode(this.page().texts ?? []));

  protected readonly markdown = computed(() => docPageMarkdown(this.page()));
  protected readonly tables = computed(() => tokenTables(this.page()));

  protected readonly customizationSentence = computed(
    () =>
      `Cambia estas variables en tu CSS para ajustar todos los ${this.page().name} sin tocar su código. También puedes editar sus archivos: son tuyos.`,
  );

  protected readonly blocks = computed<ExampleBlock[]>(() => {
    const page = this.page();
    return DOC_EXAMPLE_CATEGORIES.flatMap((category): ExampleBlock[] => {
      const examples = (page.examples[category] ?? []).map((example): ExampleBlock => ({
        kind: 'example',
        example,
      }));
      return category === 'forms' && page.forms
        ? [{ kind: 'forms', spec: page.forms }, ...examples]
        : examples;
    });
  });
}
