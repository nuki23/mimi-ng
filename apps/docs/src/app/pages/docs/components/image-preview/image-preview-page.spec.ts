import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { MimiDialogService } from '@/components/ui/dialog';
import { examples, PAGE_EXAMPLES_TIMEOUT, settle } from '../../../../code/code-preview.testing';
import { HighlighterService } from '../../../../code/highlighter.service';
import { validateDocPage } from '../../../../doc-page/doc-page.rules';
import { ImagePreviewPage } from './image-preview-page';
import { IMAGE_PREVIEW_PAGE } from './image-preview.page';

describe('ImagePreviewPage', () => {
  async function setup() {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        {
          provide: HighlighterService,
          useValue: { highlight: () => new Promise(() => undefined) },
        },
      ],
    });
    const fixture = TestBed.createComponent(ImagePreviewPage);
    document.body.appendChild(fixture.nativeElement);
    await settle(fixture);
    return { fixture, el: fixture.nativeElement as HTMLElement };
  }

  afterEach(async () => {
    TestBed.inject(MimiDialogService).closeAll();
    await new Promise((r) => setTimeout(r, 30));
    document.querySelectorAll('.cdk-overlay-container').forEach((el) => el.replaceChildren());
    document.body.querySelectorAll('app-image-preview-page').forEach((el) => el.remove());
  });

  it('cumple la plantilla', () => expect(validateDocPage(IMAGE_PREVIEW_PAGE)).toEqual([]));

  it(
    'cada ejemplo corre en Preview, cada miniatura tiene nombre y cada imagen su alt',
    async () => {
      const { fixture, el } = await setup();
      const previews = examples(fixture);
      // La demo y dos ejemplos.
      expect(previews.length).toBe(3);
      for (const { example, code } of previews) {
        const thumbs = Array.from(example!.querySelectorAll('[data-slot="thumbnail"]'));
        expect(thumbs.length).toBeGreaterThan(0);
        for (const t of thumbs) expect(t.getAttribute('aria-label')).toMatch(/^Ver \S/);
        expect(code).toContain("from '@/components/ui/image-preview';");
        expect(code).toMatch(/export class ImagePreview\w+Example/);
        // Las imágenes son las del sitio, con su alt.
        for (const m of code.matchAll(/\{ src: '([^']+)', alt: '([^']+)'/g)) {
          expect(m[1]).toMatch(/^\/gallery\/[a-z]+\.svg$/);
          expect(m[2].length).toBeGreaterThan(5);
        }
      }
      expect(el.querySelector('h1')!.textContent!.trim()).toBe('Image Preview');
    },
    PAGE_EXAMPLES_TIMEOUT,
  );

  it('«Abrir desde el código»: el botón abre el visor en la primera foto, con los textos en español', async () => {
    const { fixture } = await setup();
    const open = examples(fixture).find(({ code }) => code.includes('ImagePreviewOpenExample'))!;
    open.example!.querySelector<HTMLButtonElement>('button[mimiBtn]')!.click();
    await settle(fixture);
    await settle(fixture);
    const viewer = document.querySelector('.cdk-dialog-container [data-slot="viewer"]')!;
    expect(viewer.querySelector('[data-slot="image"]')!.getAttribute('alt')).toBe(
      'Edificios con ventanas encendidas de noche',
    );
    expect(viewer.querySelector('[data-slot="close"]')!.getAttribute('aria-label')).toBe('Cerrar');
  });
});
