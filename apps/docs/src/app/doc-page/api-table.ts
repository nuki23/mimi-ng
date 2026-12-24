import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { ScrollRegion } from '../core/scroll-region';
import type { SiteText } from '../i18n/es/site';
import { injectSiteText } from '../i18n/site-text';
import { DocText } from './doc-text';
import type { ApiRow, OutputRow, PartRow, ServiceRow } from './doc-page.types';

type Kind = 'inputs' | 'outputs' | 'parts' | 'service';
type Row = ApiRow | OutputRow | PartRow | ServiceRow;
type Key = 'name' | 'type' | 'default' | 'selector' | 'description';

interface Column {
  label: string;
  key: Key;
  /** Monoespaciada (nombres, tipos y valores) o prosa. */
  mono: boolean;
  muted?: boolean;
}

/** Las columnas fijas de cada tabla (regla 10 de la plantilla), con los textos del idioma. */
function columnsFor(c: SiteText['columns']): Record<Kind, Column[]> {
  return {
    inputs: [
      { label: c.input, key: 'name', mono: true },
      { label: c.type, key: 'type', mono: true, muted: true },
      { label: c.default, key: 'default', mono: true },
      { label: c.description, key: 'description', mono: false },
    ],
    outputs: [
      { label: c.output, key: 'name', mono: true },
      { label: c.type, key: 'type', mono: true, muted: true },
      { label: c.description, key: 'description', mono: false },
    ],
    parts: [
      { label: c.part, key: 'name', mono: true },
      { label: c.selector, key: 'selector', mono: true, muted: true },
      { label: c.purpose, key: 'description', mono: false },
    ],
    service: [
      { label: c.member, key: 'name', mono: true },
      { label: c.type, key: 'type', mono: true, muted: true },
      { label: c.description, key: 'description', mono: false },
    ],
  };
}

/** Tabla de la API (Entradas, Salidas o Piezas) con las columnas fijas de la plantilla. */
@Component({
  selector: 'app-api-table',
  imports: [DocText, ScrollRegion],
  template: `
    <!-- Con scroll lateral en el teléfono: foco (solo si desborda, M2) y nombre para recorrerla
         con el teclado (M.15). -->
    <div
      class="overflow-x-auto rounded-card border"
      appScrollRegion
      role="region"
      [attr.aria-label]="regionLabel()"
    >
      <table class="w-full text-left text-[0.8125rem] leading-normal" [attr.data-kind]="kind()">
        <thead class="bg-muted text-xs text-muted-foreground">
          <tr>
            @for (col of columns(); track col.key) {
              <th scope="col" class="px-4 py-2.5 font-medium">{{ col.label }}</th>
            }
          </tr>
        </thead>
        <tbody>
          @for (row of rows(); track row.name) {
            <tr class="border-t align-top">
              @for (col of columns(); track col.key) {
                @if (col.mono) {
                  <td
                    class="px-4 py-2.5 font-mono text-xs"
                    [class.text-brand-text]="col.key === 'name'"
                    [class.text-muted-foreground]="col.muted"
                  >
                    {{ cell(row, col.key) }}
                  </td>
                } @else {
                  <td class="px-4 py-2.5 text-pretty">
                    <app-doc-text [text]="cell(row, col.key)" />
                  </td>
                }
              }
            </tr>
          }
        </tbody>
      </table>
    </div>
  `,
  host: { class: 'block' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ApiTable {
  readonly kind = input.required<Kind>();
  readonly rows = input.required<readonly Row[]>();

  private readonly t = injectSiteText();
  private readonly all = columnsFor(this.t.columns);
  protected readonly columns = computed(() => this.all[this.kind()]);
  /** Nombre de la región con scroll: el título de la tabla. */
  protected readonly regionLabel = computed(() => this.t.api[this.kind()]);

  protected cell(row: Row, key: Key): string {
    return (row as Partial<Record<Key, string>>)[key] ?? '';
  }
}
