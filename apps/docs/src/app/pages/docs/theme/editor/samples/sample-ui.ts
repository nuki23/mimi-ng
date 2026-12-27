import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { MimiCardImports } from '@/components/ui/card';
import { injectMimiToast } from '@/components/ui/toast';
import { SITE_LOCALE } from '../../../../../i18n/locale';
import { EditorState } from '../editor-state';

/** Una tarjeta del lienzo: el título, los componentes de verdad y, abajo, cuáles son. */
@Component({
  selector: 'app-sample',
  imports: [MimiCardImports],
  template: `
    <section mimiCard class="flex h-full flex-col" [attr.aria-label]="label() || heading()">
      @if (heading()) {
        <header mimiCardHeader>
          <h3 mimiCardTitle class="text-base">{{ heading() }}</h3>
          @if (text()) {
            <p mimiCardDescription>{{ text() }}</p>
          }
        </header>
      }
      <div mimiCardContent class="flex flex-1 flex-col gap-4">
        <ng-content />
        <p
          class="mt-auto border-t-[length:var(--mimi-border-width,1px)] pt-3 font-mono text-[0.6875rem] text-muted-foreground"
        >
          {{ uses() }}
        </p>
      </div>
    </section>
  `,
  host: { class: 'block min-w-0' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Sample {
  readonly heading = input('');
  readonly text = input('');
  /** El nombre de la tarjeta si no lleva título. */
  readonly label = input('');
  /** Los componentes de Mimi que usa. */
  readonly uses = input.required<string>();
}

/** Los trazos de Lucide (ISC) de los ejemplos: `@lucide/angular` pesa 312 kB en un solo archivo. */
const ICONS = {
  copy: 'M9 9h11v11H9zM5 15V5a2 2 0 0 1 2-2h10',
  info: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 16v-4M12 8h.01',
  trash: 'M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14',
  share: 'M4 12v8h16v-8M12 3v13M7 8l5-5 5 5',
  archive: 'M3 4h18v4H3zM5 8v12h14V8M10 12h4',
  more: 'M5 12h.01M12 12h.01M19 12h.01',
  reload: 'M21 12a9 9 0 1 1-3-6.7L21 8M21 3v5h-5',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  back: 'M19 12H5m6-6-6 6 6 6',
  forward: 'M5 12h14m-6-6 6 6-6 6',
  check: 'm5 12 5 5 9-9',
  down: 'm6 9 6 6 6-6',
  next: 'm9 6 6 6-6 6',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zm9 2-3.5-3.5',
  settings: 'M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M14 4v4M8 10v4M16 16v4',
  alert: 'M12 3 2 20h20zM12 10v4M12 17h.01',
  mail: 'M3 5h18v14H3zM3 7l9 6 9-6',
  cloud: 'M7 18a5 5 0 1 1 1-9.9A6 6 0 0 1 19.5 10 4 4 0 0 1 19 18M12 12v4M12 19h.01',
  edit: 'M4 20h4L20 8l-4-4L4 16z',
} as const;
export type SampleIconName = keyof typeof ICONS;

@Component({
  selector: 'svg[sampleIcon]',
  template: '<svg:path [attr.d]="path()" />',
  host: {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    'stroke-width': '2',
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
    'aria-hidden': 'true',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SampleIcon {
  readonly name = input.required<SampleIconName>({ alias: 'sampleIcon' });
  protected readonly path = computed(() => ICONS[this.name()]);
}

export type SampleTone = 'info' | 'success' | 'warning' | 'danger';
const ALERT_TONES: Readonly<Record<SampleTone, string>> = {
  info: 'border-info/35 bg-info-soft text-info-soft-foreground',
  success: 'border-success/35 bg-success-soft text-success-soft-foreground',
  warning: 'border-warning/35 bg-warning-soft text-warning-soft-foreground',
  danger: 'border-destructive/35 bg-destructive-soft text-destructive-soft-foreground',
};
const ALERT_ICONS: Readonly<Record<SampleTone, SampleIconName>> = {
  info: 'info',
  success: 'check',
  warning: 'alert',
  danger: 'info',
};

/** Un aviso con los tonos del tema (Mimi no tiene un componente de alerta). */
@Component({
  selector: 'app-sample-alert',
  imports: [SampleIcon],
  template: `
    <svg class="mt-0.5 size-4 shrink-0" [sampleIcon]="icon()"></svg>
    <span class="flex min-w-0 flex-col">
      @if (heading()) {
        <strong class="font-semibold">{{ heading() }}</strong>
      }
      <span>{{ text() }}</span>
    </span>
  `,
  host: { '[class]': 'classes()' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SampleAlert {
  readonly tone = input.required<SampleTone>();
  readonly heading = input('');
  readonly text = input.required<string>();
  protected readonly icon = computed(() => ALERT_ICONS[this.tone()]);
  protected readonly classes = computed(
    () =>
      `flex gap-2.5 rounded-[var(--mimi-radius)] border-[length:var(--mimi-border-width,1px)] p-3 text-sm ${ALERT_TONES[this.tone()]}`,
  );
}

/** Los textos de una página de ejemplos en el idioma del sitio. */
export const injectSampleText = <T>(texts: { es: T; en: T }): T => texts[inject(SITE_LOCALE)];

/** `toast()` con el tema del lienzo: la pila de toasts es una para todo el sitio. */
export function injectSampleToast(): ReturnType<typeof injectMimiToast> {
  const toast = injectMimiToast();
  const state = inject(EditorState);
  const painted =
    <A extends unknown[]>(show: (...args: A) => string) =>
    (...args: A) => {
      const id = show(...args);
      state.toastsShown(() => toast.dismiss());
      return id;
    };
  return Object.assign(painted(toast), {
    ...toast,
    success: painted(toast.success),
    info: painted(toast.info),
    warning: painted(toast.warning),
    error: painted(toast.error),
  });
}
