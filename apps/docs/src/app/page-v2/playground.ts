import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';
import { MimiSelect } from '@/components/ui/select';
import { MimiSwitch } from '@/components/ui/switch';
import { MimiToggleGroupImports } from '@/components/ui/toggle-group';
import type { ApiRow, DocPlayground } from '../doc-page/doc-page.types';
import { injectSiteText, siteText } from '../i18n/site-text';

/** Un control del panel de «Uso»: opciones (un grupo de botones) o un booleano (un interruptor). */
export type PlaygroundControl =
  | {
      kind: 'options';
      name: string;
      label: string;
      options: readonly string[];
      initial: string | null;
      /**
       * Muchas opciones largas (más de 4 y más de 28 caracteres en total, como `tone` de Button):
       * un Select en vez de un Toggle Group, que tiene columnas iguales y no cabe en 390 px.
       */
      list: readonly { label: string; value: string }[] | null;
    }
  | { kind: 'boolean'; name: string; label: string; initial: boolean; model: boolean };

export type PlaygroundValues = Readonly<Record<string, string | boolean | null>>;

const LITERALS = /^\s*'[^']*'(\s*\|\s*'[^']*')*\s*$/;

/** La opción «Auto» del tamaño: la demo no recibe `size` y hereda el del contenedor. */
export const AUTO = 'auto';

/** El valor que recibe la demo: «Auto» y lo no elegido, nada (la entrada se queda sin valor). */
export function demoValue(
  value: string | boolean | null | undefined,
): string | boolean | undefined {
  return value === AUTO || value === null ? undefined : value;
}

/**
 * Los controles de una página, leídos de su API (D-3): `'a' | 'b'` da un grupo de opciones;
 * `boolean`, un interruptor. Una entrada que no se puede controlar (un `string` libre sin
 * `options`) es un error de la configuración: lo dice `validatePlayground`.
 */
export function playgroundControls(
  playground: DocPlayground | undefined,
  api: readonly ApiRow[],
  labels: Readonly<Record<string, string>> = siteText().playground.labels,
): PlaygroundControl[] {
  if (!playground) return [];
  return playground.inputs.flatMap((entry): PlaygroundControl[] => {
    const row = typeof entry === 'string' ? api.find((r) => r.name === entry) : entry;
    if (!row) return [];
    const label = labels[row.name] ?? row.name;
    if (/^boolean\b/.test(row.type)) {
      return [
        {
          kind: 'boolean',
          name: row.name,
          label,
          initial: /^\s*true\b/.test(row.default),
          model: row.type.includes('(model)'),
        },
      ];
    }
    const fromType = LITERALS.test(row.type)
      ? [...row.type.matchAll(/'([^']*)'/g)].map((m) => m[1])
      : [];
    const listed = playground.options?.[row.name] ?? fromType;
    if (!listed.length) return [];
    // `size` hereda el del contenedor (el sitio va en `sm`), aunque su fila de la API diga solo
    // `'md'`: su primera opción es «Auto», marcada al empezar, y el código no lleva `size`.
    const auto = row.name === 'size';
    const options = auto ? [AUTO, ...listed] : listed;
    // Solo un literal entero: «'md' (o el del contenedor…)» hereda, así que no hay valor inicial.
    const first = auto ? AUTO : (/^\s*'([^']*)'\s*$/.exec(row.default)?.[1] ?? null);
    return [
      {
        kind: 'options',
        name: row.name,
        label,
        options,
        initial: first !== null && options.includes(first) ? first : null,
        list:
          options.length > 4 && options.join('').length > 28
            ? options.map((o) => ({ label: o, value: o }))
            : null,
      },
    ];
  });
}

/** Lo que no cuadra en los controles de una página (lo comprueba `doc-pages.spec.ts`). */
export function validatePlayground(
  playground: DocPlayground,
  api: readonly ApiRow[],
  demoInputs: readonly string[],
): string[] {
  const errors: string[] = [];
  const controls = playgroundControls(playground, api);
  for (const entry of playground.inputs) {
    const name = typeof entry === 'string' ? entry : entry.name;
    if (!controls.some((c) => c.name === name)) errors.push(`«${name}» no se puede controlar`);
    if (!demoInputs.includes(name)) errors.push(`la demo no tiene la entrada «${name}»`);
    // Sin su etiqueta, el control muestra el nombre de la entrada en inglés («meter»).
    if (!siteText().playground.labels[name]) errors.push(`«${name}» no tiene etiqueta en site.ts`);
  }
  if (!playground.code.includes('{attrs}')) errors.push('el código no tiene «{attrs}»');
  return errors;
}

/** Los valores iniciales: los de la API, o los de `playground.values`. */
export function playgroundInitial(
  controls: readonly PlaygroundControl[],
  playground?: DocPlayground,
): PlaygroundValues {
  return Object.fromEntries(
    controls.map((c) => [c.name, playground?.values?.[c.name] ?? c.initial]),
  );
}

/**
 * El código con los atributos que no son los de por defecto: `variant="soft" disabled`. Van en
 * `{attrs}`, salvo los de una entrada con su propio lugar, `{attrs:<nombre>}` (el `disabled` de
 * Password va en el `<input>`, no en `<mimi-password>`).
 */
export function playgroundCode(
  playground: DocPlayground,
  controls: readonly PlaygroundControl[],
  values: PlaygroundValues,
): string {
  const attr = (c: PlaygroundControl): string[] => {
    const value = values[c.name];
    if (value === c.initial || value === null || value === undefined) return [];
    if (c.kind === 'boolean') {
      if (!value) return c.model ? [`[${c.name}]="false"`] : [];
      return c.model ? [`[${c.name}]="true"`] : [c.name];
    }
    return [`${c.name}="${value}"`];
  };
  const join = (attrs: string[]) => (attrs.length ? ` ${attrs.join(' ')}` : '');
  let code = playground.code;
  const shared: string[] = [];
  for (const c of controls) {
    const slot = `{attrs:${c.name}}`;
    if (code.includes(slot)) code = code.replace(slot, join(attr(c)));
    else shared.push(...attr(c));
  }
  return code.replace('{attrs}', join(shared));
}

/**
 * El panel de controles de «Uso» (D-3; `Button.dc.html`): una rejilla con un grupo de botones por
 * entrada con opciones (Toggle Group de Mimi; un Select si son muchas y largas, `list`) y los
 * booleanos juntos en «Estado» (Switch de Mimi).
 * Cada grupo se nombra con su etiqueta visible; el nombre de la entrada, en mono, al lado.
 */
@Component({
  selector: 'app-playground',
  imports: [MimiSelect, MimiSwitch, MimiToggleGroupImports],
  template: `
    <div
      data-slot="playground"
      role="group"
      [attr.aria-label]="text.panel"
      class="grid grid-cols-[repeat(auto-fit,minmax(13.75rem,1fr))] gap-4 border-t px-5 py-4"
    >
      @for (c of choices(); track c.name) {
        @if (c.kind === 'options') {
          <div class="flex min-w-0 flex-col gap-1.5">
            <span
              [id]="id() + '-' + c.name"
              class="flex justify-between gap-2 text-[0.75rem] text-muted-foreground"
              >{{ c.label }}<span class="font-mono" aria-hidden="true">{{ c.name }}</span></span
            >
            @if (c.list) {
              <mimi-select
                size="sm"
                class="font-mono"
                [attr.data-control]="c.name"
                [aria-labelledby]="id() + '-' + c.name"
                [aria-describedby]="values()[c.name] === auto ? id() + '-size-hint' : undefined"
                [options]="c.list"
                [placeholder]="text.none"
                [value]="text$(values()[c.name])"
                (valueChange)="pick(c, $event)"
              />
            } @else {
              <mimi-toggle-group
                size="sm"
                [attr.data-control]="c.name"
                [aria-labelledby]="id() + '-' + c.name"
                [aria-describedby]="values()[c.name] === auto ? id() + '-size-hint' : undefined"
                [value]="values()[c.name] ?? null"
                (valueChange)="pick(c, $event)"
              >
                @for (option of c.options; track option) {
                  <button [mimiToggleGroupItem]="option" [class.font-mono]="option !== auto">
                    {{ option === auto ? text.auto : option }}
                  </button>
                }
              </mimi-toggle-group>
            }
            <!-- La frase de «Auto», solo con «Auto» elegido (con lg, el código ya dice el tamaño). -->
            @if (values()[c.name] === auto) {
              <span [id]="id() + '-size-hint'" class="text-[0.75rem] text-muted-foreground">{{
                text.sizeHint
              }}</span>
            }
          </div>
        }
      }
      @if (booleans().length) {
        <div
          class="flex min-w-0 flex-col gap-1.5"
          role="group"
          [attr.aria-labelledby]="id() + '-state'"
        >
          <span [id]="id() + '-state'" class="text-[0.75rem] text-muted-foreground">{{
            text.state
          }}</span>
          <div class="flex flex-wrap gap-x-5 gap-y-2">
            @for (c of booleans(); track c.name) {
              <mimi-switch
                size="sm"
                [attr.data-control]="c.name"
                [checked]="!!values()[c.name]"
                (checkedChange)="set(c.name, $event)"
                >{{ c.label }}</mimi-switch
              >
            }
          </div>
        </div>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Playground {
  readonly controls = input.required<readonly PlaygroundControl[]>();
  readonly values = model.required<PlaygroundValues>();
  /** Prefijo de los `id` de las etiquetas. */
  readonly id = input.required<string>();

  protected readonly text = injectSiteText().playground;
  protected readonly auto = AUTO;

  protected choices(): readonly PlaygroundControl[] {
    return this.controls().filter((c) => c.kind === 'options');
  }

  protected booleans(): readonly PlaygroundControl[] {
    return this.controls().filter((c) => c.kind === 'boolean');
  }

  /** El valor de un control de opciones, para el Select. */
  protected text$(value: string | boolean | null | undefined): string | null {
    return typeof value === 'string' ? value : null;
  }

  /** El Toggle Group simple y el Select no dejan el control vacío: siempre llega un valor. */
  protected pick(control: PlaygroundControl, value: unknown): void {
    if (typeof value === 'string') this.set(control.name, value);
  }

  protected set(name: string, value: string | boolean | null): void {
    this.values.update((v) => ({ ...v, [name]: value }));
  }
}
