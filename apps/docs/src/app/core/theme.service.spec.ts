import { DOCUMENT } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { SITE_DEFAULT_SCHEME, THEME_STORAGE_KEY, ThemeService } from './theme.service';

describe('ThemeService', () => {
  let html: HTMLElement;

  beforeEach(() => {
    localStorage.clear();
    html = TestBed.inject(DOCUMENT).documentElement;
    html.classList.remove('dark');
  });

  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
    html.classList.remove('dark');
  });

  it('sin elección, oscuro (el modo del sitio, diseño del 08/12/2026), aunque el sistema pida claro', () => {
    const matchMedia = vi.fn(() => ({ matches: false }));
    vi.stubGlobal('matchMedia', matchMedia);
    const theme = TestBed.inject(ThemeService);

    expect(SITE_DEFAULT_SCHEME).toBe('dark');
    expect(theme.preference()).toBeNull();
    expect(theme.isDark()).toBe(true);
    expect(html.classList.contains('dark')).toBe(true);
    expect(matchMedia).not.toHaveBeenCalled();
    vi.unstubAllGlobals();
  });

  it('toggle() guarda la elección en localStorage y alterna .dark', () => {
    const theme = TestBed.inject(ThemeService);

    theme.toggle();
    expect(theme.isDark()).toBe(false);
    expect(html.classList.contains('dark')).toBe(false);
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('light');

    theme.toggle();
    expect(theme.isDark()).toBe(true);
    expect(html.classList.contains('dark')).toBe(true);
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');
  });

  it('una elección guardada gana al modo del sitio', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'light');
    const theme = TestBed.inject(ThemeService);

    expect(theme.isDark()).toBe(false);
    expect(html.classList.contains('dark')).toBe(false);
  });

  it('funciona aunque localStorage lance error', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('bloqueado');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('bloqueado');
    });
    const theme = TestBed.inject(ThemeService);

    expect(theme.isDark()).toBe(true);
    expect(() => theme.toggle()).not.toThrow();
    expect(theme.isDark()).toBe(false);
    expect(html.classList.contains('dark')).toBe(false);
  });
});
