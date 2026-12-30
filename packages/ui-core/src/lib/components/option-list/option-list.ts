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
  viewChildren,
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

/**
 * Busca la fila de un valor (la primera, si se repite). Con la comparación por defecto, sin recorrer
 * la lista en cada valor: con muchas opciones y muchas elegidas, eso crecía con el producto.
 */
export function mimiRowFinder<T>(
  rows: readonly MimiListRow<T>[],
  compare: (a: T, b: T) => boolean,
): (value: T | null | undefined) => MimiListRow<T> | undefined {
  if (compare !== Object.is) {
    return (value) =>
      value == null ? undefined : rows.find((row) => compare(row.option.value, value));
  }
  const byValue = new Map<T, MimiListRow<T>>();
  for (const row of rows) if (!byValue.has(row.option.value)) byValue.set(row.option.value, row);
  return (value) => (value == null ? undefined : byValue.get(value));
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

/**
 * Con más opciones que estas, la lista se pinta por partes (0.13.0): el coste de aria crece con el
 * cuadrado de las opciones pintadas (1.000 tardaban más de un segundo en abrir).
 */
const LARGE = 150;
/** Las opciones de cada parte. Se pintan las que se ven, una más a cada lado y la de la activa. */
const PART_SIZE = 30;
/** El alto de una opción con su separación, hasta medir la primera. */
const ROW_HEIGHT = 35;

/** Un trozo de una sección. */
interface ListPart {
  /** Su lugar entre todas las partes, y el de su primera fila entre todas las opciones. */
  index: number;
  start: number;
  rows: MimiListRow[];
}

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
 *
 * Con más de `LARGE` opciones se pinta por partes: lo que no se ve es un hueco del mismo alto. aria
 * solo conoce lo pintado, así que la activa la lleva la lista (`current`), que atiende ella las
 * flechas, Inicio, Fin y las letras, siempre entre todas las opciones.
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
      (scroll)="measure()"
    >
      @for (section of views(); track section.id) {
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
          @for (part of section.parts; track $index) {
            @if (part.gap !== null) {
              <div
                role="presentation"
                data-part
                class="shrink-0"
                [style.height.px]="part.gap"
              ></div>
            } @else {
              @for (row of part.rows; track row.key) {
                <div
                  ngOption
                  [id]="optionId(row.key)"
                  [value]="row.key"
                  [label]="row.option.label"
                  [disabled]="!!row.option.disabled"
                  [class]="optionClasses()"
                  [attr.data-part]="large() && $first ? '' : null"
                  [attr.data-key]="row.key"
                  [attr.data-state]="isSelected(row.key) ? 'checked' : 'unchecked'"
                  [attr.aria-current]="row.option.current || null"
                  [attr.aria-setsize]="large() ? keys().length : null"
                  [attr.aria-posinset]="large() ? part.start + $index + 1 : null"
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
            }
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
          [attr.aria-setsize]="large() ? keys().length : null"
          [attr.aria-posinset]="large() ? keys().length : null"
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
            class="size-3.5 shrink-0 animate-[mimi-spin_0.8s_linear_infinite] motion-reduce:animate-none"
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
  private readonly list = viewChild.required('listbox', { read: ElementRef<HTMLElement> });
  /** Las opciones que ya están en el DOM: cambia después de pintar, no al decidir qué se pinta. */
  private readonly painted = viewChildren(Option);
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

  private readonly rows = computed(() => this.sections().flatMap((section) => section.rows));
  protected readonly keys = computed(() => {
    const keys = this.rows().map((row) => row.key);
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
    const painted = new Set(
      this.views().flatMap(({ parts }) =>
        parts.flatMap((part) => (part.gap === null ? part.rows.map((row) => row.key) : [])),
      ),
    );
    return this.selectedKeys().filter((key) => painted.has(key));
  });

  private readonly selectedSet = computed(() => new Set(this.selectedKeys()));

  protected isSelected(key: string): boolean {
    return this.selectedSet().has(key);
  }

  /** Se pinta por partes. */
  protected readonly large = computed(() => this.rows().length > LARGE);
  /** Las secciones en partes; en una lista corta, una sola por sección. */
  private readonly parts = computed(() => {
    const size = this.large() ? PART_SIZE : Infinity;
    let index = 0;
    let start = 0;
    return this.sections().map(({ id, label, rows }) => {
      const parts: ListPart[] = [];
      for (let i = 0; i < rows.length; i += size) {
        parts.push({ index: index++, start: start + i, rows: rows.slice(i, i + size) });
      }
      start += rows.length;
      return { id, label, parts };
    });
  });
  /** Las partes que se ven (la primera y la última), o `null` si aún no se midió. */
  private readonly inView = signal<{ from: number; to: number } | null>(null, {
    equal: (a, b) => a?.from === b?.from && a?.to === b?.to,
  });
  private readonly rowHeight = signal<number | null>(null);
  /** El alto de las partes que ya se pintaron. */
  private readonly heights = new WeakMap<MimiListRow[], number>();

  /** La opción a la que fue el usuario. La activa de verdad es `current` (o la de aria, en corto). */
  private readonly wanted = signal<string | null>(null);
  /**
   * La opción activa de una lista larga: a la que fue el usuario; si no está, la primera elegida o
   * la primera habilitada (como aria).
   */
  private readonly current = computed<string | null>(() => {
    if (!this.large()) return null;
    const keys = this.keys();
    const keep = this.keep();
    if (!keep) {
      const wanted = this.wanted();
      if (wanted !== null && keys.includes(wanted)) return wanted;
      const selected = this.selectedSet();
      const chosen =
        selected.size && this.rows().find((row) => selected.has(row.key) && !row.option.disabled);
      if (chosen) return chosen.key;
    }
    return keys[keep === 'last' ? this.seek(keys.length - 1, -1) : this.seek(0, 1)] ?? null;
  });
  private readonly currentPart = computed(() => {
    // «Crear» va después de todas: le toca la última parte. Sin activa, la primera.
    const at = this.keys().indexOf(this.current() ?? '');
    const parts = this.parts().flatMap((section) => section.parts);
    return Math.max(0, parts.filter((part) => part.start <= at).length - 1);
  });

  /** Lo que se pinta: cada parte con sus filas o, si no se ve, con el alto de su hueco (`gap`). */
  protected readonly views = computed(() => {
    const large = this.large();
    const current = this.currentPart();
    const { from, to } = this.inView() ?? { from: current, to: current };
    const rowHeight = this.rowHeight() ?? ROW_HEIGHT;
    const painted = ({ index }: ListPart) =>
      !large || Math.abs(index - current) <= 1 || (index >= from - 1 && index <= to + 1);
    return this.parts().map((section) => ({
      ...section,
      parts: section.parts.map((part) => ({
        ...part,
        gap: painted(part)
          ? null
          : (this.heights.get(part.rows) ?? part.rows.length * rowHeight - 1),
      })),
    }));
  });

  /** El activo cambió con el puntero: no hace falta traerlo a la vista. */
  private byPointer = false;

  /**
   * La primera opción habilitada sigue activa mientras se escribe, hasta que el usuario mueva la
   * activa con el teclado o el puntero. `last`, al abrir con Fin.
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
        if (!keep || this.large()) return;
        const last = this.keys().length - 1;
        const listbox = this.listbox();
        listbox.activeDescendant();
        untracked(() => (keep === 'first' ? listbox.gotoFirst() : this.goto(last, -1)));
      },
    });
    afterRenderEffect({
      mixedReadWrite: () => {
        if (this.large()) return;
        const listbox = this.listbox();
        // Si la lista crece y pasa a pintarse por partes, sigue en la misma.
        const active = this.activeKey();
        this.wanted.set(active);
        if (active === null) return;
        if (this.byPointer) this.byPointer = false;
        else listbox.scrollActiveItemIntoView();
      },
    });
    // En una lista larga, aria sigue a `current` en cuanto su opción está pintada. La tecla puede
    // llegar entre dos pintados (aria la reenvía desde el campo): por eso también mira `painted`.
    let shown = '';
    afterRenderEffect({
      mixedReadWrite: () => {
        this.views();
        const current = this.current();
        const place = `${current} ${this.rowHeight()}`;
        if (current === null) return;
        this.painted();
        const listbox = this.listbox();
        const id = this.optionId(current);
        const active = listbox.activeDescendant();
        const options = this.host.querySelectorAll('[role="option"]');
        const index = Array.from(options).findIndex((option) => option.id === id);
        if (index < 0) return;
        if (active !== id) untracked(() => listbox.gotoIndex(index));
        // Solo al cambiar de opción: con la rueda se puede ir lejos de la activa.
        if (place === shown) return;
        shown = place;
        if (this.byPointer) this.byPointer = false;
        else listbox.scrollActiveItemIntoView();
      },
    });
    afterRenderEffect({
      read: () => {
        this.views();
        if (this.large()) this.painted();
        untracked(() => this.measure());
      },
    });
    const stop = inject(Renderer2).listen(
      this.host,
      'keydown',
      (event: KeyboardEvent) => this.onLargeKeydown(event),
      { capture: true },
    );
    inject(DestroyRef).onDestroy(stop);
  }

  /** En una lista larga: qué partes se ven y cuánto miden las pintadas. */
  protected measure(): void {
    if (!this.large()) return;
    const list = this.list().nativeElement;
    if (!list.clientHeight) return;
    const option = (row: MimiListRow) =>
      this.host.querySelector<HTMLElement>(`[id="${this.optionId(row.key)}"]`);
    for (const { rows, gap } of this.views().flatMap((section) => section.parts)) {
      if (gap !== null || this.heights.has(rows)) continue;
      const first = option(rows[0]);
      const last = option(rows[rows.length - 1]);
      if (!first || !last) continue;
      // Medidas de maqueta: la escala con la que entra el panel no las cambia.
      const height = last.offsetTop + last.offsetHeight - first.offsetTop;
      this.heights.set(rows, height);
      if (this.rowHeight() === null) this.rowHeight.set((height + 1) / rows.length);
    }
    const { top, bottom } = list.getBoundingClientRect();
    const parts = this.host.querySelectorAll('[data-part]');
    let from = 0;
    let to = 0;
    for (let i = 0; i < parts.length; i++) {
      const start = parts[i].getBoundingClientRect().top;
      if (start >= bottom) break;
      if (start <= top) from = i;
      to = i;
    }
    this.inView.set({ from, to });
  }

  protected optionId(key: string): string {
    return `${this.listId()}-${key}`;
  }

  protected resync(): void {
    this.version.update((version) => version + 1);
  }

  /** Clave de la opción activa (la del `aria-activedescendant`), o null. */
  activeKey(): string | null {
    if (this.large()) return this.current();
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
    const from = Math.max(0, Math.min(index, this.keys().length - 1));
    const forward = this.seek(from, step);
    this.activate(forward >= 0 ? forward : this.seek(from, -step));
  }

  /** La primera opción habilitada desde `index` en el sentido `step`, o -1. */
  private seek(index: number, step: number): number {
    const rows = this.rows();
    const count = this.keys().length;
    let i = index;
    // La fila «Crear» no está en `rows`: siempre se puede elegir.
    while (i >= 0 && i < count && rows[i]?.option.disabled) i += step;
    return i >= 0 && i < count ? i : -1;
  }

  private activate(index: number): void {
    if (index < 0) return;
    if (this.large()) this.wanted.set(this.keys()[index]);
    else this.listbox().gotoIndex(index);
  }

  /** El usuario se mueve por la lista: la activa deja de ser siempre la primera (o la última). */
  private release(): void {
    if (!this.keep()) return;
    this.wanted.set(this.current());
    this.keep.set(null);
  }

  private optionAt(event: Event): HTMLElement | null {
    return (event.target as Element | null)?.closest<HTMLElement>('[role="option"]') ?? null;
  }

  /** Última letra de la búsqueda por teclado: mientras dura, Espacio es parte del texto. */
  private typedAt = -Infinity;
  /** Lo escrito en esa búsqueda y desde dónde se busca (solo en una lista larga). */
  private typed = '';
  private typedFrom = -1;

  /**
   * En una lista larga, las teclas que mueven la activa: aria las atendería solo entre lo pintado,
   * así que se paran antes. Hace lo mismo que él: las flechas dan la vuelta y saltan las
   * deshabilitadas, y las letras buscan el comienzo de la etiqueta desde la activa.
   */
  private onLargeKeydown(event: KeyboardEvent): void {
    if (!this.large() || event.altKey || event.ctrlKey || event.metaKey) return;
    const { key } = event;
    const last = this.keys().length - 1;
    if (key === 'ArrowDown' || key === 'ArrowUp') {
      const step = key === 'ArrowDown' ? 1 : -1;
      const active = this.current();
      const index = active === null ? -1 : this.keys().indexOf(active);
      const next = this.seek(index + step, step);
      this.release();
      this.activate(next >= 0 ? next : this.seek(step > 0 ? 0 : last, step));
    } else if (key === 'Home' || key === 'End') {
      this.release();
      this.activate(key === 'Home' ? this.seek(0, 1) : this.seek(last, -1));
    } else if (key.length !== 1 || !this.typeahead(key, event.timeStamp)) {
      return;
    }
    event.preventDefault();
    event.stopPropagation();
  }

  /** `false` si la tecla no es parte de una búsqueda (Espacio sin nada escrito). */
  private typeahead(char: string, at: number): boolean {
    if (at - this.typedAt > TYPEAHEAD_DELAY) {
      if (char === ' ') return false;
      this.typed = '';
      this.typedFrom = this.keys().indexOf(this.current() ?? '');
    }
    this.typedAt = at;
    this.typed += char.toLowerCase();
    this.release();
    const rows = this.rows();
    for (let i = 1; i <= rows.length; i++) {
      const index = (this.typedFrom + i) % rows.length;
      const { label, disabled } = rows[index].option;
      if (disabled || !label.toLowerCase().startsWith(this.typed)) continue;
      this.activate(index);
      break;
    }
    return true;
  }

  protected onKeydown(event: KeyboardEvent): void {
    this.release();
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
    this.activate(this.keys().indexOf(key));
  }
}
