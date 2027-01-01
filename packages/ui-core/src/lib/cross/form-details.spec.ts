import { Component, type Type, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { FormField, form } from '@angular/forms/signals';
import { MimiCalendar } from '@/components/ui/calendar';
import { MimiCheckbox } from '@/components/ui/checkbox';
import { MimiColorInput, MimiColorPicker } from '@/components/ui/color-picker';
import { MimiCombobox } from '@/components/ui/combobox';
import { MimiDateRangePicker } from '@/components/ui/date-range';
import { MimiFileUpload } from '@/components/ui/file-upload';
import {
  MIMI_ERROR_MESSAGES_EN,
  MIMI_ERROR_MESSAGES_ES,
  MimiFormFieldImports,
  mimiErrorText,
} from '@/components/ui/form-field';
import { MimiInput } from '@/components/ui/input';
import { MimiInputMask } from '@/components/ui/input-mask';
import { MimiInputOtp } from '@/components/ui/input-otp';
import { MimiRating } from '@/components/ui/rating';
import { MimiSelect } from '@/components/ui/select';
import { MimiSlider } from '@/components/ui/slider';
import { MimiTagsInput } from '@/components/ui/tags-input';
import { MimiToggleGroupImports } from '@/components/ui/toggle-group';
import { MimiTree } from '@/components/ui/tree';

/*
 * Detalles de los formularios que no son del contrato de todos los controles
 * (form-contract.spec.ts): Form Field y lo propio de cada control (0.13.0).
 */

const tick = () => new Promise((r) => setTimeout(r));

async function mount<T>(host: Type<T>) {
  const fixture = TestBed.createComponent(host);
  document.body.append(fixture.nativeElement);
  const settle = async () => {
    for (let i = 0; i < 3; i++) {
      await tick();
      await fixture.whenStable();
    }
  };
  await settle();
  const root = fixture.nativeElement as HTMLElement;
  return {
    h: fixture.componentInstance,
    root,
    settle,
    $: <E extends HTMLElement = HTMLElement>(selector: string) => root.querySelector<E>(selector)!,
  };
}

const describedBy = (el: Element) => (el.getAttribute('aria-describedby') ?? '').split(/\s+/);
/** El nombre que da `aria-labelledby`. */
const nameOf = (el: Element) =>
  (el.getAttribute('aria-labelledby') ?? '')
    .split(/\s+/)
    .map((id) => document.getElementById(id)?.textContent?.replace(/\s+/g, ' ').trim() ?? '')
    .join(' ')
    .trim();
const write = (el: HTMLInputElement, value: string) => {
  el.focus();
  el.value = value;
  el.dispatchEvent(new Event('input', { bubbles: true }));
};

const OPTIONS = [
  { label: 'Uno', value: '1' },
  { label: 'Dos', value: '2' },
];

describe('Form Field', () => {
  it('no pierde la ayuda ni el error cuando el control reescribe su aria-describedby', async () => {
    @Component({
      imports: [MimiFormFieldImports, MimiTagsInput],
      template: `<mimi-form-field label="Temas" hint="Hasta tres.">
        <mimi-tags-input [limit]="limit()" />
      </mimi-form-field>`,
    })
    class Host {
      readonly limit = signal<number | undefined>(undefined);
    }
    const { h, $, settle } = await mount(Host);
    h.limit.set(3);
    await settle();
    expect(describedBy($('input'))).toContain($('[data-slot="hint"]').id);
    expect(describedBy($('input'))).toContain($('mimi-form-error').id);
  });

  it('quita aria-required al dejar de ser obligatorio, y un slider no lo lleva', async () => {
    @Component({
      imports: [MimiFormFieldImports, MimiInput, MimiSlider],
      template: `<mimi-form-field label="Nombre" [required]="need()"
          ><input mimiInput
        /></mimi-form-field>
        <mimi-form-field label="Volumen" [required]="need()"><mimi-slider /></mimi-form-field>`,
    })
    class Host {
      readonly need = signal(true);
    }
    const { h, $, settle } = await mount(Host);
    expect($('input').getAttribute('aria-required')).toBe('true');
    expect($('[role="slider"]').hasAttribute('aria-required')).toBe(false);
    expect(
      describedBy($('[role="slider"]')).map((id) => document.getElementById(id)?.textContent),
      'lo dice la descripción',
    ).toContain('This field is required.');
    h.need.set(false);
    await settle();
    expect($('input').hasAttribute('aria-required')).toBe(false);
  });

  it('si la ayuda desaparece, su id sale del aria-describedby', async () => {
    @Component({
      imports: [MimiFormFieldImports, MimiInput],
      template: `<mimi-form-field label="Campo" [hint]="hint()">
        <input mimiInput aria-label="f" />
      </mimi-form-field>`,
    })
    class Host {
      readonly hint = signal('Ayuda');
    }
    const { h, $, settle } = await mount(Host);
    expect($('input').getAttribute('aria-describedby')).toContain('-hint');
    h.hint.set('');
    await settle();
    expect($('input').getAttribute('aria-describedby') ?? '').not.toContain('-hint');
  });

  it('la etiqueta propia sigue al control cuando @if lo cambia por otro', async () => {
    @Component({
      imports: [MimiFormFieldImports, MimiInput],
      template: `<mimi-form-field>
        <label>Contacto</label>
        @if (phone()) {
          <input mimiInput id="telefono" />
        } @else {
          <input mimiInput id="correo" />
        }
      </mimi-form-field>`,
    })
    class Host {
      readonly phone = signal(false);
    }
    const { h, $, settle } = await mount(Host);
    expect($<HTMLLabelElement>('label').htmlFor).toBe('correo');
    h.phone.set(true);
    await settle();
    expect($<HTMLLabelElement>('label').htmlFor).toBe('telefono');
  });

  it('nombra a un Slider y a un Toggle Group, que un <label for> no alcanza', async () => {
    @Component({
      imports: [MimiFormFieldImports, MimiSlider, MimiToggleGroupImports],
      template: `<mimi-form-field label="Volumen"><mimi-slider /></mimi-form-field>
        <mimi-form-field label="Precio" hint="En pesos."><mimi-slider range /></mimi-form-field>
        <mimi-form-field label="Talla">
          <mimi-toggle-group><button mimiToggleGroupItem="s">S</button></mimi-toggle-group>
        </mimi-form-field>`,
    })
    class Host {}
    const { $, root } = await mount(Host);
    expect(nameOf($('[role="slider"]'))).toBe('Volumen');
    expect(nameOf($('[role="group"]')), 'el rango, en su grupo').toBe('Precio');
    expect(nameOf($('[role="radiogroup"]'))).toBe('Talla');
    const hint = $('[data-slot="hint"]').id;
    for (const thumb of Array.from(root.querySelectorAll('[role="group"] [role="slider"]'))) {
      expect(describedBy(thumb), 'los dos pulgares').toContain(hint);
      expect(thumb.getAttribute('aria-label'), 'cada pulgar conserva el suyo').toBeTruthy();
    }
  });

  it('con un Toggle Group o un Tree delante, el campo conserva su etiqueta, su ayuda y su error', async () => {
    @Component({
      imports: [
        MimiFormFieldImports,
        MimiInput,
        MimiToggleGroupImports,
        MimiTree,
        ReactiveFormsModule,
      ],
      template: `<mimi-form-field label="Precio" hint="En pesos.">
          <mimi-toggle-group aria-label="Moneda"
            ><button mimiToggleGroupItem="s">S</button></mimi-toggle-group
          >
          <input id="precio" mimiInput [formControl]="price" />
        </mimi-form-field>
        <mimi-form-field label="Carpeta" hint="Una sola.">
          <mimi-tree aria-label="Carpetas" [nodes]="nodes" />
          <input id="carpeta" mimiInput [formControl]="price" />
        </mimi-form-field>`,
    })
    class Host {
      readonly nodes = [{ id: 'a', label: 'A' }];
      readonly price = new FormControl('', Validators.required);
    }
    const { h, $, root, settle } = await mount(Host);
    h.price.markAsTouched();
    await settle();
    const fields = Array.from(root.querySelectorAll('mimi-form-field'));
    for (const [i, id] of ['precio', 'carpeta'].entries()) {
      const error = fields[i].querySelector('mimi-form-error')!;
      expect(fields[i].querySelector('label')!.htmlFor, id).toBe(id);
      expect(describedBy($(`#${id}`)), id).toContain(
        fields[i].querySelector('[data-slot="hint"]')!.id,
      );
      expect(error.textContent!.trim(), id).toBe('This field is required.');
    }
  });

  it('Color Picker: la etiqueta nombra al panel entero, y cada slider conserva el suyo', async () => {
    @Component({
      imports: [MimiFormFieldImports, MimiColorPicker],
      template: `<mimi-form-field label="Color de marca"
        ><mimi-color-picker value="#4f46e5"
      /></mimi-form-field>`,
    })
    class Host {}
    const { $ } = await mount(Host);
    expect($('mimi-color-picker').getAttribute('role')).toBe('group');
    expect(nameOf($('mimi-color-picker'))).toBe('Color de marca');
    expect($('[role="slider"]').getAttribute('aria-label')).toBeTruthy();
  });

  it('File Upload: `aria-labelledby` y `aria-label` juntos se suman, como siempre', async () => {
    @Component({
      imports: [MimiFileUpload],
      template: `<span id="fu-propio">Recibo</span>
        <mimi-file-upload aria-labelledby="fu-propio" aria-label="de luz" heading="Suelta" />`,
    })
    class Host {}
    const { $ } = await mount(Host);
    expect(nameOf($('button'))).toBe('Recibo de luz Suelta');
  });

  it('File Upload: el nombre lleva la etiqueta delante del título', async () => {
    @Component({
      imports: [MimiFormFieldImports, MimiFileUpload],
      template: `<mimi-form-field label="Comprobante fiscal"
        ><mimi-file-upload heading="Suelta el archivo"
      /></mimi-form-field>`,
    })
    class Host {}
    const { $ } = await mount(Host);
    expect(nameOf($('button'))).toBe('Comprobante fiscal Suelta el archivo');
  });

  it('Rating: al pasar a solo lectura, el nombre es la puntuación', async () => {
    @Component({
      imports: [MimiFormFieldImports, MimiRating],
      template: `<mimi-form-field label="Servicio"
        ><mimi-rating [value]="4" [readonly]="ro()"
      /></mimi-form-field>`,
    })
    class Host {
      readonly ro = signal(false);
    }
    const { h, $, settle } = await mount(Host);
    expect(nameOf($('mimi-rating'))).toBe('Servicio');
    h.ro.set(true);
    await settle();
    expect($('mimi-rating').hasAttribute('aria-labelledby')).toBe(false);
    expect($('mimi-rating').getAttribute('aria-label')).toContain('4');
  });

  it('el mensaje sigue a los límites del validador', async () => {
    @Component({
      imports: [MimiFormFieldImports, MimiInput, ReactiveFormsModule],
      template: `<mimi-form-field label="Edad"
        ><input mimiInput type="number" [formControl]="control"
      /></mimi-form-field>`,
    })
    class Host {
      readonly control = new FormControl(5, Validators.min(10));
    }
    const { h, $, settle } = await mount(Host);
    h.control.markAsTouched();
    await settle();
    expect($('mimi-form-error').textContent).toContain('10');
    h.control.setValidators(Validators.min(20));
    h.control.updateValueAndValidity();
    await settle();
    expect($('mimi-form-error').textContent).toContain('20');
  });
});

describe('Lo nuevo de la 0.13.0', () => {
  it('Slider: `bounds` pone los límites de un rango con [formField] (N 12)', async () => {
    @Component({
      imports: [MimiSlider, FormField],
      template: `<mimi-slider range aria-label="x" [bounds]="[18, 99]" [formField]="f.ages" />`,
    })
    class Host {
      readonly model = signal({ ages: [20, 40] as [number, number] });
      readonly f = form(this.model);
    }
    const { h, root, settle } = await mount(Host);
    const [first, second] = Array.from(root.querySelectorAll<HTMLElement>('[role="slider"]'));
    expect(first.getAttribute('aria-valuemin')).toBe('18');
    expect(second.getAttribute('aria-valuemax')).toBe('99');
    second.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }));
    await settle();
    expect(h.model().ages).toEqual([20, 99]);
  });

  it('Form Field: `showError` muestra un error que es del grupo (N 65)', async () => {
    @Component({
      imports: [MimiFormFieldImports, MimiInput],
      template: `<mimi-form-field label="Repite la contraseña" [showError]="different()">
        <input mimiInput [showError]="different()" />
        <mimi-form-error>No coinciden.</mimi-form-error>
      </mimi-form-field>`,
    })
    class Host {
      readonly different = signal<boolean | undefined>(undefined);
    }
    const { h, $, settle } = await mount(Host);
    expect($('mimi-form-error').textContent?.trim()).toBe('');
    h.different.set(true);
    await settle();
    expect($('mimi-form-error').textContent?.trim()).toBe('No coinciden.');
    expect($('mimi-form-field').hasAttribute('data-invalid')).toBe(true);
  });

  it('`fieldState.pending` dice si falta un validador asíncrono (N 104)', async () => {
    let answer: (errors: null) => void = () => undefined;
    @Component({
      imports: [MimiInput, ReactiveFormsModule],
      template: `<input mimiInput #campo="mimiInput" [formControl]="control" />
        @if (campo.fieldState.pending()) {
          <p>Comprobando…</p>
        }`,
    })
    class Host {
      readonly control = new FormControl('ana', {
        asyncValidators: () => new Promise((resolve) => (answer = resolve)),
      });
    }
    const { root, settle } = await mount(Host);
    expect(root.querySelector('p')).not.toBeNull();
    answer(null);
    await settle();
    expect(root.querySelector('p')).toBeNull();
  });

  it('hay un mensaje para las fechas límite, lo que no se entiende y la máscara (N 104)', () => {
    for (const messages of [MIMI_ERROR_MESSAGES_EN, MIMI_ERROR_MESSAGES_ES]) {
      for (const kind of ['mindate', 'maxdate', 'parse', 'mask']) {
        const text = mimiErrorText({ kind, params: {} }, messages);
        expect(text, kind).not.toBe(messages['default']);
      }
    }
  });
});

describe('Máscara y código: a medio escribir no es un error', () => {
  @Component({
    imports: [MimiInputMask, MimiInputOtp, ReactiveFormsModule],
    template: `<mimi-input-mask aria-label="Fecha" mask="00/00/0000" [formControl]="mask" />
      <mimi-input-otp aria-label="Código" [formControl]="otp" />`,
  })
  class Host {
    readonly mask = new FormControl('', [Validators.required, Validators.minLength(8)]);
    readonly otp = new FormControl('', [Validators.required, Validators.minLength(6)]);
  }

  for (const [tag, partial, full] of [
    ['mimi-input-mask', '01', '01/02/2026'],
    ['mimi-input-otp', '12', '123456'],
  ]) {
    it(`${tag}: el error sale al salir, y se va al completarlo (N 10, N 64)`, async () => {
      const { $, settle } = await mount(Host);
      const input = $<HTMLInputElement>(`${tag} input`);
      write(input, partial);
      await settle();
      expect(input.hasAttribute('aria-invalid'), 'escribiendo').toBe(false);
      input.blur();
      await settle();
      expect(input.getAttribute('aria-invalid'), 'al salir').toBe('true');
      write(input, full);
      await settle();
      expect(input.hasAttribute('aria-invalid'), 'completo').toBe(false);
    });
  }
});

describe('Al reiniciar el formulario', () => {
  it('Combobox descarta lo escrito sin elegir', async () => {
    @Component({
      imports: [MimiCombobox, ReactiveFormsModule],
      template: `<mimi-combobox aria-label="x" [options]="options" [formControl]="control" />`,
    })
    class Host {
      readonly options = OPTIONS;
      readonly control = new FormControl<string | null>(null);
    }
    const { h, $, settle } = await mount(Host);
    write($<HTMLInputElement>('input'), 'algo');
    await settle();
    h.control.reset();
    await settle();
    expect($<HTMLInputElement>('input').value).toBe('');
  });

  it('Checkbox sigue mixta si el dato sigue siendo mixto', async () => {
    @Component({
      imports: [MimiCheckbox, ReactiveFormsModule],
      template: `<mimi-checkbox [indeterminate]="part()" [formControl]="control"
        >Todo</mimi-checkbox
      >`,
    })
    class Host {
      readonly part = signal(true);
      readonly control = new FormControl(false);
    }
    const { h, $, settle } = await mount(Host);
    h.control.reset(false);
    await settle();
    expect($('[role="checkbox"]').getAttribute('aria-checked')).toBe('mixed');
  });

  it('Date Range descarta el inicio elegido sin fin', async () => {
    @Component({
      imports: [MimiDateRangePicker, ReactiveFormsModule],
      template: `<mimi-date-range-picker aria-label="x" locale="es" [formControl]="control" />`,
    })
    class Host {
      readonly control = new FormControl(null);
    }
    const { h, $, settle } = await mount(Host);
    $('button').click();
    await settle();
    const help = () => document.querySelector('[data-slot="help"]')!.textContent;
    const before = help();
    document.querySelector<HTMLElement>('.cdk-overlay-container [data-date]')!.click();
    await settle();
    expect(help()).not.toBe(before);
    h.control.reset();
    await settle();
    expect(help()).toBe(before);
  });
});

describe('Lo que no se puede cambiar', () => {
  it('Tree deshabilitado no recibe el foco, tampoco con un clic en la fila o en la flecha', async () => {
    @Component({
      imports: [MimiTree],
      template: `<mimi-tree aria-label="x" [nodes]="nodes" disabled />`,
    })
    class Host {
      readonly nodes = [{ id: 'a', label: 'A', children: [{ id: 'b', label: 'B' }] }];
    }
    const { $, settle } = await mount(Host);
    // Sin `tabindex`, el navegador tampoco lo enfoca por su cuenta al hacer clic.
    expect($('[role="treeitem"]').hasAttribute('tabindex')).toBe(false);
    for (const target of ['[role="treeitem"]', '[data-slot="chevron"]']) {
      $(target).click();
      await settle();
      expect(document.activeElement, target).toBe(document.body);
    }
  });

  it('Color Input: si se deshabilita con el panel abierto, el panel se cierra', async () => {
    @Component({
      imports: [MimiColorInput, ReactiveFormsModule],
      template: `<mimi-color-input aria-label="x" [formControl]="control" />`,
    })
    class Host {
      readonly control = new FormControl('#ff0000');
    }
    const { h, $, settle } = await mount(Host);
    $('button').click();
    await settle();
    expect($('mimi-color-input').dataset['state']).toBe('open');
    h.control.disable();
    await settle();
    expect($('mimi-color-input').dataset['state']).toBe('closed');
  });
});

describe('Tocado', () => {
  it('Select con buscador: un clic fuera lo marca', async () => {
    @Component({
      imports: [MimiSelect, ReactiveFormsModule],
      template: `<mimi-select aria-label="x" search [options]="options" [formControl]="control" />`,
    })
    class Host {
      readonly options = OPTIONS;
      readonly control = new FormControl<string | null>(null);
    }
    const { h, $, settle } = await mount(Host);
    $('button').focus();
    $('button').click();
    await settle();
    const search = document.querySelector<HTMLInputElement>('.cdk-overlay-container input')!;
    search.focus();
    expect(h.control.touched, 'el foco en el buscador no cuenta').toBe(false);
    search.blur();
    await settle();
    expect(h.control.touched).toBe(true);
  });

  it('Slider de rango: pasar de un pulgar al otro no es salir', async () => {
    @Component({
      imports: [MimiSlider, ReactiveFormsModule],
      template: `<mimi-slider range aria-label="x" [formControl]="control" />`,
    })
    class Host {
      readonly control = new FormControl<[number, number]>([10, 20]);
    }
    const { h, root } = await mount(Host);
    const [first, second] = Array.from(root.querySelectorAll<HTMLElement>('[role="slider"]'));
    first.focus();
    second.focus();
    expect(h.control.touched).toBe(false);
    second.blur();
    expect(h.control.touched).toBe(true);
  });
});

describe('Un valor de otro tipo no rompe la vista (F 5.6)', () => {
  @Component({
    imports: [
      MimiCalendar,
      MimiInputOtp,
      MimiInputMask,
      MimiColorPicker,
      MimiToggleGroupImports,
      FormsModule,
    ],
    template: `<mimi-calendar locale="es" [value]="text" />
      <mimi-input-otp aria-label="a" [value]="number" />
      <mimi-input-mask aria-label="b" mask="000-000" [value]="number" />
      <mimi-color-picker [value]="nothing" />
      <mimi-toggle-group multiple aria-label="c" [value]="nothing">
        <button mimiToggleGroupItem="s">S</button>
      </mimi-toggle-group>`,
  })
  class Host {
    readonly text = 'no es una fecha';
    readonly number = 123456 as unknown as string;
    readonly nothing = undefined as unknown as string;
  }

  it('Calendar, Input OTP, Input Mask y Color Picker; Toggle Group no avisa de más', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const { $, root } = await mount(Host);
    expect(root.querySelectorAll('mimi-calendar [data-date]').length).toBeGreaterThan(27);
    expect(root.querySelector('mimi-calendar [aria-selected="true"]')).toBeNull();
    expect($<HTMLInputElement>('mimi-input-otp input').value).toBe('123456');
    expect($<HTMLInputElement>('mimi-input-mask input').value).toBe('123-456');
    expect($<HTMLInputElement>('mimi-color-picker input').value).toBe('');
    expect(warn.mock.calls.flat().join(' ')).not.toContain('Toggle Group');
    warn.mockRestore();
  });
});
