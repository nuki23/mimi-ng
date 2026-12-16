import { Component, type Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { App } from './app';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should render the router outlet', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('router-outlet')).not.toBeNull();
  });
});

@Component({ template: '<h1>Lenta</h1>' })
class SlowPage {}

describe('App: aviso de carga al navegar (M.44)', () => {
  it('mientras llega la página, una barra con nombre; al llegar, se quita', async () => {
    let arrive!: (page: Type<unknown>) => void;
    const page = new Promise<Type<unknown>>((resolve) => (arrive = resolve));
    TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([{ path: 'lenta', loadComponent: () => page }])],
    });
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const bar = () =>
      (fixture.nativeElement as HTMLElement).querySelector('[data-slot="nav-progress"]');
    expect(bar()).toBeNull();

    const navigation = TestBed.inject(Router).navigateByUrl('/lenta');
    await new Promise((r) => setTimeout(r));
    fixture.detectChanges();
    expect(bar()!.getAttribute('role')).toBe('progressbar');
    expect(bar()!.getAttribute('aria-label')).toBe('Cargando la página');

    arrive(SlowPage);
    await navigation;
    await fixture.whenStable();
    expect(bar()).toBeNull();
  });
});
