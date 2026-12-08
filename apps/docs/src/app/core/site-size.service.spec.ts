import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MimiButton } from '@/components/ui/button';
import { MIMI_SIZE } from '@/components/ui/utils/size';
import { appConfig } from '../app.config';
import { SITE_DEFAULT_SIZE, SIZE_STORAGE_KEY, SiteSizeService } from './site-size.service';

describe('SiteSizeService', () => {
  let html: HTMLElement;

  beforeEach(() => {
    localStorage.clear();
    html = document.documentElement;
    html.removeAttribute('data-size');
  });

  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
    html.removeAttribute('data-size');
  });

  it('sin elección, sm (el tamaño del sitio), en data-size de <html>', () => {
    const size = TestBed.inject(SiteSizeService);
    expect(SITE_DEFAULT_SIZE).toBe('sm');
    expect(size.size()).toBe('sm');
    expect(html.getAttribute('data-size')).toBe('sm');
  });

  it('set() cambia data-size y guarda la elección; una elección guardada gana', () => {
    TestBed.inject(SiteSizeService).set('lg');
    expect(html.getAttribute('data-size')).toBe('lg');
    expect(localStorage.getItem(SIZE_STORAGE_KEY)).toBe('lg');

    TestBed.resetTestingModule();
    localStorage.setItem(SIZE_STORAGE_KEY, 'md');
    expect(TestBed.inject(SiteSizeService).size()).toBe('md');
  });

  it('ignora un valor guardado que no es un tamaño, y un localStorage que lanza error', () => {
    localStorage.setItem(SIZE_STORAGE_KEY, 'xl');
    expect(TestBed.inject(SiteSizeService).size()).toBe('sm');

    TestBed.resetTestingModule();
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('bloqueado');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('bloqueado');
    });
    const size = TestBed.inject(SiteSizeService);
    expect(() => size.set('md')).not.toThrow();
    expect(size.size()).toBe('md');
  });

  it('app.config lo da como MIMI_SIZE: un Button sin size toma el tamaño del sitio', () => {
    @Component({ imports: [MimiButton], template: `<button mimiBtn>Hola</button>` })
    class Host {}
    TestBed.configureTestingModule({
      providers: appConfig.providers.filter(
        (p) => (p as { provide?: unknown }).provide === MIMI_SIZE,
      ),
    });
    expect(TestBed.inject(MIMI_SIZE)).toBe(TestBed.inject(SiteSizeService));
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const button = fixture.nativeElement.querySelector('button') as HTMLElement;
    // Sin size propio no escribe data-size: hereda el de <html> por la cascada.
    expect(button.hasAttribute('data-size')).toBe(false);
    expect(html.getAttribute('data-size')).toBe('sm');
    TestBed.inject(SiteSizeService).set('lg');
    expect(TestBed.inject(MIMI_SIZE).size()).toBe('lg');
  });
});
