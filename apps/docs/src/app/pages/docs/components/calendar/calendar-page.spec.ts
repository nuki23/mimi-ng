import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { examples, PAGE_EXAMPLES_TIMEOUT, settle } from '../../../../code/code-preview.testing';
import { HighlighterService } from '../../../../code/highlighter.service';
import { validateDocPage } from '../../../../doc-page/doc-page.rules';
import { CalendarPage } from './calendar-page';
import { CALENDAR_PAGE } from './calendar.page';

describe('CalendarPage', () => {
  async function setup() {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        {
          provide: HighlighterService,
          useValue: { highlight: () => new Promise(() => undefined) },
        },
      ],
    });
    const fixture = TestBed.createComponent(CalendarPage);
    await settle(fixture);
    return { fixture, previews: examples(fixture) };
  }
  const day = (root: Element, date: string) =>
    root.querySelector<HTMLElement>(`[data-date="${date}"]`)!;

  it('cumple la plantilla', () => expect(validateDocPage(CALENDAR_PAGE)).toEqual([]));

  it(
    'cada ejemplo corre en Preview y su pestaña Código muestra el archivo real',
    async () => {
      const { previews } = await setup();
      // La demo y tres ejemplos.
      expect(previews.length).toBe(4);
      for (const { example, code } of previews) {
        expect(example!.querySelector('mimi-calendar [role="grid"]')).not.toBeNull();
        expect(code).toContain("from '@/components/ui/calendar';");
        expect(code).toMatch(/export class Calendar\w+Example/);
      }
    },
    PAGE_EXAMPLES_TIMEOUT,
  );

  it('el periodo: el primer día empieza otro, el segundo lo cierra', async () => {
    const { fixture, previews } = await setup();
    const root = previews.find(({ code }) => code.includes('CalendarRangeExample'))!.example!;
    const status = () => root.querySelector('[role="status"]')!.textContent!.trim();
    expect(status()).toBe('Del 2026-09-14 al 2026-09-18');
    day(root, '2026-09-21').click();
    await settle(fixture);
    expect(status()).toBe('Elige el día final');
    day(root, '2026-09-24').click();
    await settle(fixture);
    expect(status()).toBe('Del 2026-09-21 al 2026-09-24');
  });

  it('los límites: ni fines de semana ni fuera de las fechas', async () => {
    const { previews } = await setup();
    const root = previews.find(({ code }) => code.includes('CalendarLimitsExample'))!.example!;
    for (const date of ['2026-09-04', '2026-09-12', '2026-09-13'])
      expect(day(root, date).getAttribute('aria-disabled'), date).toBe('true');
    expect(day(root, '2026-09-07').getAttribute('aria-disabled')).toBeNull();
  });
});
