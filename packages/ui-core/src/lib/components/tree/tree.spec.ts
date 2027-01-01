import { Directionality } from '@angular/cdk/bidi';
import { Component, EventEmitter, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { FormField, form } from '@angular/forms/signals';
import { By } from '@angular/platform-browser';
import { MimiTree, MimiTreeImports, type MimiTreeNode } from './tree';
import { MIMI_TREE_TEXT_ES, provideMimiTreeText } from './tree-texts';

const FILES: MimiTreeNode[] = [
  {
    id: 'src',
    label: 'src',
    children: [
      {
        id: 'app',
        label: 'app',
        children: [
          { id: 'btn', label: 'button.ts', meta: '2 KB' },
          { id: 'inp', label: 'input.ts', meta: '3 KB' },
        ],
      },
      { id: 'styles', label: 'styles.css' },
    ],
  },
  { id: 'assets', label: 'assets', hasChildren: true },
  { id: 'mimi', label: 'mimi.json', disabled: true },
  { id: 'pkg', label: 'package.json' },
];

const PERMS: MimiTreeNode[] = [
  {
    id: 'proj',
    label: 'Proyectos',
    children: [
      { id: 'p-ver', label: 'Ver' },
      { id: 'p-crear', label: 'Crear' },
    ],
  },
  { id: 'fact', label: 'Facturación', children: [{ id: 'f-ver', label: 'Ver' }] },
];

@Component({
  imports: [MimiTreeImports],
  template: `
    <button data-test="before">Antes</button>
    <mimi-tree
      data-test="single"
      aria-label="Archivos"
      [nodes]="files"
      [(value)]="selected"
      [(expanded)]="open"
      [loadChildren]="load"
      [class]="extra()"
    />
    <mimi-tree
      data-test="multi"
      aria-label="Permisos"
      multiple
      [nodes]="perms"
      [(value)]="checked"
      [(expanded)]="permOpen"
    />
    <mimi-tree data-test="custom" aria-label="Con plantilla" [nodes]="files">
      <ng-template mimiTreeNode let-node let-level="level">
        <b data-test="custom-label">{{ level }}:{{ node.label }}</b>
      </ng-template>
    </mimi-tree>
  `,
})
class Host {
  readonly files = FILES;
  readonly perms = PERMS;
  readonly selected = signal<string | null | string[]>(null);
  readonly open = signal<string[]>(['src']);
  readonly checked = signal<string | null | string[]>(['p-ver']);
  readonly permOpen = signal<string[]>(['proj']);
  readonly extra = signal('');
  resolve: (nodes: MimiTreeNode[]) => void = () => undefined;
  reject: () => void = () => undefined;
  calls = 0;
  readonly load = () => {
    this.calls++;
    return new Promise<MimiTreeNode[]>((resolve, reject) => {
      this.resolve = resolve;
      this.reject = () => reject(new Error('fallo'));
    });
  };
}

@Component({
  imports: [MimiTreeImports, FormsModule, ReactiveFormsModule, FormField],
  template: `
    <form [formGroup]="group">
      <mimi-tree data-test="reactive" aria-label="R" [nodes]="files" formControlName="file" />
    </form>
    <mimi-tree
      data-test="signal"
      aria-label="S"
      multiple
      [nodes]="perms"
      [formField]="signalForm.perms"
    />
    <mimi-tree data-test="ng-model" aria-label="N" name="n" [nodes]="files" [(ngModel)]="model" />
    <button data-test="out">Fuera</button>
  `,
})
class FormsHost {
  readonly files = FILES;
  readonly perms = PERMS;
  readonly group = new FormGroup({ file: new FormControl<string | null>('pkg') });
  readonly data = signal<{ perms: string[] }>({ perms: [] });
  readonly signalForm = form(this.data);
  model: string | null = null;
}

@Component({
  imports: [MimiTreeImports],
  template: `
    <mimi-tree aria-label="Con campos" [nodes]="nodes" [(value)]="selected">
      <ng-template mimiTreeNode let-node>
        <input aria-label="Nombre" />
        <textarea aria-label="Nota"></textarea>
        <select aria-label="Tipo">
          <option>uno</option>
        </select>
        <span contenteditable="true">editable</span>
        <button type="button">Acción</button>
      </ng-template>
    </mimi-tree>
  `,
})
class ControlsHost {
  readonly nodes: MimiTreeNode[] = [
    { id: 'a', label: 'alfa' },
    { id: 'b', label: 'beta' },
  ];
  readonly selected = signal<string | null | string[]>(null);
}

const settle = async (fixture: { whenStable(): Promise<unknown> }) => {
  for (let i = 0; i < 3; i++) {
    await new Promise((r) => setTimeout(r));
    await fixture.whenStable();
  }
};

const press = (target: Element, key: string) =>
  target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));

async function setup() {
  const fixture = TestBed.createComponent(Host);
  await settle(fixture);
  const el = fixture.nativeElement as HTMLElement;
  const tree = (name: string) => el.querySelector(`[data-test="${name}"]`)!;
  const items = (name: string) =>
    Array.from(tree(name).querySelectorAll<HTMLElement>('[role="treeitem"]'));
  const item = (name: string, id: string) =>
    tree(name).querySelector<HTMLElement>(`[role="treeitem"][data-id="${id}"]`)!;
  const labels = (name: string) => items(name).map((i) => i.dataset['id']);
  return { fixture, host: fixture.componentInstance, el, tree, items, item, labels };
}

describe('MimiTree', () => {
  it('role="tree" con su nombre; filas con nivel, posición y tamaño del grupo', async () => {
    const { tree, item, labels } = await setup();
    const single = tree('single');
    const role = single.querySelector('[role="tree"]')!;
    expect(role.getAttribute('aria-label')).toBe('Archivos');
    expect(single.getAttribute('aria-label')).toBeNull();
    expect(labels('single')).toEqual(['src', 'app', 'styles', 'assets', 'mimi', 'pkg']);
    const app = item('single', 'app');
    expect(app.getAttribute('aria-level')).toBe('2');
    expect(app.getAttribute('aria-posinset')).toBe('1');
    expect(app.getAttribute('aria-setsize')).toBe('2');
    expect(app.getAttribute('aria-expanded')).toBe('false');
    expect(item('single', 'src').getAttribute('aria-expanded')).toBe('true');
    expect(item('single', 'pkg').hasAttribute('aria-expanded')).toBe(false);
    // Una hoja tiene aria-selected; un padre no (no se elige).
    expect(item('single', 'pkg').getAttribute('aria-selected')).toBe('false');
    expect(app.hasAttribute('aria-selected')).toBe(false);
    expect(item('single', 'mimi').getAttribute('aria-disabled')).toBe('true');
    // El dato a la derecha.
    expect(item('single', 'styles').textContent).toContain('styles.css');
  });

  it('simple: clic en un padre lo abre; en una hoja la elige', async () => {
    const { fixture, host, item, labels } = await setup();
    item('single', 'app').click();
    await settle(fixture);
    expect(host.open()).toEqual(['src', 'app']);
    expect(labels('single')).toContain('btn');
    item('single', 'btn').click();
    await settle(fixture);
    expect(host.selected()).toBe('btn');
    const btn = item('single', 'btn');
    expect(btn.getAttribute('aria-selected')).toBe('true');
    expect(btn.hasAttribute('data-selected')).toBe(true);
    // Clic en el chevrón de un padre abierto lo cierra.
    item('single', 'src').querySelector<HTMLElement>('[data-slot="chevron"]')!.click();
    await settle(fixture);
    expect(host.open()).toEqual(['app']);
    expect(labels('single')).toEqual(['src', 'assets', 'mimi', 'pkg']);
  });

  it('una sola parada de Tab, que sigue al nodo activo y sube al padre si se cierra', async () => {
    const { fixture, tree, item, items } = await setup();
    const tabbable = () => items('single').filter((i) => i.tabIndex === 0);
    expect(tabbable().map((i) => i.dataset['id'])).toEqual(['src']);
    const role = tree('single').querySelector('[role="tree"]')!;
    item('single', 'src').focus();
    press(role, 'ArrowDown');
    await settle(fixture);
    expect(document.activeElement).toBe(item('single', 'app'));
    expect(tabbable().map((i) => i.dataset['id'])).toEqual(['app']);
    // Se cierra src: el foco itinerante vuelve a src.
    press(role, 'ArrowLeft');
    await settle(fixture);
    expect(document.activeElement).toBe(item('single', 'src'));
    press(role, 'ArrowLeft');
    await settle(fixture);
    expect(tabbable().map((i) => i.dataset['id'])).toEqual(['src']);
  });

  it('teclado de la APG: → abre y entra, ← cierra y sube, Inicio/Fin, Enter, *, letras', async () => {
    const { fixture, host, tree, item } = await setup();
    const role = tree('single').querySelector('[role="tree"]')!;
    const key = async (k: string) => {
      press(role, k);
      await settle(fixture);
    };
    item('single', 'src').focus();
    await key('ArrowDown'); // app
    await key('ArrowRight'); // abre app
    expect(host.open()).toContain('app');
    expect(document.activeElement).toBe(item('single', 'app'));
    await key('ArrowRight'); // entra en btn
    expect(document.activeElement).toBe(item('single', 'btn'));
    await key('Enter');
    expect(host.selected()).toBe('btn');
    await key('ArrowLeft'); // btn → sube a app
    expect(document.activeElement).toBe(item('single', 'app'));
    await key('End');
    expect(document.activeElement).toBe(item('single', 'pkg'));
    await key('Home');
    expect(document.activeElement).toBe(item('single', 'src'));
    await key('p'); // package.json
    expect(document.activeElement).toBe(item('single', 'pkg'));
    await key(' ');
    expect(host.selected()).toBe('pkg');
    // * abre los hermanos de primer nivel (assets carga).
    await key('*');
    expect(host.open()).toContain('assets');
    expect(host.calls).toBe(1);
  });

  it('un nodo deshabilitado se enfoca pero no se elige', async () => {
    const { fixture, host, tree, item } = await setup();
    const role = tree('single').querySelector('[role="tree"]')!;
    item('single', 'mimi').click();
    await settle(fixture);
    expect(host.selected()).toBeNull();
    expect(document.activeElement).toBe(item('single', 'mimi'));
    press(role, 'Enter');
    await settle(fixture);
    expect(host.selected()).toBeNull();
  });

  it('carga diferida: «cargando» con aria-busy, después los hijos; un error se reintenta', async () => {
    const { fixture, host, tree, item, labels } = await setup();
    item('single', 'assets').click();
    await settle(fixture);
    expect(host.calls).toBe(1);
    const assets = item('single', 'assets');
    expect(assets.getAttribute('aria-busy')).toBe('true');
    expect(tree('single').querySelector('[data-slot="loading"]')?.textContent).toContain(
      'Loading…',
    );
    expect(tree('single').querySelector('[role="status"]')?.textContent).toContain('Loading…');
    host.resolve([{ id: 'logo', label: 'logo.svg' }]);
    await settle(fixture);
    expect(labels('single')).toContain('logo');
    expect(item('single', 'assets').hasAttribute('aria-busy')).toBe(false);
    // Cerrar y abrir no vuelve a cargar.
    item('single', 'assets').click();
    item('single', 'assets').click();
    await settle(fixture);
    expect(host.calls).toBe(1);
  });

  it('carga con error: fila con el error; al abrir de nuevo, reintenta', async () => {
    const { fixture, host, tree, item } = await setup();
    item('single', 'assets').click();
    await settle(fixture);
    host.reject();
    await settle(fixture);
    expect(tree('single').querySelector('[data-slot="error"]')?.textContent).toContain(
      'Couldn’t load',
    );
    item('single', 'assets').click(); // cierra
    item('single', 'assets').click(); // abre: reintenta
    await settle(fixture);
    expect(host.calls).toBe(2);
  });

  it('load() no escribe señales si el árbol se destruyó mientras cargaba (G3.P)', async () => {
    for (const outcome of ['resolve', 'reject'] as const) {
      const { fixture, host, item } = await setup();
      const tree = fixture.debugElement.query(By.directive(MimiTree)).componentInstance as {
        announcement(): string;
        loaded(): Map<string, unknown>;
        status(): Map<string, unknown>;
      };
      item('single', 'assets').click();
      await settle(fixture);
      expect(tree.announcement()).toBe('Loading…');
      fixture.destroy();
      if (outcome === 'resolve') host.resolve([{ id: 'logo', label: 'logo.svg' }]);
      else host.reject();
      await settle(fixture);
      // Nada cambió después de destruirse: ni los hijos, ni el estado, ni el anuncio.
      expect(tree.loaded().size, outcome).toBe(0);
      expect(tree.status().get('assets'), outcome).toBe('loading');
      expect(tree.announcement(), outcome).toBe('Loading…');
    }
  });

  it('múltiple: casillas con estado parcial en aria-checked y cascada', async () => {
    const { fixture, host, tree, item } = await setup();
    expect(tree('multi').hasAttribute('data-multiple')).toBe(true);
    expect(item('multi', 'proj').getAttribute('aria-checked')).toBe('mixed');
    expect(item('multi', 'p-ver').getAttribute('aria-checked')).toBe('true');
    expect(item('multi', 'fact').getAttribute('aria-checked')).toBe('false');
    expect(item('multi', 'p-ver').hasAttribute('aria-selected')).toBe(false);
    const box = item('multi', 'proj').querySelector('[data-slot="checkbox"]')!;
    expect(box.getAttribute('aria-hidden')).toBe('true');
    expect(box.getAttribute('data-state')).toBe('indeterminate');
    // Ningún control enfocable dentro de un treeitem.
    expect(
      tree('multi').querySelectorAll('[role="treeitem"] button, [role="treeitem"] input'),
    ).toHaveLength(0);

    // Marcar el padre parcial: marca todos sus hijos.
    const role = tree('multi').querySelector('[role="tree"]')!;
    item('multi', 'proj').focus();
    press(role, ' ');
    await settle(fixture);
    expect(host.checked()).toEqual(['proj', 'p-ver', 'p-crear']);
    expect(item('multi', 'proj').getAttribute('aria-checked')).toBe('true');
    // Desmarcar un hijo: el padre pasa a parcial y sale del valor.
    item('multi', 'p-crear').click();
    await settle(fixture);
    expect(host.checked()).toEqual(['p-ver']);
    // Marcar la única hoja de un padre cerrado lo completa.
    item('multi', 'fact').click();
    await settle(fixture);
    expect(host.checked()).toEqual(['p-ver', 'fact', 'f-ver']);
    // Enter en un padre lo abre o cierra, sin marcar.
    item('multi', 'fact').focus();
    press(role, 'Enter');
    await settle(fixture);
    expect(host.permOpen()).toContain('fact');
    expect(host.checked()).toEqual(['p-ver', 'fact', 'f-ver']);
  });

  it('plantilla propia del nodo con su nivel', async () => {
    const { tree } = await setup();
    const labels = Array.from(tree('custom').querySelectorAll('[data-test="custom-label"]')).map(
      (b) => b.textContent,
    );
    expect(labels).toEqual(['1:src', '1:assets', '1:mimi.json', '1:package.json']);
  });

  it('el teclado del árbol no intercepta teclas de un campo o botón dentro del nodo (G3.P)', async () => {
    const fixture = TestBed.createComponent(ControlsHost);
    await settle(fixture);
    const el = fixture.nativeElement as HTMLElement;
    const row = el.querySelector<HTMLElement>('[role="treeitem"][data-id="a"]')!;
    const controls = ['input', 'textarea', 'select', '[contenteditable]', 'button'].map(
      (selector) => row.querySelector<HTMLElement>(selector)!,
    );
    for (const control of controls) {
      for (const key of [' ', '*', 'a', 'Enter', 'ArrowDown', 'Home']) {
        const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
        control.dispatchEvent(event);
        expect(event.defaultPrevented, `${control.tagName} ${key}`).toBe(false);
      }
    }
    // En la fila misma, el teclado sigue funcionando.
    const space = new KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true });
    row.dispatchEvent(space);
    expect(space.defaultPrevented).toBe(true);
    expect(fixture.componentInstance.selected()).toBe('a');
  });

  it('regresión NG0103: la plantilla propia no repite la detección de cambios sin fin', async () => {
    // La salida recibía un contexto nuevo en cada detección de cambios y su efecto se repetía sin fin
    // (NG0103, G3.2). Además, reutiliza la vista.
    const errors = vi.spyOn(console, 'error');
    const { fixture, tree, item } = await setup();
    const custom = () => Array.from(tree('custom').querySelectorAll('[data-test="custom-label"]'));
    const before = custom()[1];
    item('custom', 'src').click();
    await settle(fixture);
    press(item('custom', 'src'), 'ArrowDown');
    await settle(fixture);
    fixture.componentInstance.extra.set('p-0');
    await settle(fixture);
    expect(custom().map((b) => b.textContent)).toContain('2:app');
    // La vista de «assets» es la misma: se actualiza su contexto, no se vuelve a crear.
    expect(custom().find((b) => b.textContent === '1:assets')).toBe(before);
    // Angular lo registra como console.error('ERROR', error): se miran todos los argumentos.
    const ng0103 = errors.mock.calls.filter((args) =>
      args.map(String).join(' ').includes('NG0103'),
    );
    expect(ng0103).toEqual([]);
    errors.mockRestore();
  });

  it('class del usuario con cn(); tokens de la tabla en el anfitrión y en las filas', async () => {
    const { fixture, host, tree, item } = await setup();
    const single = tree('single') as HTMLElement;
    expect(single.className).toContain('p-[var(--mimi-tree-padding,6px)]');
    expect(single.className).toContain(
      'text-[length:var(--mimi-tree-text,var(--mimi-tree-font-size,0.84375rem))]',
    );
    expect(single.className).toContain('bg-[color:var(--mimi-tree-bg,var(--mimi-card))]');
    host.extra.set('p-0 bg-muted');
    await settle(fixture);
    expect(single.className).toContain('p-0');
    expect(single.className).not.toContain('p-[var(--mimi-tree-padding,6px)]');
    expect(single.className).toContain('bg-muted');
    expect(single.className).not.toContain('bg-[color:var(--mimi-tree-bg');
    const row = item('single', 'src');
    expect(row.className).toContain('h-[var(--mimi-tree-row-h,var(--mimi-tree-row-height,32px))]');
    expect(row.style.paddingInlineStart).toBe(
      'calc(var(--mimi-tree-start, 6px) + 0 * var(--mimi-tree-indent, var(--mimi-tree-step, 18px)))',
    );
    // Las líneas de nivel: una por antepasado.
    expect(row.style.getPropertyValue('--mimi-tree-level')).toBe('0');
    expect(item('single', 'app').style.getPropertyValue('--mimi-tree-level')).toBe('1');
    expect(item('single', 'app').style.paddingInlineStart).toContain('1 * var(--mimi-tree-indent');
    expect(row.getAttribute('data-state')).toBe('open');
  });

  it('textos en español con provideMimiTreeText', async () => {
    TestBed.configureTestingModule({ providers: [provideMimiTreeText(MIMI_TREE_TEXT_ES)] });
    const { fixture, tree, item } = await setup();
    item('single', 'assets').click();
    await settle(fixture);
    expect(tree('single').querySelector('[data-slot="loading"]')?.textContent).toContain(
      'Cargando…',
    );
  });
});

describe('MimiTree en RTL', () => {
  it('← abre y → cierra', async () => {
    TestBed.configureTestingModule({
      providers: [
        {
          provide: Directionality,
          useValue: { value: 'rtl', valueSignal: signal('rtl'), change: new EventEmitter() },
        },
      ],
    });
    const { fixture, host, tree, item } = await setup();
    const role = tree('single').querySelector('[role="tree"]')!;
    item('single', 'src').focus();
    press(role, 'ArrowDown');
    await settle(fixture);
    press(role, 'ArrowLeft');
    await settle(fixture);
    expect(host.open()).toContain('app');
    press(role, 'ArrowRight');
    await settle(fixture);
    expect(host.open()).not.toContain('app');
  });
});

describe('MimiTree con formularios', () => {
  it('formControlName, [formField] y ngModel; touch al salir', async () => {
    const fixture = TestBed.createComponent(FormsHost);
    await settle(fixture);
    const el = fixture.nativeElement as HTMLElement;
    const host = fixture.componentInstance;
    const node = (name: string, id: string) =>
      el.querySelector<HTMLElement>(`[data-test="${name}"] [role="treeitem"][data-id="${id}"]`)!;

    // Reactive: el valor inicial se ve y el clic lo cambia.
    expect(node('reactive', 'pkg').getAttribute('aria-selected')).toBe('true');
    node('reactive', 'mimi').click(); // deshabilitado: nada
    node('reactive', 'pkg').click();
    await settle(fixture);
    expect(host.group.value.file).toBe('pkg');
    expect(host.group.controls.file.touched).toBe(false);
    el.querySelector<HTMLElement>('[data-test="out"]')!.focus();
    node('reactive', 'pkg').dispatchEvent(
      new FocusEvent('focusout', {
        bubbles: true,
        relatedTarget: el.querySelector('[data-test="out"]'),
      }),
    );
    await settle(fixture);
    expect(host.group.controls.file.touched).toBe(true);

    // Signal Forms, múltiple.
    node('signal', 'fact').click();
    await settle(fixture);
    expect(host.data().perms).toEqual(['fact', 'f-ver']);

    // ngModel.
    node('ng-model', 'pkg').click();
    await settle(fixture);
    expect(host.model).toBe('pkg');
  });
});

describe('MimiTree largo: solo las filas que se ven', () => {
  /** 20 carpetas de 50 archivos. */
  const MANY: MimiTreeNode[] = Array.from({ length: 20 }, (_, i) => ({
    id: `c${i}`,
    label: `Carpeta ${i}`,
    children: Array.from({ length: 50 }, (_, j) => ({
      id: `c${i}-${j}`,
      label: `Archivo ${i}.${j}`,
    })),
  }));
  const ALL = MANY.map((node) => node.id);
  const ROW = 33;
  let scrolled = 0;

  afterEach(() => {
    vi.restoreAllMocks();
    scrolled = 0;
  });

  /** jsdom no maqueta: cada fila mide 33 px, y la caja del árbol, 330. */
  function layout(): void {
    const rowsOf = (el: Element) =>
      el.matches('[data-slot="gap"]')
        ? Number(/calc\((\d+) \*/.exec(el.getAttribute('style') ?? '')![1])
        : 1;
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (
      this: HTMLElement,
    ) {
      let top = 0;
      let height = 330;
      if (this.parentElement?.matches('[role="tree"]')) {
        top = -scrolled;
        for (let el = this.previousElementSibling; el; el = el.previousElementSibling)
          top += rowsOf(el) * ROW;
        height = rowsOf(this) * ROW - 1;
      }
      return { top, height, bottom: top + height } as DOMRect;
    });
  }

  async function mount(inputs: Record<string, unknown> = {}) {
    layout();
    const fixture = TestBed.createComponent(MimiTree);
    for (const [name, value] of Object.entries({ nodes: MANY, expanded: ALL, ...inputs }))
      fixture.componentRef.setInput(name, value);
    const host = fixture.nativeElement as HTMLElement;
    host.style.overflowY = 'auto';
    document.body.append(host);
    await settle(fixture);
    const tree = host.querySelector<HTMLElement>('[role="tree"]')!;
    const ids = () =>
      Array.from(tree.querySelectorAll<HTMLElement>('[role="treeitem"]'), (el) => el.dataset['id']);
    const item = (id: string) => tree.querySelector<HTMLElement>(`[data-id="${id}"]`);
    const scrollTo = async (row: number) => {
      scrolled = row * ROW;
      host.dispatchEvent(new Event('scroll'));
      await settle(fixture);
    };
    return { fixture, host, tree, ids, item, scrollTo };
  }

  it('pinta las que se ven y un hueco por las demás; al desplazar, las siguientes', async () => {
    const { tree, ids, item, scrollTo } = await mount();
    // Las dos primeras partes y la última: Mayús+Tab desde fuera entra en un campo de la última fila.
    expect(ids()).toHaveLength(90);
    expect(ids().at(-1)).toBe('c19-49');
    expect(tree.querySelectorAll('[data-slot="gap"]')).toHaveLength(1);
    await scrollTo(510); // La carpeta 10 (cada una ocupa 51 filas).
    expect(item('c10')).not.toBeNull();
    expect(item('c10-9')).not.toBeNull();
    // El lector sigue diciendo el nivel, la posición y el total de verdad.
    expect(item('c10')!.getAttribute('aria-posinset')).toBe('11');
    expect(item('c10')!.getAttribute('aria-setsize')).toBe('20');
    expect(item('c10-9')!.getAttribute('aria-level')).toBe('2');
    expect(item('c10-9')!.getAttribute('aria-setsize')).toBe('50');
    // Siguen siendo pocas, con la parada de Tab entre ellas, y no entran con movimiento.
    expect(ids().length).toBeLessThan(200);
    expect(item('c0')!.getAttribute('tabindex')).toBe('0');
    expect(tree.style.getPropertyValue('--mimi-row-enter-opacity')).toBe('1');
  });

  it('el teclado y las letras van por todas las filas, también las que no se ven', async () => {
    const { fixture, item, tree } = await mount();
    item('c0')!.focus();
    press(document.activeElement!, 'End');
    await settle(fixture);
    expect((document.activeElement as HTMLElement).dataset['id']).toBe('c19-49');
    press(document.activeElement!, 'ArrowLeft');
    await settle(fixture);
    expect((document.activeElement as HTMLElement).dataset['id']).toBe('c19');
    press(document.activeElement!, 'c');
    await settle(fixture);
    expect((document.activeElement as HTMLElement).dataset['id']).toBe('c0');
    expect(tree.querySelectorAll('[tabindex="0"]')).toHaveLength(1);
  });

  it('la fila con el foco no se quita al desplazar', async () => {
    const { item, scrollTo } = await mount();
    item('c0-3')!.focus();
    await scrollTo(800);
    expect(item('c15-40')).not.toBeNull();
    expect((document.activeElement as HTMLElement).dataset['id']).toBe('c0-3');
  });

  it('focus() va a la elegida aunque no se vea', async () => {
    const { fixture } = await mount({ value: 'c0-1' });
    fixture.componentRef.setInput('value', 'c12-7');
    fixture.componentInstance.focus();
    await settle(fixture);
    expect((document.activeElement as HTMLElement).dataset['id']).toBe('c12-7');
  });

  it('marcar una carpeta marca también lo que no se ve', async () => {
    const { fixture, item } = await mount({ multiple: true, value: [] });
    item('c0')!.click();
    await settle(fixture);
    expect(fixture.componentInstance.value()).toHaveLength(51);
    expect(item('c0')!.getAttribute('aria-checked')).toBe('true');
  });

  it('al imprimir, todas', async () => {
    // Pocas más del límite: pintarlas en jsdom es lento.
    const { ids } = await mount({ nodes: MANY.slice(0, 4) });
    expect(ids()).toHaveLength(84);
    window.dispatchEvent(new Event('beforeprint'));
    // Sin esperar: el navegador imprime en cuanto terminan sus avisos.
    expect(ids()).toHaveLength(204);
    window.dispatchEvent(new Event('afterprint'));
    expect(ids()).toHaveLength(84);
  });

  it('con pocas filas se pintan todas, sin huecos', async () => {
    const { ids, tree } = await mount({ expanded: ['c0'] });
    expect(ids()).toHaveLength(70);
    expect(tree.querySelector('[data-slot="gap"]')).toBeNull();
  });
});

describe('MimiTree deshabilitado entero', () => {
  it('se atenúa con el token de los controles y sus filas no responden al hover', async () => {
    const fixture = TestBed.createComponent(MimiTree);
    fixture.componentRef.setInput('nodes', FILES);
    fixture.componentRef.setInput('disabled', true);
    await settle(fixture);
    const host = fixture.nativeElement as HTMLElement;
    expect(host.hasAttribute('data-disabled')).toBe(true);
    expect(host.className).toContain('data-disabled:opacity-[var(--mimi-disabled-opacity,0.5)]');
    const row = host.querySelector<HTMLElement>('[role="treeitem"]')!;
    expect(row.className).toContain('not-in-data-disabled:hover:');
    expect(row.className).toContain('in-data-disabled:cursor-not-allowed');
  });
});
