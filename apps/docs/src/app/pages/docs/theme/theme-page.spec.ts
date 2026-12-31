import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { HighlighterService } from '../../../code/highlighter.service';
import { SITE_LOCALE } from '../../../i18n/locale';
import { bestText, contrast, DARK_TEXT, LIGHT_TEXT } from './theme-color';
import { ThemePage } from './theme-page';

describe('theme-color', () => {
  it('reproduce el contraste de los tokens de fábrica', () => {
    // primary-foreground sobre primary del tema claro: 0.985 sobre 0.205 (≈ 17:1).
    expect(contrast('oklch(0.985 0 0)', 'oklch(0.205 0 0)')).toBeGreaterThan(15);
    expect(contrast('#ffffff', '#000000')).toBeCloseTo(21, 1);
  });

  it('elige el texto que más contrasta: claro sobre oscuro y oscuro sobre claro', () => {
    expect(bestText('oklch(0.52 0.2 262)').text).toBe(LIGHT_TEXT);
    expect(bestText('#fde047').text).toBe(DARK_TEXT);
    // Un gris medio no llega a 4,5:1 con ninguno de los dos.
    expect(bestText('#777777').ratio).toBeLessThan(4.6);
  });
});

describe('ThemePage', () => {
  for (const [locale, name] of [
    ['es', 'Abrir el editor de temas'],
    ['en', 'Open the theme editor'],
  ] as const) {
    it(`los temas y un solo editor: su botón lleva a su página (${locale})`, async () => {
      TestBed.configureTestingModule({
        providers: [
          provideRouter([]),
          { provide: SITE_LOCALE, useValue: locale },
          {
            provide: HighlighterService,
            useValue: { highlight: () => new Promise(() => undefined) },
          },
        ],
      });
      const fixture = TestBed.createComponent(ThemePage);
      await fixture.whenStable();
      const el = fixture.nativeElement as HTMLElement;
      expect([...el.querySelectorAll('h2[id]')].map((h) => h.id)).toEqual([
        'themes',
        'create',
        // Cambiar de tema en vivo, con `applyMimiTheme()` (0.13.0, F 7.11).
        'live-change',
      ]);
      const link = el.querySelector<HTMLAnchorElement>('app-theme-create a')!;
      expect(link.textContent!.trim()).toBe(name);
      expect(link.getAttribute('href')).toBe('/docs/theme/editor');
      expect(el.querySelector('mimi-toggle-group, input[type="color"]')).toBeNull();
    });
  }
});
