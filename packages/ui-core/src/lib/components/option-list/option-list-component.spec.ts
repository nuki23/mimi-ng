import { COMBOBOX_POPUP } from '@angular/aria/combobox';
import { Component, computed, signal, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import {
  MIMI_LIST_CREATE_KEY,
  MimiOptionList,
  MimiOptionListStandalone,
  mimiListSections,
} from './option-list';

/*
 * `MimiOptionList` por sí sola (N 84): la usan Select, Combobox, Command y Tags Input, y hasta la
 * 0.13.0 solo se probaba a través de ellos.
 */

@Component({
  imports: [MimiOptionList, MimiOptionListStandalone],
  template: `
    <mimi-option-list
      mimiOptionListStandalone
      listId="l"
      label="Frutas"
      standalone
      emptyTitle="Sin resultados"
      emptyText="Prueba otra"
      loadingText="Cargando…"
      [sections]="sections()"
      [selectedKeys]="chosen()"
      [multi]="multi()"
      [query]="query()"
      [loading]="loading()"
      [status]="status()"
      [createLabel]="create()"
      (pick)="picked.push($event)"
    />
  `,
})
class Host {
  readonly labels = signal(['Ají', 'Banana', 'Cereza', 'Coco', 'Durazno']);
  readonly off = signal<readonly string[]>([]);
  readonly sections = computed(() =>
    mimiListSections(
      this.labels().map((label) => ({ label, value: label, disabled: this.off().includes(label) })),
      'o',
    ),
  );
  readonly chosen = signal<readonly string[]>([]);
  readonly multi = signal(false);
  readonly query = signal('');
  readonly loading = signal(false);
  readonly status = signal('');
  readonly create = signal<string | null>(null);
  readonly picked: string[] = [];
  readonly list = viewChild.required(MimiOptionList);
}

describe('MimiOptionList', { timeout: 20_000 }, () => {
  async function setup(prepare?: (host: Host) => void) {
    const fixture = TestBed.createComponent(Host);
    const host = fixture.componentInstance;
    prepare?.(host);
    document.body.appendChild(fixture.nativeElement);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    const box = root.querySelector<HTMLElement>('[role="listbox"]')!;
    const options = () => Array.from(root.querySelectorAll<HTMLElement>('[role="option"]'));
    const option = (text: string) => options().find((el) => el.textContent!.includes(text))!;
    const active = () => {
      const id = box.getAttribute('aria-activedescendant');
      return (id && document.getElementById(id)?.textContent?.trim()) || null;
    };
    const update = async (change: () => void) => {
      change();
      await fixture.whenStable();
    };
    /** Una tecla con su hora: la búsqueda por letra se corta a los 500 ms. */
    let now = 10_000;
    const press = async (key: string, after = 1000, init: KeyboardEventInit = {}) => {
      const event = new KeyboardEvent('keydown', {
        key,
        bubbles: true,
        cancelable: true,
        ...init,
      });
      Object.defineProperty(event, 'timeStamp', { value: (now += after) });
      box.dispatchEvent(event);
      await fixture.whenStable();
    };
    box.focus();
    await fixture.whenStable();
    return { host, root, box, options, option, active, update, press };
  }

  afterEach(() => document.querySelectorAll('[ng-version]').forEach((el) => el.remove()));

  it('standalone: se recorre con las flechas y se elige con Enter o Espacio', async () => {
    const { host, box, active, press, option } = await setup();
    expect(box.getAttribute('aria-label')).toBe('Frutas');
    expect(active()).toBe('Ají');
    expect(host.list().activeKey()).toBe(option('Ají').dataset['key']);
    await press('ArrowDown');
    await press('Enter');
    await press('ArrowDown');
    await press(' ');
    expect(host.picked).toEqual([option('Banana').dataset['key'], option('Cereza').dataset['key']]);
    // Con modificadores no elige.
    await press('Enter', 1000, { ctrlKey: true });
    expect(host.picked.length).toBe(2);
  });

  it('búsqueda por letra: Espacio es parte del texto mientras dura, y después elige', async () => {
    const { host, active, press } = await setup((h) => h.labels.set(['Ají', 'Co', 'Co rojo']));
    await press('c');
    expect(active()).toBe('Co');
    await press('o', 100);
    await press(' ', 100);
    expect(host.picked).toEqual([]);
    await press(' ', 1000);
    expect(host.picked.length).toBe(1);
  });

  it('una deshabilitada ni se activa con el puntero ni se elige', async () => {
    const { host, option, active, update } = await setup((h) => h.off.set(['Banana']));
    const move = (el: Element) =>
      el.dispatchEvent(new PointerEvent('pointermove', { bubbles: true }));
    await update(() => move(option('Banana')));
    expect(active()).toBe('Ají');
    option('Banana').click();
    expect(host.picked).toEqual([]);
    await update(() => move(option('Cereza')));
    expect(active()).toBe('Cereza');
    option('Cereza').click();
    expect(host.picked).toEqual([option('Cereza').dataset['key']]);
  });

  it('gotoFirst sigue en la primera habilitada aunque cambien las opciones, hasta que se mueva', async () => {
    const { host, active, update, press } = await setup((h) => h.off.set(['Ají']));
    await update(() => host.list().gotoFirst());
    expect(active()).toBe('Banana');
    await update(() => host.labels.set(['Coco', 'Banana']));
    expect(active()).toBe('Coco');
    await press('ArrowDown');
    await update(() => host.labels.set(['Coco', 'Banana', 'Durazno']));
    expect(active()).toBe('Banana');
  });

  it('gotoLast y Av Pág se saltan las deshabilitadas del final', async () => {
    const { host, active, update, press } = await setup((h) => h.off.set(['Durazno']));
    await update(() => host.list().gotoLast());
    expect(active()).toBe('Coco');
    await press('Home');
    expect(active()).toBe('Ají');
    await press('PageDown');
    expect(active()).toBe('Coco');
  });

  it('lo elegido, uno o varios; un clic no cambia lo que dice quien la usa', async () => {
    const { host, option, options, update } = await setup();
    const selected = () =>
      options()
        .filter((el) => el.getAttribute('aria-selected') === 'true')
        .map((el) => el.textContent!.trim());
    await update(() => host.chosen.set([option('Coco').dataset['key']!]));
    expect(selected()).toEqual(['Coco']);
    // Quien la usa no aceptó el cambio: la lista vuelve a lo suyo.
    await update(() => option('Ají').click());
    expect(selected()).toEqual(['Coco']);
    await update(() => {
      host.multi.set(true);
      host.chosen.set(['Ají', 'Coco'].map((text) => option(text).dataset['key']!));
    });
    expect(selected()).toEqual(['Ají', 'Coco']);
  });

  it('«Crear» va al final y se elige con su clave, también sin opciones', async () => {
    const { host, options, press, active, update } = await setup((h) =>
      h.create.set('Crear «kiwi»'),
    );
    expect(options().at(-1)!.textContent).toContain('Crear «kiwi»');
    await update(() => host.labels.set([]));
    expect(active()).toContain('Crear «kiwi»');
    await press('Enter');
    expect(host.picked).toEqual([MIMI_LIST_CREATE_KEY]);
  });

  it('cargando, sin resultados y el número de resultados se dicen en la región', async () => {
    const { host, root, box, update } = await setup((h) => h.status.set('5 resultados'));
    const region = () => root.querySelector('[role="status"]')!.textContent!.trim();
    expect(region()).toBe('5 resultados');
    await update(() => host.labels.set([]));
    expect(region()).toMatch(/Sin resultados\s*Prueba otra/);
    await update(() => host.loading.set(true));
    expect(box.getAttribute('aria-busy')).toBe('true');
    expect(root.textContent).toContain('Cargando…');
    expect(region()).not.toContain('Sin resultados');
  });

  it('alarma: aria solo le pide al popup lo que tiene el de mentira (NO_POPUP)', async () => {
    // Si falla con una versión nueva de aria, la lista de Select en el teléfono puede estar rota.
    const popup = TestBed.createComponent(Host)
      .debugElement.query(By.directive(MimiOptionListStandalone))
      .injector.get(COMBOBOX_POPUP);
    // Lo que el objeto no tiene se busca en su prototipo: ahí se anota.
    const missing: string[] = [];
    const note = () =>
      new Proxy(
        {},
        {
          get: (target, key) => {
            // `constructor` lo mira vi.spyOn, no aria.
            if (key in target) return Reflect.get(target, key);
            missing.push(String(key));
            return () => undefined;
          },
        },
      );
    const objects = [popup, popup._pattern];
    const before = objects.map((object) => Object.getPrototypeOf(object));
    objects.forEach((object) => Object.setPrototypeOf(object, note()));
    const register = vi.spyOn(popup, '_registerWidget');
    const focusin = vi.spyOn(popup._pattern, 'onFocusin');
    try {
      const { box, press, option } = await setup();
      await press('ArrowDown');
      option('Coco').click();
      box.blur();
      TestBed.resetTestingModule();
      expect(register).toHaveBeenCalled();
      expect(focusin).toHaveBeenCalled();
      expect(missing).toEqual([]);
      // Y sí anota lo que falta.
      void (popup as unknown as Record<string, unknown>)['algoNuevo'];
      expect(missing).toEqual(['algoNuevo']);
    } finally {
      vi.restoreAllMocks();
      objects.forEach((object, i) => Object.setPrototypeOf(object, before[i]));
    }
  });

  it('resalta lo escrito', async () => {
    const { host, option, update } = await setup();
    await update(() => host.query.set('aji'));
    expect(option('Ají').querySelector('mark')!.textContent).toBe('Ají');
    expect(option('Coco').querySelector('mark')!.textContent).toBe('');
  });
});
