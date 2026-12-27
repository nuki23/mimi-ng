import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  type OnInit,
  inject,
  input,
  signal,
} from '@angular/core';
import { MimiBadge } from '@/components/ui/badge';
import { MimiButton } from '@/components/ui/button';
import { MimiCardImports } from '@/components/ui/card';
import { MimiCheckbox } from '@/components/ui/checkbox';
import { MimiInput } from '@/components/ui/input';
import { MimiSwitch } from '@/components/ui/switch';
import { CodeBlock } from '../../../code/code-block';
import {
  SITE_PRESETS,
  SitePresetService,
  type SiteTheme,
  siteThemeCss,
} from '../../../core/site-preset.service';
import { injectThemeCardsBase, injectThemeScope } from './theme-scope';
import { injectThemeText } from './theme-text';

/** Lo que muestra cada tarjeta: componentes de verdad, pintados con el tema de la tarjeta. */
@Component({
  selector: 'app-theme-sample',
  imports: [MimiBadge, MimiButton, MimiCardImports, MimiCheckbox, MimiInput, MimiSwitch],
  template: `
    @let theme = this.theme();
    <div
      role="group"
      [attr.aria-label]="tx.sample(theme.name)"
      [attr.data-theme-card]="theme.id"
      [class.invisible]="!ready()"
      class="flex h-full flex-col items-start gap-4 bg-background p-5 font-sans text-foreground"
    >
      <div class="flex flex-col gap-1">
        <h3 mimiCardTitle>{{ theme.name }}</h3>
        <p mimiCardDescription>{{ tx.themes[theme.id] }}</p>
      </div>
      <!-- Solo se miran: inert las saca del Tab y del lector de pantalla (eran 30 paradas). -->
      <div inert class="flex flex-wrap gap-3">
        <button mimiBtn type="button">{{ tx.save }}</button>
        <button mimiBtn type="button" variant="outline">{{ tx.cancel }}</button>
      </div>
      <input inert mimiInput autocomplete="off" [attr.aria-label]="tx.name" value="Ana Torres" />
      <div inert class="flex flex-wrap items-center gap-x-5 gap-y-3">
        <mimi-switch [checked]="true" [aria-label]="tx.notices" />
        <mimi-checkbox [checked]="true" [aria-label]="tx.remember" />
        <span mimiBadge variant="soft" tone="success">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="M5 12.5l4.5 4.5L19 7" />
          </svg>
          {{ tx.done }}
        </span>
      </div>
    </div>
  `,
  host: { class: 'block' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ThemeSample implements OnInit {
  readonly theme = input.required<SiteTheme>();
  protected readonly tx = injectThemeText();
  /** Hasta que llega su tema no se ve: se vería un momento con el del sitio. */
  protected readonly ready = signal(false);
  private readonly paint = injectThemeScope();

  ngOnInit(): void {
    void this.paint(this.theme()).then(() => this.ready.set(true));
  }
}

/** «Los temas de Mimi»: una tarjeta por tema, con su muestra, «Usar», el `.css` y el comando. */
@Component({
  selector: 'app-theme-gallery',
  imports: [CodeBlock, MimiButton, ThemeSample],
  template: `
    <ul class="grid gap-4 md:grid-cols-2">
      @for (theme of themes; track theme.id) {
        @let used = site.preset() === theme.id;
        <li
          class="flex min-w-0 flex-col overflow-hidden rounded-card border bg-card"
          [attr.data-theme]="theme.id"
        >
          @defer (on viewport) {
            <app-theme-sample class="flex-1" [theme]="theme" />
          } @placeholder {
            <div class="h-[264px]"></div>
          }
          <div class="flex flex-col gap-3 border-t p-4">
            <div class="flex flex-wrap gap-2">
              <button
                mimiBtn
                type="button"
                [variant]="used ? 'soft' : 'outline'"
                [attr.aria-label]="(used ? tx.inUse : tx.use) + ' ' + theme.name"
                (click)="use(theme)"
              >
                {{ used ? tx.inUse : tx.use }}
              </button>
              @if (theme.load) {
                <button
                  mimiBtn
                  type="button"
                  variant="ghost"
                  [attr.aria-label]="tx.download + ' ' + theme.name"
                  (click)="download(theme)"
                >
                  {{ tx.download }}
                </button>
              }
            </div>
            <app-code-block
              prompt="$"
              [code]="command(theme)"
              [label]="tx.command(theme.name)"
              [copyLabel]="tx.copyCommand(theme.name)"
            />
          </div>
        </li>
      }
    </ul>
    <p role="status" class="sr-only">{{ status() }}</p>
  `,
  host: { class: 'block' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ThemeGallery {
  protected readonly themes = SITE_PRESETS;
  protected readonly tx = injectThemeText();
  protected readonly site = inject(SitePresetService);
  private readonly document = inject(DOCUMENT);
  protected readonly status = signal('');

  constructor() {
    injectThemeCardsBase();
  }

  /** Mimi ya viene con la librería; los demás, con su comando. */
  protected command(theme: SiteTheme): string {
    return theme.load ? `ng g mimi-theme ${theme.id}` : 'ng add @mimi-ng/cli';
  }

  protected async use(theme: SiteTheme): Promise<void> {
    await this.site.set(theme.id);
    this.status.set(`${this.tx.inUse} ${theme.name}`);
  }

  protected async download(theme: SiteTheme): Promise<void> {
    const css = `${this.tx.cssHeader(theme.name)}\n${await siteThemeCss(theme)}`;
    const url = URL.createObjectURL(new Blob([css], { type: 'text/css' }));
    const link = this.document.createElement('a');
    link.href = url;
    link.download = `mimi-${theme.id}.css`;
    link.click();
    URL.revokeObjectURL(url);
  }
}
