import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { HighlighterService } from '../../code/highlighter.service';
import { INSTALLATION_ES } from './guides/installation.es';
import { InstallationPage } from './installation-page';

/**
 * Instalación con la plantilla nueva (1.0-20): los textos están en `guides/installation.es.ts`
 * (D12); la plantilla de guías la prueban guide-page/guide-pages.spec.ts y sus reglas.
 */
describe('InstallationPage', () => {
  async function setup() {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        {
          provide: HighlighterService,
          useValue: { highlight: () => new Promise(() => undefined), peek: () => null },
        },
      ],
    });
    const fixture = TestBed.createComponent(InstallationPage);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const commands = Array.from(el.querySelectorAll('app-code-block pre')).map((pre) =>
      pre.textContent?.trim(),
    );
    return { el, commands, text: el.textContent!.replace(/\s+/g, ' ') };
  }

  /** El texto de un desplegable de «Más detalles», por su título. */
  function details(el: HTMLElement, summary: string): string {
    const item = Array.from(el.querySelectorAll('details')).find(
      (d) => d.querySelector('summary')!.textContent!.trim() === summary,
    );
    expect(item, summary).toBeDefined();
    return item!.textContent!.replace(/\s+/g, ' ');
  }

  it('actualización transaccional (02/12/2026): explica las salidas y --dry-run', async () => {
    const { el, text } = await setup();
    const item = details(el, 'Si modificaste un componente');
    expect(item).toContain('no cambia nada');
    expect(item).toContain('--overwrite');
    expect(item).toContain('--partial');
    expect(text).toContain('--dry-run');
    expect(text).toContain('.modificado');
  });

  it('sigue el recorrido real de la CLI: cuatro pasos y «Más detalles»', async () => {
    const { el, text } = await setup();
    expect(Array.from(el.querySelectorAll('h2[id]')).map((h) => h.id)).toEqual([
      'requirements',
      'install',
      'add',
      'use',
      'details',
    ]);
    expect(INSTALLATION_ES.sections.filter((s) => s.step).map((s) => s.step)).toEqual([1, 2, 3, 4]);
    // La CLI ya está publicada en npm (tarea L.6).
    expect(text).not.toContain('disponible pronto');
  });

  it('anota el requisito de @scope como del sitio, no de la librería', async () => {
    const { el } = await setup();
    const note = details(el, 'Navegadores para ver este sitio');
    expect(note).toContain('@scope');
    expect(note).toContain('Este sitio');
    expect(note).toContain('no usan');
  });

  it('muestra los comandos que existen hoy', async () => {
    const { commands } = await setup();
    for (const command of [
      'ng new mi-app --style=tailwind',
      'ng add @mimi-ng/cli',
      'ng add @mimi-ng/cli --icons',
      'ng g mimi button',
      'ng g mimi button input card',
      'ng g mimi',
      'ng g @mimi-ng/cli:ui button',
      'ng g mimi button --overwrite',
      'pnpm approve-builds',
    ]) {
      expect(commands, command).toContain(command);
    }
    expect(commands.join('\n')).not.toContain('mimi add');
  });

  it('pnpm: explica minimumReleaseAge solo con lo que dice su documentación (tarea 0.1.1-2)', async () => {
    const { el } = await setup();
    const heading = el.querySelector('h3#pnpm-release-age')!;
    expect(heading.textContent?.trim()).toBe('Versiones recién publicadas');
    const text = heading.nextElementSibling!.textContent!.replace(/\s+/g, ' ');
    expect(text).toContain('minimumReleaseAge vale 1440 minutos por defecto');
    expect(text).toContain('minimumReleaseAgeStrict');
    const link = heading.nextElementSibling!.querySelector('a')!;
    expect(link.getAttribute('href')).toBe(
      'https://pnpm.io/settings/dependency-resolution#minimumreleaseage',
    );
    expect(link.getAttribute('rel')).toBe('noopener noreferrer');
  });

  // Revisión de la tanda de calidad (10/12/2026, decisión 2 del usuario): con pnpm, en CI se
  // instala con frozen-lockfile; ng add se corre en tu máquina y se sube el lockfile.
  it('pnpm en CI: ng add en tu máquina y el lockfile subido; si no, ERR_PNPM_OUTDATED_LOCKFILE', async () => {
    const { el } = await setup();
    const heading = el.querySelector('h3#pnpm-ci')!;
    expect(heading, 'el subtítulo «En CI» dentro de «Si usas pnpm»').not.toBeNull();
    expect(heading.textContent?.trim()).toBe('En CI');
    const text = heading.nextElementSibling!.textContent!.replace(/\s+/g, ' ');
    expect(text).toContain('ng add');
    expect(text).toContain('lockfile');
    expect(text).toContain('frozen-lockfile');
    expect(text).toContain('ERR_PNPM_OUTDATED_LOCKFILE');
  });

  it('explica cuándo usar la forma larga, y que sin ng add no funciona ninguna', async () => {
    const { el } = await setup();
    const item = details(el, 'Cuándo usar la forma larga del comando');
    expect(item).toContain('Si Mimi no está en esa lista');
    expect(item).toContain('ng g @mimi-ng/cli:ui button');
    expect(item).toContain('ninguna de las dos funciona');
  });

  it('para actualizar, solo lo que existe: ng g mimi con --overwrite, --partial y --dry-run', async () => {
    const { el, text } = await setup();
    for (const flag of ['--overwrite', '--partial', '--dry-run']) expect(text).toContain(flag);
    expect(el.querySelector('h3#update')).toBeNull();
    expect(text).not.toContain('mimi update');
    expect(text).not.toContain('Versión futura');
  });

  it('explica qué modifica ng add y por qué .mimi/ va en git', async () => {
    const { el, text } = await setup();
    const table = el.querySelector('[role="region"][aria-label="Lo que cambia"]')!;
    const files = Array.from(table.querySelectorAll('tbody th')).map((th) =>
      th.textContent?.trim(),
    );
    expect(files).toEqual([
      'src/styles.css',
      'tsconfig.json',
      'angular.json',
      'package.json',
      'src/app/components/ui/',
      'mimi.json',
      '.mimi/',
    ]);
    expect(text).toContain('Guarda la carpeta .mimi/ en git');
    expect(text).toContain('ERR_PNPM_IGNORED_BUILDS');
  });
});
