import { Component, signal, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MimiColorPicker } from '@/components/ui/color-picker';
import { MimiContextMenuImports } from '@/components/ui/context-menu';
import { MimiDialogImports } from '@/components/ui/dialog';
import { MimiDropdownMenuImports } from '@/components/ui/dropdown-menu';
import { MimiFileUploadImports } from '@/components/ui/file-upload';
import { type MimiImage, MimiImagePreview } from '@/components/ui/image-preview';
import { MimiLoadingService } from '@/components/ui/loading';
import { MimiNumberInput } from '@/components/ui/number-input';
import { MimiPopoverImports } from '@/components/ui/popover';
import { MimiSheetImports } from '@/components/ui/sheet';
import { MimiSlider } from '@/components/ui/slider';
import { MimiTooltip } from '@/components/ui/tooltip';
import { MimiSheetScrollLock } from '@/components/ui/utils/sheet';

/**
 * Abrir, cerrar y limpiar (0.13.0, tanda 2): lo que pasa al reabrir durante la salida, al navegar y
 * al destruir un componente abierto. Nada queda en pantalla, ni escuchando, ni avisa en la consola.
 */
const settle = async (fixture: { whenStable(): Promise<unknown> }) => {
  for (let i = 0; i < 3; i++) {
    await new Promise((r) => setTimeout(r));
    await fixture.whenStable();
  }
};

/** El botón «atrás» del navegador: el CDK cierra sus diálogos (`closeOnNavigation`). */
const goBack = () => window.dispatchEvent(new PopStateEvent('popstate'));

/** Una animación de salida que termina cuando se le dice (jsdom no anima). */
function holdAnimations(): () => void {
  let finish = () => undefined as void;
  const finished = new Promise<void>((resolve) => (finish = resolve));
  HTMLElement.prototype.getAnimations = () => [{ finished } as unknown as Animation];
  return () => {
    delete (HTMLElement.prototype as Partial<HTMLElement>).getAnimations;
    finish();
  };
}

@Component({
  imports: [
    MimiContextMenuImports,
    MimiDialogImports,
    MimiDropdownMenuImports,
    MimiPopoverImports,
    MimiSheetImports,
  ],
  template: `
    @if (shown()) {
      @switch (kind()) {
        @case ('dialog') {
          <mimi-dialog [(open)]="open" aria-label="Procesando">
            <ng-template mimiDialogContent>Un momento</ng-template>
          </mimi-dialog>
        }
        @case ('sheet') {
          <mimi-sheet [(open)]="open" aria-label="Hoja">
            <ng-template mimiSheetContent>Contenido</ng-template>
          </mimi-sheet>
        }
        @case ('popover') {
          <mimi-popover [(open)]="open" presentation="sheet" aria-label="Panel">
            <button mimiPopoverTrigger>Abrir</button>
            <ng-template mimiPopoverContent>Contenido</ng-template>
          </mimi-popover>
        }
        @case ('dropdown-menu') {
          <mimi-dropdown-menu [(open)]="open" presentation="sheet">
            <button mimiDropdownMenuTrigger>Abrir</button>
            <ng-template mimiDropdownMenuContent><mimi-menu-item>Uno</mimi-menu-item></ng-template>
          </mimi-dropdown-menu>
        }
        @case ('context-menu') {
          <mimi-context-menu [(open)]="open" presentation="sheet" aria-label="Menú">
            <div mimiContextMenuTrigger tabindex="0">Zona</div>
            <ng-template mimiContextMenuContent><mimi-menu-item>Uno</mimi-menu-item></ng-template>
          </mimi-context-menu>
        }
      }
    }
  `,
})
class Host {
  readonly kind = signal('dialog');
  readonly shown = signal(true);
  readonly open = signal(false);
}

async function setup(kind: string) {
  const fixture = TestBed.createComponent(Host);
  fixture.componentInstance.kind.set(kind);
  await settle(fixture);
  return { fixture, host: fixture.componentInstance };
}

const dialogs = () => document.querySelectorAll('.cdk-dialog-container').length;

describe('Abrir, cerrar y limpiar', { timeout: 20_000 }, () => {
  let errors: string[];
  beforeEach(() => {
    errors = [];
    const keep = (...args: unknown[]) => void errors.push(args.map(String).join(' '));
    vi.spyOn(console, 'error').mockImplementation(keep);
    vi.spyOn(console, 'warn').mockImplementation(keep);
  });
  afterEach(() => {
    vi.restoreAllMocks();
    document.body.innerHTML = '';
  });

  it('Dialog: reabrir durante la animación de salida no pierde la orden', async () => {
    const { fixture, host } = await setup('dialog');
    host.open.set(true);
    await settle(fixture);
    expect(dialogs()).toBe(1);
    const finish = holdAnimations();
    host.open.set(false);
    await settle(fixture);
    host.open.set(true);
    await settle(fixture);
    finish();
    await settle(fixture);
    expect(host.open()).toBe(true);
    expect(dialogs()).toBe(1);
    // Y después se cierra con normalidad.
    host.open.set(false);
    await settle(fixture);
    expect(host.open()).toBe(false);
    expect(dialogs()).toBe(0);
  });

  for (const kind of ['dialog', 'sheet', 'popover', 'dropdown-menu', 'context-menu']) {
    it(`${kind}: destruirlo abierto lo cierra, sin avisos en la consola`, async () => {
      const { fixture, host } = await setup(kind);
      host.open.set(true);
      await settle(fixture);
      expect(dialogs()).toBe(1);
      host.shown.set(false);
      await settle(fixture);
      expect(dialogs()).toBe(0);
      expect(errors).toEqual([]);
    });

    it(`${kind}: si lo cierra la navegación, \`open\` queda en false y se vuelve a abrir`, async () => {
      const { fixture, host } = await setup(kind);
      host.open.set(true);
      await settle(fixture);
      goBack();
      await settle(fixture);
      expect(dialogs()).toBe(0);
      expect(host.open()).toBe(false);
      host.open.set(true);
      await settle(fixture);
      expect(dialogs()).toBe(1);
    });
  }

  it('Image Preview: al destruir la galería se va el visor', async () => {
    @Component({
      imports: [MimiImagePreview],
      template: `@if (shown()) {
        <mimi-image-preview [images]="images" />
      }`,
    })
    class Gallery {
      readonly shown = signal(true);
      readonly images: MimiImage[] = [{ src: '/a.jpg', alt: 'Uno' }];
      readonly preview = viewChild.required(MimiImagePreview);
    }
    const fixture = TestBed.createComponent(Gallery);
    await settle(fixture);
    fixture.componentInstance.preview().open();
    await settle(fixture);
    expect(dialogs()).toBe(1);
    fixture.componentInstance.shown.set(false);
    await settle(fixture);
    expect(dialogs()).toBe(0);
    expect(errors).toEqual([]);
  });

  it('Image Preview: «Descargar» una imagen de otro origen se abre aparte, sin sacar de la app', async () => {
    const png = 'data:image/png;base64,iVBORw0KGgo=';
    const images: MimiImage[] = [
      { src: '/propia.jpg', alt: 'Propia' },
      { src: 'https://cdn.example.com/foto.jpg', alt: 'De otro origen' },
      { src: '//cdn.example.com/foto.jpg', alt: 'Sin protocolo' },
      { src: png, alt: 'En línea' },
      { src: 'data:image/svg+xml,<svg/>', alt: 'Dibujo' },
    ];
    const fixture = TestBed.createComponent(MimiImagePreview);
    fixture.componentRef.setInput('images', images);
    await settle(fixture);
    fixture.componentInstance.open();
    await settle(fixture);
    const link = () => document.querySelector<HTMLAnchorElement>('[data-slot=download]');
    const at = async (index: number) => {
      fixture.componentInstance.index.set(index);
      await settle(fixture);
      return link();
    };
    // `data:` y `blob:` las descarga el navegador, sea cual sea su tipo: no navega.
    for (const index of [0, 3, 4]) {
      const own = await at(index);
      expect(own?.hasAttribute('download')).toBe(true);
      expect(own?.getAttribute('target')).toBeNull();
    }
    for (const index of [1, 2]) {
      const other = await at(index);
      expect(other?.target).toBe('_blank');
      expect(other?.rel).toBe('noopener noreferrer');
    }
  });

  it('Tooltip: cerrado, no guarda el panel ni le escribe', async () => {
    @Component({
      imports: [MimiTooltip],
      template: `<button [mimiTooltip]="text()" [mimiTooltipDelay]="0">B</button>`,
    })
    class Tip {
      readonly text = signal('Uno');
      readonly tooltip = viewChild.required(MimiTooltip);
    }
    const fixture = TestBed.createComponent(Tip);
    document.body.appendChild(fixture.nativeElement);
    await settle(fixture);
    const { tooltip, text } = fixture.componentInstance;
    tooltip().open();
    await settle(fixture);
    expect(document.querySelector('[role=tooltip]')).not.toBeNull();
    tooltip().hide();
    await settle(fixture);
    expect(document.querySelector('[role=tooltip]')).toBeNull();
    expect((tooltip() as unknown as { panelRef: unknown }).panelRef).toBeNull();
    // Y se vuelve a abrir con el texto nuevo.
    text.set('Dos');
    await settle(fixture);
    tooltip().open();
    await settle(fixture);
    expect(document.querySelector('[role=tooltip]')?.textContent).toContain('Dos');
  });

  it('File Upload: al llegar la miniatura del servidor se libera la local', async () => {
    @Component({
      imports: [MimiFileUploadImports],
      template: `<mimi-file-item [file]="file" [thumbnailUrl]="url()" />`,
    })
    class Item {
      readonly file = new File(['x'], 'foto.png', { type: 'image/png' });
      readonly url = signal('');
    }
    const create = vi.fn(() => 'blob:local');
    const revoke = vi.fn();
    vi.stubGlobal('URL', Object.assign(URL, { createObjectURL: create, revokeObjectURL: revoke }));
    const fixture = TestBed.createComponent(Item);
    await settle(fixture);
    const image = () => (fixture.nativeElement as HTMLElement).querySelector('img');
    expect(image()?.getAttribute('src')).toBe('blob:local');
    expect(revoke).not.toHaveBeenCalled();
    fixture.componentInstance.url.set('/servidor.png');
    await settle(fixture);
    expect(image()?.getAttribute('src')).toBe('/servidor.png');
    expect(revoke).toHaveBeenCalledExactlyOnceWith('blob:local');
    vi.unstubAllGlobals();
  });

  it('Number Input: cada clic en + quita las escuchas que puso', async () => {
    const fixture = TestBed.createComponent(MimiNumberInput);
    await settle(fixture);
    const plus = [...(fixture.nativeElement as HTMLElement).querySelectorAll('button')].at(-1)!;
    let listening = 0;
    const add = plus.addEventListener.bind(plus);
    plus.addEventListener = ((type: string, fn: () => void, options?: AddEventListenerOptions) => {
      listening++;
      options?.signal?.addEventListener('abort', () => listening--);
      add(type, fn, options);
    }) as typeof plus.addEventListener;
    for (let i = 0; i < 3; i++) {
      plus.dispatchEvent(new MouseEvent('pointerdown', { button: 0, bubbles: true }));
      expect(listening).toBeGreaterThan(0);
      plus.dispatchEvent(new MouseEvent('pointerup', { button: 0, bubbles: true }));
      expect(listening).toBe(0);
    }
  });

  it('la hoja bloquea el scroll de su documento, no el de otro', () => {
    const other = document.implementation.createHTMLDocument('otro');
    const here = new MimiSheetScrollLock(document);
    const there = new MimiSheetScrollLock(other);
    here.enable();
    there.enable();
    expect(other.documentElement.style.overflow).toBe('hidden');
    here.disable();
    expect(document.documentElement.style.overflow).toBe('');
    there.disable();
    expect(other.documentElement.style.overflow).toBe('');
  });

  it('Color Picker: si el navegador cancela el puntero, el arrastre termina', async () => {
    const fixture = TestBed.createComponent(MimiColorPicker);
    await settle(fixture);
    const root = fixture.nativeElement as HTMLElement;
    const drags = fixture.componentInstance as unknown as { dragging: HTMLElement | null };
    for (const area of root.querySelectorAll<HTMLElement>('[class*="touch-none"]')) {
      area.dispatchEvent(new MouseEvent('pointerdown', { button: 0, bubbles: true }));
      expect(drags.dragging).not.toBeNull();
      area.dispatchEvent(new MouseEvent('pointercancel', { bubbles: true }));
      expect(drags.dragging).toBeNull();
    }
  });

  it('Loading: al destruir la app se va la capa y la página deja de estar inerte', async () => {
    const page = document.body.appendChild(document.createElement('main'));
    const service = TestBed.inject(MimiLoadingService);
    service.show('Cargando', { delay: 0 });
    expect(page.hasAttribute('inert')).toBe(true);
    TestBed.resetTestingModule();
    expect(page.hasAttribute('inert')).toBe(false);
  });

  it('Slider: los pulgares siguen el texto de su etiqueta', async () => {
    @Component({
      imports: [MimiSlider],
      template: `<span id="precio">{{ label() }}</span>
        <mimi-slider range aria-labelledby="precio" />`,
    })
    class Price {
      readonly label = signal('Precio');
    }
    const fixture = TestBed.createComponent(Price);
    document.body.appendChild(fixture.nativeElement);
    await settle(fixture);
    const name = () => document.querySelector('[role=slider]')?.getAttribute('aria-label');
    expect(name()).toContain('Precio');
    fixture.componentInstance.label.set('Importe');
    await settle(fixture);
    expect(name()).toContain('Importe');
  });
});
