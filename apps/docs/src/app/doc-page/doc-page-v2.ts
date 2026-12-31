import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CodeBlock } from '../code/code-block';
import { CssVariables } from '../code/css-variables';
import { FormsTabs } from '../code/forms-tabs';
import { InstallCommand } from '../code/install-command';
import { injectSiteText } from '../i18n/site-text';
import { ExampleCard } from '../page-v2/example-card';
import { docPageMarkdown } from '../page-v2/markdown';
import { PageHead } from '../page-v2/page-head';
import { PagePager } from '../page-v2/page-pager';
import { ApiTable } from './api-table';
import { copyable } from './copyable';
import { DocText } from './doc-text';
import {
  DOC_EXAMPLE_CATEGORIES,
  DOC_FORMS_ID,
  type DocExample,
  type DocPage,
  tokenTables,
} from './doc-page.types';
import { docTextsCode, docTextsSentence } from './doc-texts';
import { InstallExtrasView } from './install-extras';
import { More } from './more';
import { WhenToUse } from './when-to-use';

type ExampleBlock = { kind: 'example'; example: DocExample } | { kind: 'forms'; spec: string };

/**
 * La plantilla de componente (1.0-20; diseño, «Plantilla de componente»): cabecera con «Copiar
 * como Markdown» y flechas, «Cuándo usarlo» y «Cuándo no» (estilo Mimi, 24/12/2026), Uso (la demo
 * grande con el código plegado y sus controles), Instalación, Ejemplos por tipo (cada uno con su
 * código plegado), Personalización, API (con «Textos»), Accesibilidad, Relacionados y anterior/siguiente. La pinta siempre `<app-doc-page>`:
 * la página sigue siendo solo `<app-doc-page>`.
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
    WhenToUse,
  ],
  templateUrl: './doc-page-v2.html',
  host: { class: 'contents' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DocPageV2View {
  readonly page = input.required<DocPage>();

  protected readonly text = injectSiteText();
  protected readonly apiTitles = this.text.api;
  protected readonly formsId = DOC_FORMS_ID;
  protected readonly h2 = 'text-[1.25rem] font-semibold tracking-[-0.015em]';
  protected readonly h3 = 'text-[0.9375rem] font-semibold';

  /** «Textos» (el proveedor de textos), dentro de API, después de Servicio: el orden de la spec. */
  protected readonly textsSentence = computed(() =>
    docTextsSentence(this.page().texts ?? [], this.text),
  );
  /** El código de «Uso», con sus imports de Angular: se copia y compila. */
  protected readonly usageCode = computed(() => copyable(this.page().usage.code));
  protected readonly textsCode = computed(() => docTextsCode(this.page().texts ?? [], this.text));

  protected readonly markdown = computed(() => docPageMarkdown(this.page(), this.text));
  protected readonly tables = computed(() => tokenTables(this.page()));

  protected readonly customizationSentence = computed(() =>
    this.text.customization(this.page().name),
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
