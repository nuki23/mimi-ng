import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MimiButton } from '@/components/ui/button';
import { MimiCard } from '@/components/ui/card';
import { SITE_LOCALE } from '../../i18n/locale';

const TEXT = {
  es: {
    cancel: 'Cancelar',
    save: 'Guardar',
    good: 'Bien:',
    bad: 'Mal:',
    items: [
      { kind: 'one', ok: true, text: 'Un botón principal por vista' },
      { kind: 'two', ok: false, text: 'Dos que compiten' },
      { kind: 'sheet', ok: true, text: 'En el teléfono, hoja inferior' },
      { kind: 'stack', ok: false, text: 'Una ventana encima de otra' },
    ],
  },
  en: {
    cancel: 'Cancel',
    save: 'Save',
    good: 'Good:',
    bad: 'Bad:',
    items: [
      { kind: 'one', ok: true, text: 'One main button per view' },
      { kind: 'two', ok: false, text: 'Two that compete' },
      { kind: 'sheet', ok: true, text: 'On a phone, a bottom sheet' },
      { kind: 'stack', ok: false, text: 'One dialog on top of another' },
    ],
  },
};

/** «Buenas prácticas»: dos casos buenos y dos malos. Los dibujos son decorativos (`inert`). */
@Component({
  selector: 'app-practices-cards',
  imports: [MimiButton, MimiCard],
  template: `
    <ul class="grid grid-cols-2 gap-3">
      @for (item of t.items; track item.kind) {
        <li
          mimiCard
          class="flex flex-col gap-3 p-4 shadow-none [--mimi-light-edge-opacity:0] [--mimi-light-opacity:0]"
        >
          <div
            inert
            class="relative grid h-[72px] place-items-center overflow-hidden rounded-lg bg-background"
          >
            @switch (item.kind) {
              @case ('one') {
                <span class="flex gap-1.5">
                  <button mimiBtn type="button" variant="ghost" [class]="small">
                    {{ t.cancel }}
                  </button>
                  <button mimiBtn type="button" [class]="small">{{ t.save }}</button>
                </span>
              }
              @case ('two') {
                <span class="flex gap-1.5">
                  <button mimiBtn type="button" [class]="small">{{ t.cancel }}</button>
                  <button mimiBtn type="button" [class]="small">{{ t.save }}</button>
                </span>
              }
              @case ('sheet') {
                <span
                  class="absolute inset-x-0 bottom-0 h-[55%] rounded-t-[10px] border-t bg-card"
                ></span>
              }
              @case ('stack') {
                <span
                  class="absolute top-[12%] left-[18%] size-1/2 rounded-[6px] border bg-card opacity-60"
                ></span>
                <span
                  class="absolute top-[34%] left-[32%] size-1/2 rounded-[6px] border bg-card"
                ></span>
              }
            }
          </div>
          <p class="flex gap-1.5 text-[13px] leading-snug">
            <span
              aria-hidden="true"
              class="font-bold"
              [class.text-success-soft-foreground]="item.ok"
              [class.text-destructive]="!item.ok"
              >{{ item.ok ? '✓' : '✕' }}</span
            >
            <span
              ><span class="sr-only">{{ item.ok ? t.good : t.bad }} </span>{{ item.text }}</span
            >
          </p>
        </li>
      }
    </ul>
  `,
  host: { class: 'block' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PracticesCards {
  protected readonly t = TEXT[inject(SITE_LOCALE)];
  /** Los botones del dibujo, más bajos que `sm` (diseño: 26 px). */
  protected readonly small = 'h-[26px] px-2.5 text-[11.5px]';
}
