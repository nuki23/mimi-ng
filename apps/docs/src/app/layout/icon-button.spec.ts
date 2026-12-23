import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { mimiButtonVariants } from '@/components/ui/button/button.variants';
import { cn } from '@/components/ui/utils/cn';
import { SITE_BUTTON_BASE, SITE_ICON_BUTTON_CLASSES, siteButtonClasses } from './icon-button';
import { MobileNav } from './mobile-nav';
import { MobileNavService } from './mobile-nav.service';
import { SiteHeader } from './site-header';

/** Las clases propias de los botones de la cabecera, las que tenían con `mimiBtn` (M.25). */
const HEADER_EXTRAS = 'size-9 rounded-[min(var(--mimi-radius),10px)] [&_svg]:size-[18px]';

// Las pruebas corren en Node (ver design-source.spec.ts).
const ibNode = (
  globalThis as unknown as { process: { cwd(): string; getBuiltinModule(id: string): unknown } }
).process;
const ibFs = ibNode.getBuiltinModule('node:fs') as {
  readFileSync(p: string, e: 'utf8'): string;
};

const sorted = (value: string) => value.split(/\s+/).filter(Boolean).sort();

describe('SiteIconButton (M.25)', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [provideRouter([])] }));

  it('tiene las mismas clases que mimiBtn fantasma de ícono con las de la cabecera', () => {
    // Menos la luz: estos botones no llevan la directiva que la mueve.
    const expected = cn(
      mimiButtonVariants({ variant: 'ghost', tone: 'secondary', size: 'icon' }),
      HEADER_EXTRAS,
    ).replace(' mimi-light [--mimi-light-opacity:0.8]', '');
    expect(SITE_ICON_BUTTON_CLASSES).toBe(expected);
  });

  it('la cabecera y el menú móvil no usan Button (no lo traen a main)', () => {
    const dir = `${ibNode.cwd()}/apps/docs/src/app/layout`;
    // site-header-menus.ts sí usa Dropdown Menu: va en diferido (@defer), fuera de main.
    for (const file of ['site-header.ts', 'site-header.html', 'mobile-nav.ts', 'mobile-nav.html']) {
      const text = ibFs.readFileSync(`${dir}/${file}`, 'utf8');
      expect(text, file).not.toMatch(/mimiBtn|MimiButton|components\/ui\/button|utils\/cn/);
    }
  });

  it('pinta los botones de la cabecera con sus clases y las propias de cada uno', async () => {
    const fixture = TestBed.createComponent(SiteHeader);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const byLabel = (label: string) => el.querySelector<HTMLElement>(`[aria-label="${label}"]`)!;
    const menu = byLabel('Abrir menú');
    const github = byLabel('Repositorio de Mimi en GitHub');
    // «Cambiar a modo claro» u «oscuro», según el modo que haya: no depende del orden de las pruebas.
    const mode = el.querySelector<HTMLElement>('[aria-label^="Cambiar a modo"]')!;
    // Diseño nuevo (08/12/2026): en el teléfono, 44 px; desde lg, el tamaño del sitio.
    expect(sorted(menu.className)).toEqual(
      sorted(`${siteButtonClasses('touch')} -mr-1.5 lg:hidden`),
    );
    expect(sorted(github.className)).toEqual(
      sorted(`${siteButtonClasses('header')} max-lg:hidden`),
    );
    expect(sorted(mode.className)).toEqual(
      sorted(`${siteButtonClasses('header')} max-lg:size-11 max-lg:[&_svg]:size-5`),
    );
    expect(github.tagName).toBe('A');
  });

  it('las formas comparten la base de mimiBtn fantasma y solo cambian tamaño, radio e ícono', () => {
    expect(siteButtonClasses()).toBe(SITE_ICON_BUTTON_CLASSES);
    for (const shape of ['header', 'text', 'touch'] as const) {
      expect(siteButtonClasses(shape).startsWith(`${SITE_BUTTON_BASE} `), shape).toBe(true);
    }
    expect(siteButtonClasses('header')).toContain('size-[var(--mimi-button-h,2.5rem)]');
    expect(siteButtonClasses('touch')).toContain('size-11');
  });

  it('el botón de cerrar del menú móvil también, de 44 px (M.50)', async () => {
    const fixture = TestBed.createComponent(MobileNav);
    TestBed.inject(MobileNavService).open();
    await fixture.whenStable();
    const close = document.querySelector<HTMLElement>('[role="dialog"] [appIconBtn]')!;
    expect(close.getAttribute('aria-label')).toBe('Cerrar menú');
    expect(sorted(close.className)).toEqual(sorted(`${siteButtonClasses('touch')} -mr-3`));
  });
});
