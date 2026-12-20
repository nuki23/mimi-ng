import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { SITE_LOCALE, type SiteLocale } from '../../../../i18n/locale';
import { SITE_TEXT_ES } from '../../../../i18n/es/site';
import { guideMarkdown } from '../../../../page-v2/markdown';
import { AiPage } from '../ai-page';
import { AI_ES } from '../ai.es';
import { AI_COMMANDS, AI_FILES, AI_TEXT } from './ai-text';

const text = (node: Element | null | undefined) =>
  node?.textContent?.replace(/\s+/g, ' ').trim() ?? '';

async function render(locale: SiteLocale = 'es'): Promise<HTMLElement> {
  TestBed.configureTestingModule({
    providers: [provideRouter([]), { provide: SITE_LOCALE, useValue: locale }],
  });
  const fixture = TestBed.createComponent(AiPage);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

describe('Para IA (1.0-25)', () => {
  it('llms.txt y mimi.json (IA.1) están «Disponible»; lo demás, «Pronto», y «Y si no usas IA» sin etiqueta', async () => {
    const el = await render();
    const titles = Array.from(el.querySelectorAll('h2')).map((h2) => {
      const badge = h2.querySelector('[mimiBadge]');
      return [h2.dataset['toc'], badge ? text(badge) : null];
    });
    expect(titles).toEqual([
      ['llms.txt', 'Disponible'],
      ['mimi.json', 'Disponible'],
      ['ng g mimi-ai', 'Pronto'],
      ['Comandos /mimi', 'Pronto'],
      ['mimi:check', 'Pronto'],
      ['MCP', 'Pronto'],
      ['Y si no usas IA', null],
    ]);
  });

  it.each(['es', 'en'] as const)('las direcciones de los archivos (%s)', async (locale) => {
    const el = await render(locale);
    const links = Array.from(el.querySelectorAll('app-ai-files tbody a'));
    expect(links.map((a) => a.getAttribute('href'))).toEqual(AI_FILES[locale]);
    const prompt = text(el.querySelector('[data-slot="prompt"]'));
    expect(prompt).toContain(`https://ng.mimiworks.dev${locale === 'en' ? '/en' : ''}/llms.txt`);
  });

  it('lo que todavía no existe no se puede copiar, y sus resultados son un dibujo', async () => {
    const el = await render();
    // Los únicos botones de copiar: «Copiar como Markdown» y el texto para el asistente.
    const copies = Array.from(el.querySelectorAll('app-copy-button'));
    expect(copies.length).toBe(1);
    expect(copies[0].closest('app-ai-files')).not.toBeNull();
    const commands = Array.from(el.querySelectorAll('app-ai-commands article'));
    expect(commands.map((c) => text(c.querySelector('header code')))).toEqual(
      AI_COMMANDS.map((name) => `/mimi:${name}`),
    );
    for (const command of commands) {
      expect(text(command.querySelector('header [mimiBadge]'))).toBe('Pronto');
      expect(command.querySelector('[inert]')).not.toBeNull();
      expect(command.querySelector('button:not([inert] button)')).toBeNull();
    }
  });

  it('no promete fechas ni versiones', () => {
    const all = JSON.stringify([AI_ES, AI_TEXT]);
    expect(all).not.toMatch(/\b20\d\d\b|\b0\.9\.\d|\b1\.0\b|próxima semana|este mes/i);
  });

  it('su Markdown lleva los textos de las piezas, no solo su etiqueta', () => {
    const md = guideMarkdown(AI_ES, SITE_TEXT_ES);
    expect(md).toContain('## llms.txt (Disponible)');
    expect(md).toContain('## mimi:check (Pronto)');
    expect(md).toContain('`https://ng.mimiworks.dev/llms-full.txt`');
    expect(md).toContain('### /mimi:theme: Cambia el aspecto de toda la app');
    expect(md).toContain('├─ AGENTS.md');
    expect(md).not.toContain('interactivo, en el sitio');
  });
});
