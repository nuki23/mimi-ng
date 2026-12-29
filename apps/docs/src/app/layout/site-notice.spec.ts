import { TestBed } from '@angular/core/testing';
import { type SiteLocale, SITE_LOCALE } from '../i18n/locale';
import { NEXT_VERSION } from '../next-version';
import { SITE } from '../site';
import { NOTICE_STORAGE_KEY, SiteNotice } from './site-notice';

describe('aviso de versión del sitio (0.13.0, 28/12/2026)', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  async function render(next: string, published = '0.12.0', locale: SiteLocale = 'es') {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [{ provide: SITE_LOCALE, useValue: locale }],
    });
    const fixture = TestBed.createComponent(SiteNotice);
    fixture.componentRef.setInput('next', next);
    fixture.componentRef.setInput('published', published);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    return {
      notice: () => el.querySelector<HTMLElement>('[data-slot="site-notice"]'),
      close: async () => {
        el.querySelector('button')!.click();
        await fixture.whenStable();
      },
      el,
    };
  }

  it('dice las dos versiones, en español y en inglés', async () => {
    const es = await render('0.13.0');
    expect(es.notice()!.textContent!.trim()).toBe(
      'Estás viendo la próxima versión, la 0.13.0. En npm está la 0.12.0, y algunas cosas pueden verse distintas.',
    );
    expect(es.notice()!.getAttribute('aria-label')).toBe('Aviso de versión');
    expect(es.el.querySelector('button')!.getAttribute('aria-label')).toBe('Cerrar el aviso');
    const en = await render('0.13.0', '0.12.0', 'en');
    expect(en.notice()!.textContent!.trim()).toBe(
      'You are viewing the next version, 0.13.0. npm has 0.12.0, and some things may look different.',
    );
  });

  it('sin próxima versión no pinta nada', async () => {
    const { el } = await render('');
    expect(el.childElementCount).toBe(0);
    expect(el.textContent!.trim()).toBe('');
  });

  it('se cierra y se recuerda; si cambia una versión, vuelve a salir', async () => {
    const first = await render('0.13.0');
    await first.close();
    expect(first.notice()).toBeNull();
    expect((await render('0.13.0')).notice()).toBeNull();
    expect((await render('0.14.0')).notice()).not.toBeNull();
    expect((await render('0.13.0', '0.12.1')).notice()).not.toBeNull();
  });

  it('sin acceso a localStorage, sale y se puede cerrar', async () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('bloqueado');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('bloqueado');
    });
    const { notice, close } = await render('0.13.0');
    expect(notice()).not.toBeNull();
    await close();
    expect(notice()).toBeNull();
  });

  it('las versiones: la publicada, la de la CLI; la próxima, más nueva o vacía', async () => {
    // Al publicar hay que vaciar NEXT_VERSION: si la CLI ya llega a ella, esto falla.
    const number = (v: string) => v.split('.').reduce((sum, part) => sum * 1000 + Number(part), 0);
    if (NEXT_VERSION) expect(number(NEXT_VERSION)).toBeGreaterThan(number(SITE.version));
    TestBed.configureTestingModule({});
    const { componentInstance } = TestBed.createComponent(SiteNotice);
    expect(componentInstance.next()).toBe(NEXT_VERSION);
    expect(componentInstance.published()).toBe(SITE.version);
    expect(NOTICE_STORAGE_KEY).toBe('mimi-docs-notice');
  });
});
