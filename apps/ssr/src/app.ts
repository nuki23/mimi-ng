import { NgComponentOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  type Type,
  computed,
  input,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
import {
  RouterOutlet,
  type Routes,
  provideRouter,
  withComponentInputBinding,
} from '@angular/router';
import { MIMI_THEME_SIMPLE } from '@/components/ui/theme/simple';
import { provideMimiTheme } from '@/components/ui/theme/provider';
import type { DocExample } from '../../docs/src/app/doc-page/doc-page.types';
import { CONTENT_ES } from '../../docs/src/app/llms/content';
import { BLOCK_PREVIEWS } from '../../docs/src/app/preview/block-previews';
import { CASES } from './cases';

/** Un ejemplo de la página. `component` vacío no pasa: la lista sale de la documentación. */
interface Shown {
  id: string;
  component: Type<unknown>;
  inputs?: Record<string, unknown>;
}

/** Todos los ejemplos de cada componente, de su página de la documentación: uno nuevo entra solo. */
const PAGES = new Map<string, Shown[]>();
for (const entry of CONTENT_ES) {
  if (entry.kind !== 'component') continue;
  const { demo, examples, install } = entry.page;
  const all: Omit<DocExample, 'more'>[] = [demo, ...Object.values(examples).flat()].flatMap(
    (example) => (example.more ? [example, example.more] : [example]),
  );
  PAGES.set(
    install,
    all.map(({ component }, i) => ({ id: `${i}`, component })),
  );
}

@Component({
  selector: 'app-shown',
  imports: [NgComponentOutlet],
  template: `
    <main>
      @for (item of items(); track item.id) {
        <section [attr.data-example]="item.id" class="p-4">
          <ng-container
            [ngComponentOutlet]="item.component"
            [ngComponentOutletInputs]="item.inputs"
          />
        </section>
      }
    </main>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ShownPage {
  readonly shown = input<readonly Shown[]>();
  protected readonly items = computed(() => this.shown() ?? []);
}

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  template: '<router-outlet />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {}

const page = (path: string, shown: () => Shown[] | Promise<Shown[]>): Routes[number] => ({
  path,
  component: ShownPage,
  resolve: { shown },
});

export const ROUTES: Routes = [
  ...Array.from(PAGES, ([name, shown]) => page(`c/${name}`, () => shown)),
  ...Object.entries(BLOCK_PREVIEWS).flatMap(([name, { load, states }]) =>
    Object.entries({ '': {}, ...states }).map(([state, inputs]) =>
      page(`b/${name}${state && '/'}${state}`, async () => [
        { id: '0', component: await load(), inputs },
      ]),
    ),
  ),
  ...Object.entries(CASES).map(([name, component]) =>
    page(`x/${name}`, () => [{ id: '0', component }]),
  ),
];

export const PROVIDERS = [
  provideBrowserGlobalErrorListeners(),
  provideRouter(ROUTES, withComponentInputBinding()),
  provideClientHydration(withEventReplay()),
  provideMimiTheme(MIMI_THEME_SIMPLE),
];
