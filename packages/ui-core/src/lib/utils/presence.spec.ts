import { CdkConnectedOverlay } from '@angular/cdk/overlay';
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { MimiCombobox } from '@/components/ui/combobox';
import { MimiContextMenuImports } from '@/components/ui/context-menu';
import { MimiDropdownMenuImports } from '@/components/ui/dropdown-menu';
import { MimiPopoverImports } from '@/components/ui/popover';
import { MimiSelect } from '@/components/ui/select';

/**
 * Abrir, cerrar y desmontar un panel es lo mismo en Popover, los dos menús, Select y Combobox
 * (0.13.0, tanda 4): estas pruebas se escribieron sobre las cinco copias, antes de unirlas en
 * `utils/presence`.
 */
const KINDS = ['popover', 'dropdown-menu', 'context-menu', 'select', 'combobox'] as const;
type Kind = (typeof KINDS)[number];

const OPTIONS = [
  { label: 'Uno', value: 1 },
  { label: 'Dos', value: 2 },
];

@Component({
  imports: [
    MimiCombobox,
    MimiContextMenuImports,
    MimiDropdownMenuImports,
    MimiPopoverImports,
    MimiSelect,
  ],
  template: `
    @switch (kind()) {
      @case ('popover') {
        <mimi-popover aria-label="Panel" mobilePresentation="sheet">
          <button mimiPopoverTrigger data-trigger>Abrir</button>
          <ng-template mimiPopoverContent><button>Dentro</button></ng-template>
        </mimi-popover>
      }
      @case ('dropdown-menu') {
        <mimi-dropdown-menu>
          <button mimiDropdownMenuTrigger data-trigger>Abrir</button>
          <ng-template mimiDropdownMenuContent><mimi-menu-item>Uno</mimi-menu-item></ng-template>
        </mimi-dropdown-menu>
      }
      @case ('context-menu') {
        <mimi-context-menu aria-label="Menú">
          <div mimiContextMenuTrigger data-trigger tabindex="0">Zona</div>
          <ng-template mimiContextMenuContent><mimi-menu-item>Uno</mimi-menu-item></ng-template>
        </mimi-context-menu>
      }
      @case ('select') {
        <mimi-select aria-label="Número" [options]="options" />
      }
      @case ('combobox') {
        <mimi-combobox aria-label="Número" [options]="options" />
      }
    }
  `,
})
class Host {
  readonly kind = signal<Kind>('popover');
  readonly options = OPTIONS;
}

/** El panel flotante (el menú de dentro de la hoja lleva la misma marca). */
const panel = () =>
  Array.from(document.querySelectorAll<HTMLElement>('[data-mimi-overlay-panel]')).find(
    (element) => !element.closest('[data-mimi-sheet]'),
  ) ?? null;
const sheet = () => document.querySelector<HTMLElement>('[data-mimi-sheet]');

async function setup(kind: Kind) {
  const fixture = TestBed.createComponent(Host);
  fixture.componentInstance.kind.set(kind);
  const settle = async () => {
    for (let i = 0; i < 3; i++) {
      await new Promise((resolve) => setTimeout(resolve));
      await fixture.whenStable();
    }
  };
  await settle();
  const trigger = (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>(
    '[data-trigger], [role="combobox"]',
  )!;
  return {
    settle,
    trigger,
    open: async () => {
      trigger.focus();
      if (kind === 'context-menu') {
        trigger.dispatchEvent(
          new MouseEvent('contextmenu', { bubbles: true, cancelable: true, button: 2 }),
        );
      } else trigger.click();
      await settle();
    },
    clickOutside: async () => {
      document.body.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }));
      document.body.click();
      await settle();
    },
    /** Lo que hace el CDK cuando desmonta el panel por su cuenta. */
    detach: async () => {
      const [template] = fixture.debugElement.queryAllNodes(By.directive(CdkConnectedOverlay));
      template.injector.get(CdkConnectedOverlay).overlayRef.detach();
      await settle();
    },
  };
}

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

function narrow(): void {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query.includes('max-width'),
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  }));
}

describe('Abrir, cerrar y desmontar un panel', { timeout: 20_000 }, () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    document.body.innerHTML = '';
  });

  for (const kind of KINDS) {
    describe(kind, () => {
      it('al cerrar, el panel sigue montado e inerte hasta que termina su salida', async () => {
        const { open, clickOutside, settle } = await setup(kind);
        await open();
        expect(panel()?.dataset['state']).toBe('open');
        expect(panel()!.hasAttribute('inert')).toBe(false);
        const finish = holdAnimations();
        await clickOutside();
        expect(panel()?.dataset['state']).toBe('closed');
        expect(panel()!.hasAttribute('inert')).toBe(true);
        finish();
        await settle();
        expect(panel()).toBeNull();
      });

      it('abierto otra vez durante la salida, se queda', async () => {
        const { open, clickOutside, settle } = await setup(kind);
        await open();
        const finish = holdAnimations();
        await clickOutside();
        await open();
        finish();
        await settle();
        expect(panel()?.dataset['state']).toBe('open');
        await clickOutside();
        expect(panel()).toBeNull();
      });

      it('si el CDK lo desmonta, queda cerrado y se puede abrir de nuevo', async () => {
        const { open, detach } = await setup(kind);
        await open();
        await detach();
        expect(panel()).toBeNull();
        await open();
        expect(panel()?.dataset['state']).toBe('open');
      });

      it('la presentación se elige en cada apertura, también después de que lo desmonte el CDK', async () => {
        const { open, detach } = await setup(kind);
        await open();
        await detach();
        narrow();
        await open();
        expect(panel()).toBeNull();
        expect(sheet()).not.toBeNull();
      });
    });
  }
});
