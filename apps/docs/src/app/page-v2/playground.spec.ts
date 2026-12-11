import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { HighlighterService } from '../code/highlighter.service';
import { BADGE_PAGE } from '../pages/docs/components/badge/badge.page';
import { BUTTON_PAGE } from '../pages/docs/components/button/button.page';
import { INPUT_PAGE } from '../pages/docs/components/input/input.page';
import { NUMBER_INPUT_PAGE } from '../pages/docs/components/number-input/number-input.page';
import { PASSWORD_PAGE } from '../pages/docs/components/password/password.page';
import { SWITCH_PAGE } from '../pages/docs/components/switch/switch.page';
import { ExampleCard } from './example-card';
import { Playground, playgroundCode, playgroundControls, playgroundInitial } from './playground';

const HIGHLIGHTER = {
  provide: HighlighterService,
  useValue: { highlight: () => new Promise(() => undefined), peek: () => null },
};

describe('Controles de «Uso» (D-3)', () => {
  it('lee las opciones, el valor inicial y los booleanos de la API de Button', () => {
    const controls = playgroundControls(BUTTON_PAGE.playground, BUTTON_PAGE.api.inputs);
    expect(controls.map((c) => [c.kind, c.name])).toEqual([
      ['options', 'variant'],
      ['options', 'tone'],
      ['options', 'size'],
      ['boolean', 'disabled'],
      ['boolean', 'loading'],
    ]);
    const [variant, tone, size] = controls;
    expect(variant).toMatchObject({
      options: ['solid', 'soft', 'outline', 'ghost', 'link'],
      initial: 'solid',
      label: 'Variante',
    });
    // «tono natural» no es un literal: sin valor inicial.
    expect(tone).toMatchObject({ initial: null });
    expect(tone.kind === 'options' && tone.options.length).toBe(6);
    // Seis tonos largos no caben en un Toggle Group a 390 px: van en un Select. Las cinco
    // variantes (25 caracteres) sí caben.
    expect(tone.kind === 'options' && tone.list?.map((o) => o.value)).toEqual([
      'primary',
      'secondary',
      'success',
      'warning',
      'info',
      'danger',
    ]);
    expect(variant.kind === 'options' && variant.list).toBeNull();
    // `options` de la página: sin `icon`.
    // «'md' (o el del contenedor con mimiSize)»: hereda el tamaño del sitio. La primera opción es
    // «Auto», marcada al empezar: el código no lleva `size`.
    expect(size).toMatchObject({ options: ['auto', 'sm', 'md', 'lg'], initial: 'auto' });
  });

  it('«Auto» en el tamaño: el código sin `size`; sm, md o lg lo escriben', () => {
    const playground = BUTTON_PAGE.playground!;
    const controls = playgroundControls(playground, BUTTON_PAGE.api.inputs);
    const initial = playgroundInitial(controls, playground);
    expect(initial['size']).toBe('auto');
    expect(playgroundCode(playground, controls, initial)).toBe('<button mimiBtn>Guardar</button>');
    expect(playgroundCode(playground, controls, { ...initial, size: 'lg' })).toBe(
      '<button mimiBtn size="lg">Guardar</button>',
    );
    expect(playgroundCode(playground, controls, { ...initial, size: 'md' })).toBe(
      '<button mimiBtn size="md">Guardar</button>',
    );
  });

  it('el código escribe solo lo que no es el valor por defecto de la API', () => {
    const playground = BUTTON_PAGE.playground!;
    const controls = playgroundControls(playground, BUTTON_PAGE.api.inputs);
    const initial = playgroundInitial(controls, playground);
    expect(playgroundCode(playground, controls, initial)).toBe('<button mimiBtn>Guardar</button>');
    expect(
      playgroundCode(playground, controls, {
        ...initial,
        variant: 'soft',
        tone: 'danger',
        disabled: true,
      }),
    ).toBe('<button mimiBtn variant="soft" tone="danger" disabled>Guardar</button>');
  });

  it('`values` abre la demo con otro valor y el código lo escribe (Badge en soft)', () => {
    const playground = BADGE_PAGE.playground!;
    const controls = playgroundControls(playground, BADGE_PAGE.api.inputs);
    const initial = playgroundInitial(controls, playground);
    expect(initial['variant']).toBe('soft');
    expect(playgroundCode(playground, controls, initial)).toContain('variant="soft"');
  });

  it('`size` empieza en «Auto» aunque la API diga solo `md`: hereda el `sm` del sitio', () => {
    const controls = playgroundControls({ inputs: ['size'], code: '<mimi-progress{attrs} />' }, [
      { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: '' },
    ]);
    expect(controls[0]).toMatchObject({
      name: 'size',
      options: ['auto', 'sm', 'md', 'lg'],
      initial: 'auto',
    });
  });

  it('una entrada que no está en la API (el disabled nativo de Input) se describe en la página', () => {
    const controls = playgroundControls(INPUT_PAGE.playground, INPUT_PAGE.api.inputs);
    expect(controls.map((c) => c.name)).toEqual(['size', 'disabled']);
    expect(playgroundControls(SWITCH_PAGE.playground, SWITCH_PAGE.api.inputs).length).toBe(2);
  });

  it('Number Input y Password tienen «Desactivado»; en Password va en el <input> (`{attrs:disabled}`)', () => {
    const number = playgroundControls(NUMBER_INPUT_PAGE.playground, NUMBER_INPUT_PAGE.api.inputs);
    expect(number.map((c) => [c.kind, c.name])).toEqual([
      ['options', 'size'],
      ['boolean', 'disabled'],
    ]);
    const numberStart = playgroundInitial(number, NUMBER_INPUT_PAGE.playground);
    expect(numberStart['disabled']).toBe(false);
    expect(
      playgroundCode(NUMBER_INPUT_PAGE.playground!, number, { ...numberStart, disabled: true }),
    ).toBe('<mimi-number-input [(value)]="qty" [min]="0" [max]="10" disabled />');

    const password = playgroundControls(PASSWORD_PAGE.playground, PASSWORD_PAGE.api.inputs);
    expect(password.map((c) => c.name)).toEqual(['size', 'meter', 'disabled']);
    const start = playgroundInitial(password, PASSWORD_PAGE.playground);
    expect(playgroundCode(PASSWORD_PAGE.playground!, password, start)).toBe(
      '<mimi-password meter><input mimiInput type="password" /></mimi-password>',
    );
    expect(
      playgroundCode(PASSWORD_PAGE.playground!, password, { ...start, size: 'lg', disabled: true }),
    ).toBe(
      '<mimi-password size="lg" meter><input mimiInput type="password" disabled /></mimi-password>',
    );
  });

  it('la frase de «Auto» describe también un tamaño que va en un Select (revisor, DP.P)', async () => {
    TestBed.configureTestingModule({ providers: [HIGHLIGHTER] });
    const sizes = ['xs', 'sm', 'md', 'lg', 'xl', 'xxl', 'huge-one', 'huge-two'];
    const controls = playgroundControls({ inputs: ['size'], code: '<x{attrs} />' }, [
      {
        name: 'size',
        type: sizes.map((s) => `'${s}'`).join(' | '),
        default: "'md'",
        description: '',
      },
    ]);
    expect(controls[0].kind === 'options' && controls[0].list).not.toBeNull();
    const fixture = TestBed.createComponent(Playground);
    fixture.componentRef.setInput('controls', controls);
    fixture.componentRef.setInput('values', playgroundInitial(controls));
    fixture.componentRef.setInput('id', 'p');
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const trigger = el.querySelector('mimi-select[data-control="size"] [aria-describedby]');
    const hint = document.getElementById(trigger?.getAttribute('aria-describedby') ?? '');
    expect(hint?.textContent).toContain('Hereda el tamaño del contenedor');
  });

  describe('en la tarjeta de «Uso»', () => {
    async function render(withPlayground = true, page = BUTTON_PAGE): Promise<HTMLElement> {
      TestBed.configureTestingModule({ providers: [HIGHLIGHTER] });
      const fixture = TestBed.createComponent(ExampleCard);
      fixture.componentRef.setInput('example', page.demo);
      if (withPlayground) {
        fixture.componentRef.setInput('playground', page.playground);
        fixture.componentRef.setInput('api', page.api.inputs);
      }
      await fixture.whenStable();
      return fixture.nativeElement as HTMLElement;
    }

    it('«Opciones del ejemplo» abre el panel; elegir una opción cambia la demo y el código', async () => {
      const el = await render();
      const toggle = el.querySelector<HTMLButtonElement>('[data-slot="playground-toggle"]')!;
      expect(toggle.getAttribute('aria-label')).toBe('Opciones del ejemplo');
      expect(toggle.getAttribute('aria-expanded')).toBe('false');
      const panel = el.querySelector(`#${toggle.getAttribute('aria-controls')}`)!;
      expect(panel.hasAttribute('hidden')).toBe(true);

      toggle.click();
      await TestBed.inject(ApplicationRef).whenStable();
      expect(toggle.getAttribute('aria-expanded')).toBe('true');
      expect(panel.hasAttribute('hidden')).toBe(false);
      const group = panel.querySelector('[data-control="variant"]')!;
      expect(group.getAttribute('role')).toBe('radiogroup');
      expect(document.getElementById(group.getAttribute('aria-labelledby')!)).not.toBeNull();

      const demo = el.querySelector('app-button-demo-example button')!;
      expect(demo.getAttribute('data-variant')).toBe('solid');
      Array.from(group.querySelectorAll<HTMLButtonElement>('button'))
        .find((b) => b.textContent!.trim() === 'soft')!
        .click();
      await TestBed.inject(ApplicationRef).whenStable();
      expect(demo.getAttribute('data-variant')).toBe('soft');
      expect(el.querySelector('[data-slot="folded-code"] pre')!.textContent).toContain(
        '<button mimiBtn variant="soft">Guardar</button>',
      );

      // El tono, en un Select con su etiqueta visible y «Por defecto» mientras no se elige.
      const tone = panel.querySelector('mimi-select[data-control="tone"]')!;
      expect(tone).not.toBeNull();
      expect(tone.textContent).toContain('Por defecto');
      expect(panel.querySelector('mimi-toggle-group[data-control="tone"]')).toBeNull();

      panel.querySelector<HTMLElement>('[data-control="disabled"] [role="switch"]')!.click();
      await TestBed.inject(ApplicationRef).whenStable();
      expect((demo as HTMLButtonElement).disabled).toBe(true);
    });

    it('el tamaño empieza en «Auto», con la frase debajo; lg cambia la demo y el código', async () => {
      const el = await render();
      el.querySelector<HTMLButtonElement>('[data-slot="playground-toggle"]')!.click();
      await TestBed.inject(ApplicationRef).whenStable();
      const group = el.querySelector('[data-control="size"]')!;
      const items = Array.from(group.querySelectorAll<HTMLButtonElement>('button'));
      expect(items.map((b) => b.textContent!.trim())).toEqual(['Auto', 'sm', 'md', 'lg']);
      expect(items[0].getAttribute('aria-checked')).toBe('true');
      const hint = document.getElementById(group.getAttribute('aria-describedby')!)!;
      expect(hint.textContent).toContain('Hereda el tamaño del contenedor');
      expect(hint.textContent).toContain('sm');
      const code = () => el.querySelector('[data-slot="folded-code"] pre')!.textContent!;
      expect(code()).not.toContain('size=');

      const demo = el.querySelector('app-button-demo-example button')!;
      items[3].click();
      await TestBed.inject(ApplicationRef).whenStable();
      expect(items[3].getAttribute('aria-checked')).toBe('true');
      expect(demo.getAttribute('data-size')).toBe('lg');
      expect(code()).toContain('<button mimiBtn size="lg">Guardar</button>');
      // La frase de «Auto» solo con «Auto» (09/12/2026): con lg, ni la frase ni la referencia.
      expect(el.querySelector('[id$="-size-hint"]')).toBeNull();
      expect(group.hasAttribute('aria-describedby')).toBe(false);

      // De vuelta a «Auto»: el código vuelve a no llevar `size`, y vuelve la frase.
      items[0].click();
      await TestBed.inject(ApplicationRef).whenStable();
      expect(code()).not.toContain('size=');
      expect(el.querySelector('[id$="-size-hint"]')?.textContent).toContain('Hereda');
    });

    it('«Desactivado» desactiva la demo de Number Input y la de Password', async () => {
      for (const page of [NUMBER_INPUT_PAGE, PASSWORD_PAGE]) {
        TestBed.resetTestingModule();
        const el = await render(true, page);
        el.querySelector<HTMLButtonElement>('[data-slot="playground-toggle"]')!.click();
        await TestBed.inject(ApplicationRef).whenStable();
        const fields = () =>
          Array.from(el.querySelectorAll<HTMLInputElement>('[data-slot="example-preview"] input'));
        expect(fields().length, page.name).toBeGreaterThan(0);
        expect(
          fields().some((f) => f.disabled),
          page.name,
        ).toBe(false);
        el.querySelector<HTMLElement>('[data-control="disabled"] [role="switch"]')!.click();
        await TestBed.inject(ApplicationRef).whenStable();
        expect(
          fields().every((f) => f.disabled),
          page.name,
        ).toBe(true);
        expect(el.querySelector('[data-slot="folded-code"] pre')!.textContent, page.name).toContain(
          'disabled',
        );
      }
    });

    it('sin controles, no hay botón', async () => {
      const el = await render(false);
      expect(el.querySelector('[data-slot="playground-toggle"]')).toBeNull();
      expect(el.querySelector('[data-slot="folded-code"] pre')!.textContent).toContain('mimiBtn');
    });
  });
});
