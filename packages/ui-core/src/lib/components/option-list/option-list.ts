import { InputModalityDetector } from '@angular/cdk/a11y';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { COMBOBOX_POPUP, type ComboboxPopup, ComboboxWidget } from '@angular/aria/combobox';
import { Listbox, Option } from '@angular/aria/listbox';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Directive,
  type EmbeddedViewRef,
  ElementRef,
  Renderer2,
  TemplateRef,
  ViewContainerRef,
  afterRenderEffect,
  booleanAttribute,
  computed,
  effect,
  inject,
  input,
  isDevMode,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { cn } from '@/components/ui/utils/cn';
import {
  MimiListPill,
  type MimiListPillMode,
  listItemSelectedStyles,
  listPillStyles,
} from '@/components/ui/utils/list-pill';

/*
 * Utilidades de lista (ítem `option-list` de la CLI; decidido por defecto el 05/11/2026):
 * el filtro sin tildes ni mayúsculas, el resaltado de la coincidencia y la lista de opciones con
 * @angular/aria (Listbox dentro de un Combobox), con «cargando», «sin resultados» y una fila
 * «Crear». Salieron de lo que Select tenía por dentro; desde la 0.7.0, Select y Combobox
 * usan las mismas.
 *
 * Nada de aria sale en la API pública: la lista es de uso interno de los componentes de Mimi.
 */

/** Una opción de una lista. Tiene la misma forma que `MimiOption` de Select. */
export interface MimiListOption<T = unknown> {
  label: string;
  value: T;
  disabled?: boolean;
  /** Texto atenuado de la derecha. */
  hint?: string;
  /** La opción actual (`aria-current`; `true` se escribe `"true"`). La marca visible la pone quien la usa. */
  current?: boolean | 'page' | 'step' | 'location';
}

/** Un grupo de opciones con su etiqueta. La misma forma que `MimiOptionGroup` de Select. */
export interface MimiListOptionGroup<T = unknown> {
  label: string;
  options: readonly MimiListOption<T>[];
}

/** Decide si una opción coincide con lo escrito. */
export type MimiListFilter<T = unknown> = (option: MimiListOption<T>, query: string) => boolean;

/**
 * Dónde se filtra lo que se busca en Select y Combobox: `'client'` (el componente, con `filterWith`
 * o el filtro sin tildes) o `'server'` (la app, al recibir `(searchChange)`: se muestra tal cual lo
 * que llega en las opciones).
 */
export type MimiSearchMode = 'client' | 'server';

/**
 * Cómo comparan Select y Combobox el valor con el de cada opción: una función o, como atajo, el
 * nombre de un campo (`compareWith="id"`: dos objetos son iguales si tienen el mismo `id`).
 */
export type MimiCompareWith<T = unknown> = ((a: T, b: T) => boolean) | string;

/**
 * La función de `compareWith`. Con un nombre de campo compara ese campo de los dos objetos; si
 * alguno no es un objeto (un valor suelto), compara con `Object.is`.
 *
 * En desarrollo avisa una vez si el valor (`b`, el elegido) es un objeto sin ese campo: casi
 * siempre es un nombre mal escrito (`compareWith="ID"`) y no coincidiría ninguna opción.
 */
export function mimiCompareFn<T>(compare: MimiCompareWith<T>): (a: T, b: T) => boolean {
  if (typeof compare === 'function') return compare;
  let warned = !isDevMode();
  return (a, b) => {
    if (Object.is(a, b)) return true;
    if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null) return false;
    if (!warned && !(compare in b)) {
      warned = true;
      console.warn(
        `[Mimi] Select o Combobox: compareWith="${compare}": el valor no tiene el campo «${compare}», así que no coincide con ninguna opción. Revisa el nombre del campo.`,
      );
    }
    return Object.is(
      (a as Record<string, unknown>)[compare],
      (b as Record<string, unknown>)[compare],
    );
  };
}

/** Contexto de la plantilla propia de una opción: `let-option let-query="query"`. */
export interface MimiListOptionContext<T = unknown> {
  $implicit: MimiListOption<T>;
  /** Lo escrito (para resaltar). */
  query: string;
  /** `true` cuando se pinta en el disparador de Select; en la lista, `false`. */
  trigger?: boolean;
}

/** Un grupo declarativo: `<mimi-optgroup label="Europa">…<mimi-option>…</mimi-optgroup>`. */
@Component({
  selector: 'mimi-optgroup',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { hidden: '' },
  template: '<ng-content />',
})
export class MimiOptgroup {
  /** Etiqueta del grupo. No es `input.required` por lo mismo que `value` de `mimi-option`. */
  readonly label = input('');
}

/**
 * Una opción declarativa, alternativa a `[options]` en Select y Combobox:
 * `<mimi-option value="es" hint="UE">España</mimi-option>`. El texto es la etiqueta (o `label`).
 * El componente las lee y pinta él mismo; el elemento no se ve.
 */
@Component({
  selector: 'mimi-option',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { hidden: '' },
  template: '<ng-content />',
})
export class MimiOptionItem<T = unknown> {
  readonly value = input<T>();
  readonly label = input<string>();
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly hint = input<string>();
  readonly group = inject(MimiOptgroup, { optional: true });
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  /** Sube cuando cambia el texto de dentro, para que la lista relea la etiqueta. */
  private readonly textVersion = signal(0);

  constructor() {
    if (typeof MutationObserver === 'undefined') return;
    const observer = new MutationObserver(() => this.textVersion.update((v) => v + 1));
    observer.observe(this.host.nativeElement, {
      childList: true,
      characterData: true,
      subtree: true,
    });
    inject(DestroyRef).onDestroy(() => observer.disconnect());
  }

  /**
   * Lo que la lista pinta, o `null` mientras `value` no llegó. Con `[value]` enlazado (dentro de
   * un `@for`, por ejemplo) la lista puede leer la opción antes de que Angular le pase la entrada;
   * por eso `value` no es `input.required`: leer una requerida sin valor lanza NG0950 y rompía la
   * lista entera.
   */
  readonly option = computed<MimiListOption<T> | null>(() => {
    this.textVersion();
    const value = this.value();
    if (value === undefined) return null;
    return {
      label: this.label() ?? (this.host.nativeElement.textContent ?? '').trim(),
      value,
      disabled: this.disabled(),
      hint: this.hint(),
    };
  });
}

/** Las `<mimi-option>` en el orden del DOM, con las de un mismo `<mimi-optgroup>` juntas. */
export function mimiDeclaredOptions<T>(
  items: readonly MimiOptionItem<T>[],
): (MimiListOption<T> | MimiListOptionGroup<T>)[] {
  const result: (MimiListOption<T> | MimiListOptionGroup<T>)[] = [];
  const groups = new Map<MimiOptgroup, MimiListOption<T>[]>();
  for (const item of items) {
    const option = item.option();
    if (!option) continue;
    if (!item.group) {
      result.push(option);
      continue;
    }
    const existing = groups.get(item.group);
    if (existing) {
      existing.push(option);
    } else {
      const options: MimiListOption<T>[] = [option];
      groups.set(item.group, options);
      result.push({ label: item.group.label(), options });
    }
  }
  return result;
}

/** Minúsculas y sin tildes, para comparar textos. */
export function mimiNormalizeText(text: string): string {
  return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

/** Filtro predeterminado: la etiqueta contiene lo escrito, sin tildes ni mayúsculas. */
export const mimiDefaultListFilter: MimiListFilter = (option, query) =>
  mimiNormalizeText(option.label).includes(mimiNormalizeText(query));

/** Una fila de la lista, con su clave interna (aria compara por identidad). */
export interface MimiListRow<T = unknown> {
  /** Posición en la lista completa: estable aunque se filtre. */
  key: string;
  option: MimiListOption<T>;
}

/** Una sección: las opciones sueltas seguidas, o un grupo con su etiqueta. */
export interface MimiListSection<T = unknown> {
  id: string;
  label: string | null;
  rows: MimiListRow<T>[];
}

/** Arma las secciones (con claves internas) a partir de opciones sueltas o en grupos. */
export function mimiListSections<T>(
  options: readonly (MimiListOption<T> | MimiListOptionGroup<T>)[],
  idPrefix: string,
): MimiListSection<T>[] {
  const sections: MimiListSection<T>[] = [];
  let loose: MimiListSection<T> | null = null;
  let index = 0;
  const row = (option: MimiListOption<T>): MimiListRow<T> => ({ key: String(index++), option });
  for (const item of options) {
    const id = `${idPrefix}-group-${sections.length}`;
    if ('options' in item) {
      loose = null;
      sections.push({ id, label: item.label, rows: item.options.map(row) });
    } else {
      if (!loose) sections.push((loose = { id, label: null, rows: [] }));
      loose.rows.push(row(item));
    }
  }
  return sections;
}

/** Deja en cada sección las filas que pasan el filtro, y quita las secciones vacías. */
export function mimiFilterSections<T>(
  sections: MimiListSection<T>[],
  query: string,
  filter: MimiListFilter<T> = mimiDefaultListFilter as MimiListFilter<T>,
): MimiListSection<T>[] {
  if (!query) return sections;
  return sections
    .map((section) => ({ ...section, rows: section.rows.filter((r) => filter(r.option, query)) }))
    .filter((section) => section.rows.length > 0);
}

/**
 * Resalta en `text` la parte que coincide con `query` (negrita y subrayado, como el diseño):
 * `<mimi-highlight [text]="option.label" [query]="query" />`.
 */
@Component({
  selector: 'mimi-highlight',
  // Tres elementos pegados, sin @if: un salto de línea entre ellos sería un espacio en el texto.
  template: `<span>{{ parts().before }}</span
    ><mark class="bg-transparent font-bold text-inherit underline underline-offset-[3px]">{{
      parts().match
    }}</mark
    ><span>{{ parts().after }}</span>`,
  host: { '[class]': 'classes()' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MimiHighlight {
  readonly text = input.required<string>();
  readonly query = input('');
  readonly userClass = input('', { alias: 'class' });

  protected readonly classes = computed(() => cn('min-w-0 truncate', this.userClass()));

  protected readonly parts = computed(() => {
    const text = this.text();
    const query = mimiNormalizeText(this.query());
    const start = query ? mimiNormalizeText(text).indexOf(query) : -1;
    if (start < 0) return { before: text, match: '', after: '' };
    const end = start + query.length;
    return { before: text.slice(0, start), match: text.slice(start, end), after: text.slice(end) };
  });
}

/**
 * Uso interno: pinta una plantilla de opción y actualiza su contexto sin recrearla (lo mismo que
 * NgTemplateOutlet, sin @angular/common).
 * @internal No forma parte de la API de Mimi.
 */
@Directive({ selector: '[mimiListOutlet]' })
export class MimiListOutlet {
  readonly template = input.required<TemplateRef<MimiListOptionContext>>({
    alias: 'mimiListOutlet',
  });
  readonly option = input.required<MimiListOption>({ alias: 'mimiListOutletOption' });
  readonly query = input('', { alias: 'mimiListOutletQuery' });

  private readonly viewContainer = inject(ViewContainerRef);
  private view: EmbeddedViewRef<MimiListOptionContext> | null = null;
  private rendered: TemplateRef<MimiListOptionContext> | null = null;

  private readonly render = effect(() => {
    const template = this.template();
    const context = { $implicit: this.option(), query: this.query(), trigger: false };
    untracked(() => {
      if (this.view && this.rendered === template) {
        Object.assign(this.view.context, context);
        this.view.markForCheck();
        return;
      }
      this.viewContainer.clear();
      this.rendered = template;
      this.view = this.viewContainer.createEmbeddedView(template, context);
    });
  });
}

/**
 * Un popup de combobox que no hace nada: la lista de `ngComboboxWidget` lo pide por DI, y fuera de
 * un combobox no hay ninguno.
 */
const NO_POPUP = {
  _registerWidget: () => undefined,
  _unregisterWidget: () => undefined,
  _pattern: { onFocusin: () => undefined, onFocusout: () => undefined },
} as unknown as ComboboxPopup;

/**
 * Uso interno: una `mimi-option-list` dentro de este elemento funciona sola, sin combobox
 * (en la hoja del teléfono, la lista de Select sin buscador). Con `standalone` en la lista, ella
 * recibe el foco y su teclado (flechas, Inicio, Fin, letras, Enter y Espacio eligen).
 * @internal No forma parte de la API de Mimi.
 */
@Directive({
  selector: '[mimiOptionListStandalone]',
  providers: [{ provide: COMBOBOX_POPUP, useValue: NO_POPUP }],
})
export class MimiOptionListStandalone {}

/**
 * Uso interno (Combobox): aria se queda con Inicio y Fin para la lista. En un campo donde se escribe
 * son del cursor del texto (la APG lo admite, y no hay otra forma de llegar al principio con el
 * teclado): se paran antes de que las vea.
 * @internal No forma parte de la API de Mimi.
 */
@Directive({ selector: 'input[mimiCaretKeys]' })
export class MimiCaretKeys {
  constructor() {
    const field = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const stop = inject(Renderer2).listen(
      field,
      'keydown',
      (event: KeyboardEvent) => {
        if (event.key === 'Home' || event.key === 'End') event.stopPropagation();
      },
      { capture: true },
    );
    inject(DestroyRef).onDestroy(stop);
  }
}

/** Pausa que reinicia la búsqueda por letra (la de aria): Espacio no elige mientras. */
const TYPEAHEAD_DELAY = 500;
/** Pausa sin escribir tras la que el lector lee el resultado de la búsqueda. */
const TYPING_DELAY = 500;
/** Lo que avanzan AvPág y RePág. */
const PAGE = 10;

/** Clave de la fila «Crear». No choca con las de las opciones (son números). */
export const MIMI_LIST_CREATE_KEY = 'create';

const ICON = {
  viewBox: '0 0 24 24',
  check: 'M20 6 9 17l-5-5',
  plus: 'M5 12h14M12 5v14',
  spinner: 'M21 12a9 9 0 1 1-6.219-8.56',
} as const;

const GROUP_LABEL_CLASSES =
  'px-[var(--mimi-list-item-px,var(--mimi-list-px,0.5rem))] pt-1.5 pb-1 font-[family-name:var(--mimi-font-label,revert-layer)] text-[length:var(--mimi-list-label-text,0.6875rem)] font-semibold tracking-[var(--mimi-list-label-tracking,.05em)] text-muted-foreground [text-transform:var(--mimi-list-label-case,uppercase)]';
const CREATE_CLASSES =
  'mt-[3px] border-t-[length:var(--mimi-border-width,1px)] border-border text-[color:var(--mimi-primary-text,--theme(--color-primary))] [--mimi-pill-bg:var(--mimi-primary-subtle)] data-[active=true]:bg-[color:var(--mimi-pill-paint,var(--mimi-primary-subtle))]';
/**
 * La opción activa con el teclado (22/11/2026): un anillo interior con el color del foco, además
 * del fondo suave (que solo da 1,1:1 a 1,2:1 frente al panel; WCAG 1.4.11 y 2.4.7 piden 3:1). Solo
 * cuando la lista se recorre con el teclado (`data-nav="keyboard"`): con el puntero, el hover
 * sigue siendo solo el fondo. En alto contraste el navegador quita la sombra: un contorno.
 */
export const MIMI_ACTIVE_RING_CLASSES =
  'in-data-[nav=keyboard]:data-[active=true]:shadow-[shadow:inset_0_0_0_var(--mimi-ring-width-here,calc(var(--mimi-focus-ring-width,3px)_-_1px))_var(--mimi-ring-here,var(--mimi-ring))] forced-colors:in-data-[nav=keyboard]:data-[active=true]:[outline:2px_solid_Highlight] forced-colors:outline-offset-[-2px]';
const BOX_CLASSES =
  'inline-flex size-[var(--mimi-list-icon,1rem)] shrink-0 items-center justify-center rounded-[var(--mimi-radius-sm)] border-[length:var(--mimi-border-width,1px)] border-input text-[color:var(--mimi-primary-solid-foreground,var(--mimi-primary-foreground))] [&_svg]:size-3';
const BOX_CHECKED_CLASSES = cn(
  BOX_CLASSES,
  'border-[color:var(--mimi-primary-solid,var(--mimi-primary))] bg-[color:var(--mimi-primary-solid,var(--mimi-primary))]',
);
const SKELETON_CLASSES =
  'h-[26px] rounded-[var(--mimi-radius-sm)] bg-muted animate-mimi-pulse motion-reduce:animate-none';

/**
 * Uso interno de los componentes con lista (Combobox y Select): el `ngListbox` con
 * las opciones, la fila «Crear», «cargando» y «sin resultados». Va dentro de un
 * `ngComboboxPopup`: el listbox se registra en él por DI (`ngComboboxWidget`).
 *
 * El `value` del listbox es solo lo que se pinta (el check y `aria-selected`): el valor real es
 * del componente. Rodeo: aria desmarca la opción elegida al volver a elegirla y
 * vacía el valor cuando la opción queda fuera del filtro; aquí se le vuelve a escribir.
 * @internal No forma parte de la API de Mimi.
 */
@Component({
  selector: 'mimi-option-list',
  imports: [Listbox, Option, ComboboxWidget, MimiListOutlet, MimiHighlight, MimiListPill],
  template: `
    <div
      [mimiListPill]="multi() && pill() ? 'fade' : pill()"
      ngListbox
      ngComboboxWidget
      #listbox="ngListbox"
      focusMode="activedescendant"
      selectionMode="explicit"
      [tabindex]="standalone() ? 0 : -1"
      [multi]="multi()"
      [softDisabled]="false"
      [id]="listId()"
      [value]="paintedKeys()"
      [activeDescendant]="listbox.activeDescendant()"
      [attr.aria-label]="labelledBy() ? null : label() || null"
      [attr.aria-labelledby]="labelledBy() || null"
      [attr.aria-busy]="loading() || null"
      [attr.data-nav]="nav()"
      [class]="listClasses()"
      (valueChange)="resync()"
      (click)="onClick($event)"
      (pointermove)="onPointerMove($event)"
      (keydown)="onKeydown($event)"
    >
      @for (section of sections(); track section.id) {
        <div
          class="flex flex-col gap-px"
          [attr.role]="section.label ? 'group' : 'presentation'"
          [attr.aria-labelledby]="section.label ? section.id : null"
        >
          @if (section.label) {
            <span role="presentation" [id]="section.id" [class]="groupLabelClasses">{{
              section.label
            }}</span>
          }
          @for (row of section.rows; track row.key) {
            <div
              ngOption
              [id]="optionId(row.key)"
              [value]="row.key"
              [label]="row.option.label"
              [disabled]="!!row.option.disabled"
              [class]="optionClasses()"
              [attr.data-key]="row.key"
              [attr.data-state]="isSelected(row.key) ? 'checked' : 'unchecked'"
              [attr.aria-current]="row.option.current || null"
            >
              @if (multi()) {
                <span
                  aria-hidden="true"
                  data-slot="checkbox"
                  [class]="isSelected(row.key) ? boxCheckedClasses : boxClasses"
                >
                  @if (isSelected(row.key)) {
                    <svg
                      fill="none"
                      stroke="currentColor"
                      stroke-width="3"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      [attr.viewBox]="icon.viewBox"
                    >
                      <path [attr.d]="icon.check" />
                    </svg>
                  }
                </span>
              }
              @if (optionTemplate(); as template) {
                <span class="flex min-w-0 flex-1 items-center gap-2">
                  <ng-container
                    [mimiListOutlet]="template"
                    [mimiListOutletOption]="row.option"
                    [mimiListOutletQuery]="query()"
                  />
                </span>
              } @else {
                <mimi-highlight class="flex-1" [text]="row.option.label" [query]="query()" />
              }
              @if (row.option.hint) {
                <span
                  class="shrink-0 text-xs text-[color:var(--mimi-muted-here,var(--mimi-highlight-muted,var(--mimi-muted-foreground)))]"
                  >{{ row.option.hint }}</span
                >
              }
              @if (!multi() && isSelected(row.key)) {
                <svg
                  aria-hidden="true"
                  data-slot="check"
                  class="size-[var(--mimi-list-icon,1rem)] shrink-0 [display:var(--mimi-list-check,block)] forced-colors:block"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  [attr.viewBox]="icon.viewBox"
                >
                  <path [attr.d]="icon.check" />
                </svg>
              }
            </div>
          }
        </div>
      }
      @if (createLabel(); as create) {
        <div
          ngOption
          data-slot="create"
          [id]="optionId(createKey)"
          [value]="createKey"
          [label]="create"
          [class]="createClasses()"
          [attr.data-key]="createKey"
        >
          <svg
            aria-hidden="true"
            class="size-[var(--mimi-list-icon,1rem)] shrink-0"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            [attr.viewBox]="icon.viewBox"
          >
            <path [attr.d]="icon.plus" />
          </svg>
          <span class="min-w-0 flex-1 truncate">{{ create }}</span>
        </div>
      }
    </div>
    @if (loading()) {
      <div aria-hidden="true" data-slot="loading" class="flex flex-col gap-2 p-2">
        <span class="flex items-center gap-2 px-1 py-0.5 text-[0.8125rem] text-muted-foreground">
          <svg
            class="size-3.5 shrink-0 animate-[mimi-spin_0.8s_linear_infinite]"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            [attr.viewBox]="icon.viewBox"
          >
            <path [attr.d]="icon.spinner" />
          </svg>
          {{ loadingText() }}
        </span>
        <div [class]="skeletonClasses"></div>
        <div class="w-[72%]" [class]="skeletonClasses"></div>
      </div>
    }
    <div
      role="status"
      data-slot="status"
      [attr.aria-busy]="typing() || null"
      [class]="empty() ? 'flex flex-col items-center gap-1 px-3 py-[18px] text-center' : 'sr-only'"
    >
      @if (empty()) {
        <svg
          aria-hidden="true"
          class="size-5 text-muted-foreground"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          [attr.viewBox]="icon.viewBox"
        >
          <path d="m13.5 8.5-5 5" />
          <path d="m8.5 8.5 5 5" />
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.3-4.3" />
        </svg>
        <span class="text-sm font-semibold">{{ emptyTitle() }}</span>
        @if (emptyText()) {
          <span class="text-[0.8125rem] text-muted-foreground">{{ emptyText() }}</span>
        }
      } @else {
        {{ status() }}
      }
    </div>
  `,
  host: { style: 'display: contents' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MimiOptionList {
  readonly sections = input.required<MimiListSection[]>();
  /** Claves elegidas (una en simple; varias con `multi`). */
  readonly selectedKeys = input<readonly string[]>([]);
  readonly multi = input(false, { transform: booleanAttribute });
  /** Lo escrito: resalta la coincidencia. */
  readonly query = input('');
  readonly loading = input(false, { transform: booleanAttribute });
  /** Texto de «cargando» (visible). Los lectores reciben `aria-busy` y el `status`. */
  readonly loadingText = input('');
  /** Título y texto de «sin resultados». Sin título, la lista vacía no muestra nada. */
  readonly emptyTitle = input('');
  readonly emptyText = input('');
  /** Texto de la región `status` cuando hay resultados (por ejemplo, «3 resultados»). */
  readonly status = input('');
  /** Con texto, agrega al final la fila «Crear» (clave `MIMI_LIST_CREATE_KEY`). */
  readonly createLabel = input<string | null>(null);
  readonly optionTemplate = input<TemplateRef<MimiListOptionContext> | null>(null);
  readonly listId = input.required<string>();
  readonly label = input('');
  /** Id del elemento que nombra la lista (gana sobre `label`): el `aria-labelledby` de Select. */
  readonly labelledBy = input<string | null | undefined>(null);
  /** Clases de la lista y de cada opción (literales, del componente que la usa). */
  readonly listClass = input('');
  readonly optionClass = input('');
  /** La píldora de la lista (`utils/list-pill`). Con `null`, cada opción pinta su fondo. */
  readonly pill = input<MimiListPillMode | null>(null);
  /**
   * La lista recibe el foco y elige con Enter y Espacio (sin combobox: dentro de un
   * `mimiOptionListStandalone`).
   */
  readonly standalone = input(false, { transform: booleanAttribute });
  /** Se eligió una opción habilitada (o «Crear»): con el puntero o, en `standalone`, el teclado. */
  readonly pick = output<string>();

  private readonly listbox = viewChild.required<Listbox<string>>('listbox');
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  protected readonly icon = ICON;
  protected readonly createKey = MIMI_LIST_CREATE_KEY;
  protected readonly groupLabelClasses = GROUP_LABEL_CLASSES;
  protected readonly optionClasses = computed(() =>
    cn(
      // Con casillas, lo elegido lo dice la casilla.
      this.pill() && !this.multi() && listItemSelectedStyles,
      this.optionClass(),
      MIMI_ACTIVE_RING_CLASSES,
    ),
  );
  protected readonly createClasses = computed(() =>
    cn(this.optionClass(), CREATE_CLASSES, MIMI_ACTIVE_RING_CLASSES),
  );
  private readonly modality = inject(InputModalityDetector);
  /**
   * Cómo se recorre la lista: con el teclado (la última interacción fue una tecla) o con el
   * puntero (moverlo sobre una opción, un clic, un toque). Lo lee el anillo de la opción activa.
   */
  protected readonly nav = signal<'keyboard' | 'pointer'>(
    this.modality.mostRecentModality === 'keyboard' ? 'keyboard' : 'pointer',
  );
  protected readonly boxClasses = BOX_CLASSES;
  protected readonly boxCheckedClasses = BOX_CHECKED_CLASSES;
  protected readonly skeletonClasses = SKELETON_CLASSES;

  private readonly keys = computed(() => {
    const keys = this.sections().flatMap((section) => section.rows.map((row) => row.key));
    if (this.createLabel()) keys.push(MIMI_LIST_CREATE_KEY);
    return keys;
  });
  protected readonly empty = computed(
    () => !this.loading() && this.keys().length === 0 && !!this.emptyTitle(),
  );
  protected readonly listClasses = computed(() =>
    cn(
      'flex flex-col gap-px overflow-y-auto p-[var(--mimi-list-padding,0.25rem)] outline-none',
      this.pill() && listPillStyles,
      this.listClass(),
      { hidden: this.keys().length === 0 },
    ),
  );

  /** Cambia para volver a escribir el valor en el listbox (un arreglo nuevo cada vez). */
  private readonly version = signal(0);
  protected readonly paintedKeys = computed(() => {
    this.version();
    const keys = this.keys();
    return this.selectedKeys().filter((key) => keys.includes(key));
  });

  protected isSelected(key: string): boolean {
    return this.selectedKeys().includes(key);
  }

  /** El activo cambió con el puntero: no hace falta traerlo a la vista. */
  private byPointer = false;

  /**
   * La primera opción habilitada sigue activa mientras se escribe, hasta que el usuario mueva la
   * activa con el teclado o el puntero (rodeo `keepFirst` de Select). `last`, al abrir con Fin.
   */
  private readonly keep = signal<'first' | 'last' | null>(null);

  /** Se está escribiendo: el lector espera a que se pare para leer el resultado (F 6a.5). */
  protected readonly typing = signal(false);
  private readonly watchTyping = effect((onCleanup) => {
    if (!this.query()) {
      this.typing.set(false);
      return;
    }
    this.typing.set(true);
    const timer = setTimeout(() => this.typing.set(false), TYPING_DELAY);
    onCleanup(() => clearTimeout(timer));
  });

  constructor() {
    this.modality.modalityDetected
      .pipe(takeUntilDestroyed())
      .subscribe((modality) => this.nav.set(modality === 'keyboard' ? 'keyboard' : 'pointer'));
    afterRenderEffect({
      mixedReadWrite: () => {
        const keep = this.keep();
        if (!keep) return;
        const last = this.keys().length - 1;
        const listbox = this.listbox();
        listbox.activeDescendant();
        untracked(() => (keep === 'first' ? listbox.gotoFirst() : this.goto(last, -1)));
      },
    });
    afterRenderEffect({
      mixedReadWrite: () => {
        const listbox = this.listbox();
        if (!listbox.activeDescendant()) return;
        if (this.byPointer) this.byPointer = false;
        else listbox.scrollActiveItemIntoView();
      },
    });
  }

  protected optionId(key: string): string {
    return `${this.listId()}-${key}`;
  }

  protected resync(): void {
    this.version.update((version) => version + 1);
  }

  /** Clave de la opción activa (la del `aria-activedescendant`), o null. */
  activeKey(): string | null {
    const id = this.listbox().activeDescendant();
    return id ? id.slice(this.listId().length + 1) : null;
  }

  /** Activa la primera opción habilitada (al escribir). */
  gotoFirst(): void {
    this.keep.set('first');
  }

  /** Activa la última opción habilitada (al abrir con Fin). */
  gotoLast(): void {
    this.keep.set('last');
  }

  /**
   * Activa la opción `index` (o el extremo, si se pasa); si está deshabilitada, la siguiente
   * habilitada en el sentido `step` y, si no hay más, la más cercana del otro lado.
   */
  private goto(index: number, step: 1 | -1): void {
    const rows = this.sections().flatMap((section) => section.rows);
    const count = this.keys().length;
    const from = Math.max(0, Math.min(index, count - 1));
    // La fila «Crear» no está en `rows`: siempre se puede elegir.
    const seek = (by: number) => {
      let i = from;
      while (i >= 0 && i < count && rows[i]?.option.disabled) i += by;
      return i >= 0 && i < count ? i : -1;
    };
    const forward = seek(step);
    const target = forward >= 0 ? forward : seek(-step);
    if (target >= 0) this.listbox().gotoIndex(target);
  }

  private optionAt(event: Event): HTMLElement | null {
    return (event.target as Element | null)?.closest<HTMLElement>('[role="option"]') ?? null;
  }

  /** Última letra de la búsqueda por teclado: mientras dura, Espacio es parte del texto. */
  private typedAt = -Infinity;

  protected onKeydown(event: KeyboardEvent): void {
    this.keep.set(null);
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const { key } = event;
    // aria no las atiende: diez opciones, como el `<select>` nativo y la APG.
    if (key === 'PageDown' || key === 'PageUp') {
      event.preventDefault();
      const step = key === 'PageDown' ? 1 : -1;
      const active = this.activeKey();
      const index = active === null ? -1 : this.keys().indexOf(active);
      this.goto(index < 0 ? 0 : index + step * PAGE, step);
      return;
    }
    if (!this.standalone()) return;
    if (key === 'Enter' || (key === ' ' && event.timeStamp - this.typedAt > TYPEAHEAD_DELAY)) {
      const active = this.activeKey();
      const option =
        active === null ? null : this.host.querySelector(`[data-key="${active}"][role="option"]`);
      event.preventDefault();
      if (active !== null && option?.getAttribute('aria-disabled') !== 'true')
        this.pick.emit(active);
    } else if (key.length === 1) {
      this.typedAt = event.timeStamp;
    }
  }

  /** Rodeo: el listbox no avisa qué opción se eligió. Solo cuentan las habilitadas. */
  protected onClick(event: MouseEvent): void {
    const option = this.optionAt(event);
    const key = option?.dataset['key'];
    if (key !== undefined && option?.getAttribute('aria-disabled') !== 'true') this.pick.emit(key);
  }

  /** El puntero activa la opción, como en el diseño (aria solo la activa con el teclado). */
  protected onPointerMove(event: PointerEvent): void {
    const option = this.optionAt(event);
    const key = option?.dataset['key'];
    if (key === undefined || option?.dataset['active'] === 'true') return;
    if (option?.getAttribute('aria-disabled') === 'true') return;
    this.nav.set('pointer');
    this.byPointer = true;
    this.keep.set(null);
    this.listbox().gotoIndex(this.keys().indexOf(key));
  }
}
