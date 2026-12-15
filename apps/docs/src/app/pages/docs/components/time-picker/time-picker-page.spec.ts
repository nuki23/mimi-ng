import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { MIMI_TIME_PICKER_TEXT } from '@/components/ui/time-picker';
import { examples, PAGE_EXAMPLES_TIMEOUT, settle } from '../../../../code/code-preview.testing';
import { HighlighterService } from '../../../../code/highlighter.service';
import { validateDocPage } from '../../../../doc-page/doc-page.rules';
import { TimePickerPage } from './time-picker-page';
import { TIME_PICKER_PAGE } from './time-picker.page';

describe('TimePickerPage', () => {
  it('cumple la plantilla', () => expect(validateDocPage(TIME_PICKER_PAGE)).toEqual([]));

  it('el ejemplo de 12 o 24 horas va en su propia categoría, antes de los estados (M.41)', () => {
    expect(TIME_PICKER_PAGE.examples.variants?.map((e) => e.id)).toEqual(['locale']);
    expect(TIME_PICKER_PAGE.examples.variants?.[0].title).toBe('12 o 24 horas');
    expect(TIME_PICKER_PAGE.examples.advanced?.map((e) => e.id)).toEqual(['phone']);
  });

  it(
    'cada ejemplo corre en Preview, cada botón tiene nombre y la pestaña Código muestra el archivo real',
    async () => {
      TestBed.configureTestingModule({
        providers: [
          provideRouter([]),
          {
            provide: HighlighterService,
            useValue: { highlight: () => new Promise(() => undefined) },
          },
        ],
      });
      const fixture = TestBed.createComponent(TimePickerPage);
      await settle(fixture);
      const el = fixture.nativeElement as HTMLElement;
      const previews = examples(fixture);
      // La demo y cuatro ejemplos.
      expect(previews.length).toBe(5);
      // Los textos del panel en español, como Date Picker con los del calendario.
      expect(fixture.debugElement.injector.get(MIMI_TIME_PICKER_TEXT).pickTime).toBe('Elegir hora');
      for (const { example, code } of previews) {
        expect(example?.querySelector('mimi-time-picker')).not.toBeNull();
        expect(code).toContain("from '@/components/ui/time-picker';");
        expect(code).toMatch(/export class TimePicker\w+Example/);
      }
      // Cada botón tiene nombre: una etiqueta propia (aria-labelledby, con el valor visible; WCAG
      // 2.5.3) o un <label for>.
      for (const button of Array.from(
        el.querySelectorAll<HTMLButtonElement>('mimi-time-picker button[aria-haspopup]'),
      )) {
        const own = button.getAttribute('aria-labelledby')?.split(' ')[0];
        const named =
          (own && document.getElementById(own)?.textContent?.trim()) ||
          (button.id && el.querySelector(`label[for="${button.id}"]`));
        expect(named, button.outerHTML).toBeTruthy();
      }
      const labels = Array.from(el.querySelectorAll('mimi-time-picker button')).map((b) =>
        b.textContent?.trim(),
      );
      // En 24 horas, con dos cifras; en en-US y con hourCycle="12", en 12 horas.
      expect(labels).toContain('07:30');
      expect(labels.some((label) => /^4:45\sPM$/.test(label ?? ''))).toBe(true);
      expect(labels.some((label) => /^10:00\sp/.test(label ?? ''))).toBe(true);
      expect(el.querySelector('h1')!.textContent!.trim()).toBe('Time Picker');
    },
    PAGE_EXAMPLES_TIMEOUT,
  );
});
