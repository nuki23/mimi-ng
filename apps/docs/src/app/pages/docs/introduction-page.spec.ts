import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { HighlighterService } from '../../code/highlighter.service';
import { FOUNDATION_PACKAGES } from './guides/foundations.data';
import { INTRODUCTION_COMPONENTS, IntroductionPage } from './introduction-page';

async function render(): Promise<HTMLElement> {
  TestBed.configureTestingModule({
    providers: [
      provideRouter([]),
      {
        provide: HighlighterService,
        useValue: { highlight: () => new Promise(() => undefined), peek: () => null },
      },
    ],
  });
  const fixture = TestBed.createComponent(IntroductionPage);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

describe('IntroductionPage', () => {
  it('lista todos los componentes del registro, sin «próximamente»', async () => {
    // FOUNDATION_PACKAGES ya se compara con registry.json en foundations-page.spec.ts.
    expect(INTRODUCTION_COMPONENTS.map((c) => c.id).sort()).toEqual(
      Object.keys(FOUNDATION_PACKAGES).sort(),
    );
    const el = await render();
    const chips = el.querySelectorAll('section:has(#components) [data-slot="links"] li');
    expect(chips.length).toBe(INTRODUCTION_COMPONENTS.length);
    // Los que tienen página, con enlace (1.0-20); los demás, como texto.
    const links = el.querySelectorAll('section:has(#components) [data-slot="links"] a');
    expect(links.length).toBe(INTRODUCTION_COMPONENTS.filter((c) => c.page).length);
    expect(el.textContent).not.toContain('próximamente');
  });

  it('la lista va en orden alfabético por nombre (revisor, tanda 3)', () => {
    const names = INTRODUCTION_COMPONENTS.map((c) => c.name);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, 'en')));
  });

  it('termina con «Por qué «Mimi»», con su h2 para la TOC', async () => {
    const el = await render();
    const last = Array.from(el.querySelectorAll('h2[id]')).at(-1)!;
    expect(last.id).toBe('why-mimi');
    expect(last.textContent?.trim()).toBe('Por qué «Mimi»');
    expect(el.textContent).toContain('Mimi viene de «mi, mi»');
    expect(el.textContent).toContain('Mimi nació como «lo mío». Su promesa es que sea tuyo.');
  });
});
