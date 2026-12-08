import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CodeBlock } from '../../../code/code-block';
import { InstallCommand } from '../../../code/install-command';
import { ScrollRegion } from '../../../core/scroll-region';
import { DocText } from '../../../doc-page/doc-text';
import { blockTitle } from '../../../layout/docs-nav';
import { FoldedCode } from '../../../page-v2/folded-code';
import { blockMarkdown } from '../../../page-v2/markdown';
import { PageHead } from '../../../page-v2/page-head';
import { PagePager } from '../../../page-v2/page-pager';
import { BlockFrame } from './block-frame';
import type { BlockPage } from './block-page.types';
import { pageInfo } from './page-code';

/**
 * La página de un Block con la plantilla nueva (1.0-20; diseño, «Plantilla de Block»). La página
 * es una configuración `BlockPage` (`<id>.block.ts`) que pinta `<app-block-doc [block]>`: la
 * cabecera con el nombre del menú y el id (D-4), la vista previa con sus estados, Instalación,
 * Uso (la nota, el código y la accesibilidad), Componentes que usa, el código de cada archivo
 * plegado, la API y el pie.
 */
@Component({
  selector: 'app-block-doc',
  imports: [
    BlockFrame,
    CodeBlock,
    DocText,
    FoldedCode,
    InstallCommand,
    PageHead,
    PagePager,
    RouterLink,
    ScrollRegion,
  ],
  template: `
    @let b = block();
    <article
      class="flex flex-col gap-5 [&>h2]:mt-11 [&>h2]:scroll-mt-18 [&>h3]:scroll-mt-18"
      data-layout="v2"
      data-slot="block-doc"
    >
      <app-page-head
        [title]="title()"
        [id]="b.name"
        [lead]="b.description"
        [markdown]="markdown()"
      />

      <h2 id="preview" [class]="h2">Vista previa</h2>
      <app-block-frame [name]="b.name" [states]="b.states" />

      <h2 id="installation" [class]="h2">Instalación</h2>
      <app-install-command [name]="b.name" />
      @if (page(); as page) {
        <p data-slot="block-install" [class]="prose">
          <strong>Genera una página tuya</strong> en la carpeta de páginas (<code [class]="chip"
            >aliases.pages</code
          >
          en <code [class]="chip">mimi.json</code>; por defecto,
          <code [class]="chip">{{ page.dir }}</code
          >): <code [class]="mono">{{ page.name }}.ts</code>,
          <code [class]="mono">{{ page.name }}.html</code> y
          <code [class]="mono">{{ page.name }}.routes.ts</code>, con la clase
          <code [class]="mono">{{ page.className }}</code> (selector
          <code [class]="mono">{{ page.selector }}</code
          >, con el prefijo de tu proyecto). Los componentes que usa van a la carpeta de siempre. Al
          terminar, <code [class]="mono">ng g mimi</code> te da la línea para las rutas de
          <code [class]="chip">app.routes.ts</code>, con la página en carga diferida:
        </p>
        <app-code-block [code]="page.routeLine" lang="typescript" label="app.routes.ts" />
      } @else {
        <p data-slot="block-install" [class]="prose">
          Es una <strong>sección</strong>: una parte de una página (no tiene ruta propia). Copia el
          Block a la carpeta de Blocks de tu proyecto (<code [class]="chip">aliases.blocks</code> en
          <code [class]="chip">mimi.json</code>; por defecto,
          <code [class]="chip">src/app/blocks</code>) y los componentes que usa a la de siempre;
          ponlo dentro de una de tus páginas.
        </p>
      }
      <ul data-slot="block-notes" [class]="list">
        <li>
          <strong>Un Block es un componente Angular tuyo desde que se copia.</strong> Los
          componentes de Mimi (Button, Input…) tienen una API estable que se cuida entre versiones;
          un Block no: es un punto de partida. Sus entradas y salidas pueden cambiar de una versión
          a otra, y lo normal es que lo edites. Si lo modificas, la CLI no lo vuelve a tocar al
          actualizar (te avisa, y <code [class]="mono">--overwrite</code> lo reemplaza entero).
        </li>
        @if (page(); as page) {
          <li>
            <strong>El nombre y la carpeta los eliges tú:</strong>
            <code [class]="chip">ng g mimi {{ b.name }} --name admin-{{ page.name }}</code>
            genera <code [class]="mono">admin-{{ page.name }}/</code> con la clase
            <code [class]="mono">Admin{{ page.className }}</code
            >, y <code [class]="chip">aliases.pages</code> en
            <code [class]="mono">mimi.json</code> cambia la carpeta de todas (una ruta relativa a la
            raíz de tu proyecto). Si la carpeta ya existe, la CLI no la toca y te pide otro nombre.
            Mimi sigue la página por su nombre ({{ b.name }}), así que la actualiza aunque la llames
            de otra forma.
          </li>
          <li>
            <strong>La CLI no toca tus rutas:</strong> pega tú la línea en
            <code [class]="chip">app.routes.ts</code>.
          </li>
          <li>
            <strong>¿La instalaste con la 0.4.0?</strong> Sigue en
            <code [class]="mono">src/app/blocks/{{ b.name }}/</code> y se actualiza ahí, como antes.
            Para pasarla a página, guarda tus cambios, borra esa carpeta y vuelve a ejecutar el
            comando.
          </li>
        } @else {
          <li>
            <strong>La carpeta la eliges tú:</strong> cambia
            <code [class]="chip">aliases.blocks</code> en <code [class]="chip">mimi.json</code> (por
            ejemplo, a <code [class]="chip">src/app/sections</code>) antes de agregar el Block.
            Tiene que ser una ruta relativa a la raíz de tu proyecto.
          </li>
        }
      </ul>
      <p data-slot="landmarks" [class]="prose">
        Ningún Block pone <code [class]="chip">&lt;main&gt;</code>: va en tu layout, alrededor del
        <code [class]="chip">&lt;router-outlet&gt;</code>. Si un Block tiene un
        <code [class]="chip">&lt;header&gt;</code> (settings-01) y tu app no envuelve la ruta en
        <code [class]="chip">&lt;main&gt;</code>, ese <code [class]="mono">&lt;header&gt;</code>
        pasa a ser el «banner» de la página para los lectores de pantalla.
      </p>

      <h2 id="usage" [class]="h2">Uso</h2>
      <p data-slot="usage-note" [class]="prose"><app-doc-text [text]="b.usage.note" /></p>
      <app-code-block [code]="b.usage.code" lang="angular-ts" label="Cómo se usa" />
      <h3 id="accessibility" [class]="h3">Accesibilidad</h3>
      <ul data-slot="accessibility" [class]="list">
        @for (point of b.accessibility; track $index) {
          <li><app-doc-text [text]="point" /></li>
        }
      </ul>

      <h3 id="components" [class]="h3">Componentes que usa</h3>
      <ul class="flex flex-wrap gap-2">
        @for (component of b.components; track component) {
          <li>
            <a
              class="inline-flex h-[var(--mimi-button-h,2rem)] items-center rounded-[var(--mimi-radius)] border border-input px-3 font-mono text-[0.8125rem] mimi-transition hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              [routerLink]="'/docs/components/' + component"
              >{{ component }}</a
            >
          </li>
        }
      </ul>

      <h2 id="code" [class]="h2">Código</h2>
      @for (file of b.files; track file.name) {
        <h3 class="mt-2 font-mono text-[0.875rem] font-semibold">{{ file.name }}</h3>
        <div class="overflow-hidden rounded-card border">
          <app-folded-code [code]="file.code" [lang]="file.lang" [label]="file.name" />
        </div>
      }

      <h2 id="api" [class]="h2">API</h2>
      @for (table of tables(); track table.title) {
        @if (table.rows.length > 0) {
          <div
            class="overflow-x-auto rounded-card border"
            appScrollRegion
            role="region"
            [attr.aria-label]="table.title"
          >
            <table class="w-full text-left text-[0.875rem]">
              <thead class="bg-muted text-muted-foreground">
                <tr>
                  <th scope="col" class="px-4 py-2.5 font-medium">{{ table.title }}</th>
                  <th scope="col" class="px-4 py-2.5 font-medium">Tipo</th>
                  <th scope="col" class="px-4 py-2.5 font-medium">Por defecto</th>
                  <th scope="col" class="px-4 py-2.5 font-medium">Descripción</th>
                </tr>
              </thead>
              <tbody>
                @for (row of table.rows; track row.name) {
                  <tr class="border-t align-top">
                    <td class="px-4 py-2.5 font-mono text-[0.8125rem]">{{ row.name }}</td>
                    <td class="px-4 py-2.5 font-mono text-[0.8125rem] text-muted-foreground">
                      {{ row.type }}
                    </td>
                    <td class="px-4 py-2.5 font-mono text-[0.8125rem]">{{ row.default }}</td>
                    <td class="px-4 py-2.5 text-pretty">{{ row.description }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      }
      <app-page-pager class="mt-11" />
    </article>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BlockDoc {
  readonly block = input.required<BlockPage>();

  protected readonly h2 = 'text-[1.25rem] font-semibold tracking-[-0.015em]';
  protected readonly h3 = 'mt-2 text-[0.9375rem] font-semibold';
  protected readonly prose = 'text-[0.875rem] leading-relaxed text-pretty';
  protected readonly list =
    'flex list-disc flex-col gap-1.5 ps-5 text-[0.875rem] leading-relaxed text-pretty';
  protected readonly chip = 'rounded-[6px] bg-muted px-1.5 py-0.5 font-mono text-[0.8125rem]';
  protected readonly mono = 'font-mono text-[0.8125rem]';

  /** El nombre del Block en el menú del sitio («Inicio de sesión»; D-4). */
  protected readonly title = computed(() => blockTitle(this.block().name));

  /** «Copiar como Markdown»: un resumen (el .md completo es la 1.0-18). */
  protected readonly markdown = computed(() => {
    const b = this.block();
    return blockMarkdown({ ...b, title: this.title() });
  });

  protected readonly page = computed(() =>
    this.block().kind === 'page' ? pageInfo(this.block().name) : null,
  );

  protected readonly tables = computed(() => [
    { title: 'Entrada', rows: this.block().inputs },
    { title: 'Salida', rows: this.block().outputs },
  ]);
}
