import { ChangeDetectionStrategy, Component, DestroyRef, inject } from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { MimiButton } from '@/components/ui/button';
import { SITE_LOCALE } from '../i18n/locale';

const TEXT = {
  es: {
    title: 'Esta página no existe',
    text: 'Puede que la dirección esté mal escrita o que la página todavía no se haya creado.',
    docs: 'Ir a la documentación',
    home: 'Volver al inicio',
  },
  en: {
    title: 'This page does not exist',
    text: 'The address may be misspelled, or the page may not have been created yet.',
    docs: 'Go to the documentation',
    home: 'Back to home',
  },
};

@Component({
  selector: 'app-not-found-page',
  imports: [RouterLink, MimiButton],
  template: `
    <section class="mx-auto flex max-w-xl flex-col items-center gap-4 px-6 py-24 text-center">
      <p class="font-mono text-sm text-muted-foreground">404</p>
      <h1 class="text-[2.375rem] leading-[1.15] font-extrabold tracking-[-0.03em]">
        {{ t.title }}
      </h1>
      <p class="text-pretty text-muted-foreground">
        {{ t.text }}
      </p>
      <div class="flex flex-wrap justify-center gap-3">
        <a mimiBtn routerLink="/docs">{{ t.docs }}</a>
        <a mimiBtn variant="outline" routerLink="/">{{ t.home }}</a>
      </div>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotFoundPage {
  protected readonly t = TEXT[inject(SITE_LOCALE)];

  constructor() {
    // Sin prerender, el servidor responde 200 a cualquier ruta (modo SPA): `noindex`
    // evita que los buscadores indexen la 404. Se quita al salir de la página.
    const meta = inject(Meta);
    meta.updateTag({ name: 'robots', content: 'noindex' });
    inject(DestroyRef).onDestroy(() => meta.removeTag("name='robots'"));
  }
}
