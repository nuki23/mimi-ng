import { DeferBlockState, TestBed } from '@angular/core/testing';
import { mimiThemeToCss } from '@/components/ui/theme/provider';
import { HighlighterService } from '../../../code/highlighter.service';
import {
  PRESET_STORAGE_KEY,
  PRESET_STYLE_ID,
  SITE_PRESETS,
} from '../../../core/site-preset.service';
import { SITE_LOCALE } from '../../../i18n/locale';
import { ThemeGallery } from './theme-gallery';
import { scopeThemeCss } from './theme-scope';

const fontLinks = () =>
  Array.from(document.head.querySelectorAll<HTMLLinkElement>('link[data-theme-fonts]'));

describe('scopeThemeCss', () => {
  it('pasa los selectores de la raíz al elemento, todos con el mismo peso', async () => {
    const css = [':root {', '  --a: 1;', '}', ':root:not(.dark) {', '}', '.dark {', '}'].join('\n');
    expect(scopeThemeCss(css, '[x]')).toBe(
      [
        '[x] {',
        '  --a: 1;',
        '}',
        ':where(html:not(.dark)) [x] {',
        '}',
        ':where(.dark) [x] {',
        '}',
      ].join('\n'),
    );
    // Y en el CSS de cada tema no queda ninguno sin pasar.
    for (const theme of SITE_PRESETS.filter((t) => t.load)) {
      const scoped = scopeThemeCss(mimiThemeToCss(await theme.load!()), '[x]');
      expect(scoped, theme.id).toContain('[x] {');
      expect(scoped.match(/^\s*(:root|\.dark)/gm), theme.id).toBeNull();
    }
  });
});

describe('ThemeGallery', () => {
  const clean = () => {
    localStorage.clear();
    document.getElementById(PRESET_STYLE_ID)?.remove();
    fontLinks().forEach((link) => link.remove());
  };
  beforeEach(clean);
  afterEach(() => {
    vi.restoreAllMocks();
    clean();
  });

  async function setup(locale: 'es' | 'en' = 'es') {
    TestBed.configureTestingModule({
      providers: [
        { provide: SITE_LOCALE, useValue: locale },
        {
          provide: HighlighterService,
          useValue: { highlight: () => new Promise(() => undefined), peek: () => null },
        },
      ],
    });
    const fixture = TestBed.createComponent(ThemeGallery);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const card = (id: string) => el.querySelector<HTMLElement>(`li[data-theme="${id}"]`)!;
    const button = (id: string, text: string) =>
      Array.from(card(id).querySelectorAll('button')).find((b) => b.textContent!.trim() === text)!;
    return { fixture, el, card, button };
  }

  it('una tarjeta por tema, en el orden del menú, con su comando; Mimi, sin nada que descargar', async () => {
    const { el, card, button } = await setup();
    const ids = Array.from(el.querySelectorAll('li')).map((li) => li.dataset['theme']);
    expect(ids).toEqual(['mimi', 'mono', 'simple', 'nube', 'tinta', 'pop']);
    for (const id of ids.slice(1)) {
      expect(card(id!).querySelector('pre')!.textContent).toContain(`ng g mimi-theme ${id}`);
      expect(button(id!, 'Descargar .css')).toBeDefined();
    }
    expect(card('mimi').querySelector('pre')!.textContent).toContain('ng add @mimi-ng/cli');
    expect(button('mimi', 'Descargar .css')).toBeUndefined();
  });

  it('«Usar» cambia el tema del sitio, lo recuerda y lo anuncia', async () => {
    const { fixture, el, button } = await setup();
    expect(button('mimi', 'En uso').getAttribute('aria-label')).toBe('En uso Mimi');
    button('nube', 'Usar').click();
    await vi.waitFor(() =>
      expect(document.getElementById(PRESET_STYLE_ID)?.dataset['theme']).toBe('nube'),
    );
    await vi.waitFor(async () => {
      await fixture.whenStable();
      expect(el.querySelector('[role="status"]')!.textContent).toBe('En uso Nube');
    });
    expect(localStorage.getItem(PRESET_STORAGE_KEY)).toBe('nube');
    expect(button('nube', 'En uso')).toBeDefined();
    expect(button('mimi', 'Usar')).toBeDefined();
    expect(fontLinks().map((link) => link.getAttribute('href'))).toEqual(['theme-nube.css']);
  });

  it('«Descargar .css» da el CSS del preset, con cómo usarlo', async () => {
    const { button } = await setup();
    let blob: Blob | undefined;
    vi.stubGlobal('URL', Object.assign(URL, { revokeObjectURL: () => undefined }));
    vi.spyOn(URL, 'createObjectURL').mockImplementation((value) => {
      blob = value as Blob;
      return 'blob:mimi';
    });
    const names: string[] = [];
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
      this: HTMLAnchorElement,
    ) {
      names.push(this.download);
    });
    button('tinta', 'Descargar .css').click();
    await vi.waitFor(() => expect(names).toEqual(['mimi-tinta.css']));
    const css = await blob!.text();
    const preset = await SITE_PRESETS.find((t) => t.id === 'tinta')!.load!();
    expect(css).toMatch(/^\/\* Tema «Tinta» de Mimi/);
    expect(css).toContain('después de theme-base.css');
    expect(css).toContain(mimiThemeToCss(preset));
  });

  it('cada muestra lleva su tema (sin tocar el del sitio) y pide solo sus letras', async () => {
    const { fixture, card } = await setup('en');
    const blocks = await fixture.getDeferBlocks();
    expect(blocks.length).toBe(6);
    expect(fontLinks()).toEqual([]);
    await blocks[3].render(DeferBlockState.Complete);
    const sample = card('nube').querySelector<HTMLElement>('[data-theme-card]')!;
    expect(sample.getAttribute('aria-label')).toBe('Nube sample');
    expect(sample.querySelector('h3')!.textContent).toBe('Nube');
    // La muestra se mira: nada de lo que lleva recibe el foco. Su nombre y su frase, a la vista.
    const focusable = sample.querySelectorAll('button, input, [role="switch"], [role="checkbox"]');
    expect(focusable.length).toBe(5);
    for (const element of focusable) expect(element.closest('[inert]')).not.toBeNull();
    expect(sample.querySelector('h3')!.closest('[inert]')).toBeNull();
    // Cada botón de copiar dice de qué tema es.
    const names = Array.from(
      fixture.nativeElement.querySelectorAll('app-copy-button button'),
      (button) => (button as HTMLElement).getAttribute('aria-label'),
    );
    expect(names.slice(0, 2)).toEqual(['Copy code for Mimi', 'Copy code for Mono']);
    expect(new Set(names).size).toBe(6);
    expect(sample.textContent).toContain('Colored shadows; the buttons lift');
    await vi.waitFor(() => {
      const css = Array.from(document.head.querySelectorAll('style')).map((s) => s.textContent);
      expect(css.some((text) => text?.includes('[data-theme-card="nube"] {'))).toBe(true);
    });
    expect(fontLinks().map((link) => link.dataset['themeFonts'])).toEqual(['nube']);
    expect(document.getElementById(PRESET_STYLE_ID)).toBeNull();
    // Al salir de la página no queda su CSS.
    fixture.destroy();
    const left = Array.from(document.head.querySelectorAll('style')).map((s) => s.textContent);
    expect(left.some((text) => text?.includes('[data-theme-card="nube"] {'))).toBe(false);
  });
});
