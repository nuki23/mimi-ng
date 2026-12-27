import { TestBed } from '@angular/core/testing';
import {
  MIMI_THEME_STYLE_ID,
  applyMimiTheme,
  mimiThemeToCss,
} from '@/components/ui/theme/provider';
import {
  PRESET_STORAGE_KEY,
  PRESET_STYLE_ID,
  SITE_PRESETS,
  SitePresetService,
} from './site-preset.service';

describe('SitePresetService', () => {
  const style = () => document.getElementById(PRESET_STYLE_ID);
  const clean = () => {
    localStorage.clear();
    style()?.remove();
    document.head.querySelectorAll('link[data-theme-fonts]').forEach((link) => link.remove());
    applyMimiTheme(document, null);
  };
  beforeEach(clean);
  afterEach(() => {
    vi.restoreAllMocks();
    clean();
  });

  it('sin elección es Mimi: el CSS de la librería, sin nada más', () => {
    const service = TestBed.inject(SitePresetService);
    expect(service.preset()).toBe('mimi');
    expect(service.name()).toBe('Mimi');
    expect(style()).toBeNull();
  });

  it('«Simple» agrega su CSS y se recuerda; volver a Mimi lo quita', async () => {
    const service = TestBed.inject(SitePresetService);
    await service.set('simple');
    expect(style()!.textContent).toContain('--mimi-glow-strength: 0');
    expect(localStorage.getItem(PRESET_STORAGE_KEY)).toBe('simple');
    await service.set('mimi');
    expect(style()).toBeNull();
  });

  it('cada tema trae el CSS de su preset, y al cambiar queda solo el último', async () => {
    const service = TestBed.inject(SitePresetService);
    for (const theme of SITE_PRESETS) {
      await service.set(theme.id);
      expect(document.querySelectorAll(`#${PRESET_STYLE_ID}`).length).toBe(theme.load ? 1 : 0);
      if (!theme.load) continue;
      expect(style()!.dataset['theme']).toBe(theme.id);
      expect(style()!.textContent).toBe(mimiThemeToCss(await theme.load()));
    }
    // Dos elecciones seguidas: gana la última, llegue cuando llegue.
    await Promise.all([service.set('simple'), service.set('mono')]);
    expect(style()!.dataset['theme']).toBe('mono');
  });

  it('las letras se piden solo con su tema, una vez, y del propio sitio', async () => {
    const service = TestBed.inject(SitePresetService);
    const links = () => Array.from(document.head.querySelectorAll('link[data-theme-fonts]'));
    for (const id of ['mono', 'simple', 'mimi'] as const) await service.set(id);
    expect(links()).toEqual([]);
    await service.set('pop');
    await service.set('mimi');
    await service.set('pop');
    expect(links().map((link) => link.getAttribute('href'))).toEqual(['theme-pop.css']);
  });

  it('si se vuelve a Mimi mientras «Simple» llega, no se aplica', async () => {
    const service = TestBed.inject(SitePresetService);
    const pending = service.set('simple');
    await service.set('mimi');
    await pending;
    expect(style()).toBeNull();
  });

  it('la página «Tema» sigue ganando: su CSS va después', async () => {
    applyMimiTheme(document, { radius: '4px' });
    await TestBed.inject(SitePresetService).set('simple');
    const page = document.getElementById(MIMI_THEME_STYLE_ID)!;
    expect(style()!.compareDocumentPosition(page)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  it('la vista previa de un Block sigue al sitio por el evento storage', async () => {
    const service = TestBed.inject(SitePresetService);
    localStorage.setItem(PRESET_STORAGE_KEY, 'simple');
    window.dispatchEvent(new StorageEvent('storage', { key: PRESET_STORAGE_KEY }));
    expect(service.preset()).toBe('simple');
    await vi.waitFor(() => expect(style()).not.toBeNull());
  });

  it('un valor guardado que no existe, o un localStorage que lanza error: Mimi', async () => {
    localStorage.setItem(PRESET_STORAGE_KEY, 'otro');
    expect(TestBed.inject(SitePresetService).preset()).toBe('mimi');
    TestBed.resetTestingModule();
    const fail = () => {
      throw new Error('bloqueado');
    };
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(fail);
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(fail);
    const service = TestBed.inject(SitePresetService);
    await service.set('simple');
    expect(service.preset()).toBe('simple');
  });
});
