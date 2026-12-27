import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { MimiAvatarImports } from '@/components/ui/avatar';
import { MimiBadge } from '@/components/ui/badge';
import { MimiButton } from '@/components/ui/button';
import { MimiCardImports } from '@/components/ui/card';
import { MimiChip } from '@/components/ui/chip';
import { MimiSeparator } from '@/components/ui/separator';
import { MimiTreeImports } from '@/components/ui/tree';
import { SITE_PRESETS } from '../../../../../core/site-preset.service';
import { fontName } from '../editor-controls';
import { EditorState } from '../editor-state';
import { injectEditorText } from '../editor-text';
import { COMPONENTS_TEXT } from './components.text';
import { Sample, injectSampleText } from './sample-ui';

/** Los colores de la tarjeta de la paleta, con el nombre de su variable. */
const PALETTE = [
  'background',
  'foreground',
  'primary',
  'secondary',
  'muted',
  'accent',
  'border',
  'ring',
  'success',
  'warning',
  'info',
  'destructive',
] as const;

/** «Componentes», columna 1: la paleta, los efectos, la tipografía y las piezas más básicas. */
@Component({
  selector: 'app-components-1',
  imports: [
    MimiAvatarImports,
    MimiBadge,
    MimiButton,
    MimiCardImports,
    MimiChip,
    MimiSeparator,
    MimiTreeImports,
    Sample,
  ],
  template: `
    <app-sample
      [heading]="t.palette(themeName(), textFont())"
      [text]="t.paletteText(modeName())"
      [uses]="t.paletteUses"
    >
      <ul class="grid grid-cols-4 gap-2">
        @for (color of palette; track color) {
          <li class="flex min-w-0 flex-col gap-1">
            <span
              class="h-10 forced-color-adjust-none rounded-[var(--mimi-radius-sm)] border-[length:var(--mimi-border-width,1px)]"
              [style.background]="'var(--mimi-' + color + ')'"
            ></span>
            <span class="truncate font-mono text-[0.625rem] text-muted-foreground">{{
              color
            }}</span>
          </li>
        }
      </ul>
    </app-sample>

    <app-sample [heading]="t.effects" [text]="t.effectsText" [uses]="t.effectsUses">
      <div class="flex flex-wrap gap-2">
        <button mimiBtn type="button">{{ t.save }}</button>
        <button mimiBtn type="button" variant="outline">{{ t.cancel }}</button>
      </div>
      <mimi-tree [aria-label]="t.effectsList" [nodes]="views" [(value)]="view" />
    </app-sample>

    <app-sample [heading]="t.typography" [uses]="t.fonts(headingFont(), textFont())">
      <p mimiCardTitle class="text-2xl leading-tight">{{ t.typographyTitle }}</p>
      <p class="text-sm text-muted-foreground">{{ t.typographyText }}</p>
      <code
        class="self-start rounded-[var(--mimi-radius-sm)] bg-muted px-2 py-1 font-mono text-[0.8125rem]"
        >ng g mimi button</code
      >
    </app-sample>

    <app-sample heading="Button" uses="Button">
      <div class="flex flex-wrap gap-2">
        <button mimiBtn type="button">{{ t.save }}</button>
        <button mimiBtn type="button" variant="soft">{{ t.secondary }}</button>
        <button mimiBtn type="button" variant="outline">{{ t.outline }}</button>
        <button mimiBtn type="button" variant="ghost">{{ t.ghost }}</button>
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <button mimiBtn type="button" size="sm">{{ t.small }}</button>
        <button mimiBtn type="button" size="md">{{ t.medium }}</button>
        <button mimiBtn type="button" size="lg">{{ t.large }}</button>
      </div>
      <div [class]="row">
        <span [class]="state">{{ t.focus }}</span>
        <button mimiBtn type="button" data-force="focus">{{ t.save }}</button>
      </div>
      <div [class]="row">
        <span [class]="state">{{ t.disabled }}</span>
        <button mimiBtn type="button" disabled>{{ t.save }}</button>
        <button mimiBtn type="button" variant="outline" disabled>{{ t.cancel }}</button>
      </div>
      <div [class]="row">
        <span [class]="state">{{ t.loading }}</span>
        <button mimiBtn type="button" loading>{{ t.saving }}</button>
      </div>
      <div [class]="row">
        <span [class]="state">{{ t.danger }}</span>
        <button mimiBtn type="button" tone="danger">{{ t.delete }}</button>
        <button mimiBtn type="button" tone="danger" variant="outline">{{ t.delete }}</button>
      </div>
    </app-sample>

    <app-sample [heading]="t.badges" uses="Badge · Chip · Avatar">
      <div class="flex flex-wrap gap-2">
        <span mimiBadge>{{ t.new }}</span>
        <span mimiBadge tone="secondary">{{ t.draft }}</span>
        <span mimiBadge variant="outline">{{ t.outline }}</span>
      </div>
      <div class="flex flex-wrap gap-2">
        <span mimiBadge variant="soft" tone="success">{{ t.paid }}</span>
        <span mimiBadge variant="soft" tone="warning">{{ t.pending }}</span>
        <span mimiBadge variant="soft" tone="danger">{{ t.overdue }}</span>
      </div>
      <div class="flex flex-wrap gap-2">
        @if (angular()) {
          <mimi-chip removable label="Angular" (remove)="angular.set(false)">Angular</mimi-chip>
        }
        <mimi-chip>Tailwind</mimi-chip>
        <mimi-chip>Signals</mimi-chip>
        <mimi-chip invalid>{{ t.archived }}</mimi-chip>
      </div>
      <div class="flex -space-x-2">
        <mimi-avatar
          ><mimi-avatar-fallback label="Laura Martínez">LM</mimi-avatar-fallback></mimi-avatar
        >
        <mimi-avatar
          ><mimi-avatar-fallback label="Diego Ruiz">DR</mimi-avatar-fallback></mimi-avatar
        >
        <mimi-avatar
          ><mimi-avatar-fallback [label]="t.morePeople">+4</mimi-avatar-fallback></mimi-avatar
        >
      </div>
    </app-sample>

    <app-sample heading="Card" uses="Card · Separator · Badge">
      <div mimiCard>
        <div mimiCardHeader>
          <div class="flex items-center justify-between gap-2">
            <h4 mimiCardTitle>{{ t.plan }}</h4>
            <span mimiBadge size="sm" variant="soft">{{ t.current }}</span>
          </div>
          <p mimiCardDescription>{{ t.planText }}</p>
        </div>
        <div mimiCardFooter class="flex flex-wrap justify-end gap-2">
          <button mimiBtn type="button" size="sm" variant="outline">{{ t.cancelPlan }}</button>
          <button mimiBtn type="button" size="sm">{{ t.change }}</button>
        </div>
      </div>
      <mimi-separator />
      <p class="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
        {{ t.shortcut }} <kbd [class]="kbd">Ctrl</kbd><kbd [class]="kbd">K</kbd> {{ t.toSearch }}
      </p>
    </app-sample>
  `,
  host: { class: 'flex min-w-0 flex-col gap-5 [&>:last-child]:flex-1' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Components1 {
  protected readonly t = injectSampleText(COMPONENTS_TEXT);
  private readonly editor = inject(EditorState);
  private readonly editorText = injectEditorText();

  protected readonly palette = PALETTE;
  protected readonly row = 'flex flex-wrap items-center gap-2';
  protected readonly state = 'w-24 shrink-0 text-xs text-muted-foreground';
  protected readonly kbd =
    'rounded-[var(--mimi-radius-sm)] border-[length:var(--mimi-border-width,1px)] bg-muted px-1.5 py-px font-mono text-[0.6875rem] text-foreground';

  protected readonly themeName = computed(
    () => SITE_PRESETS.find((theme) => theme.id === this.editor.theme().base)?.name ?? '',
  );
  protected readonly modeName = computed(() =>
    this.editorText.modes[this.editor.mode()].toLowerCase(),
  );
  protected readonly textFont = computed(() => fontName(this.editor.value('--mimi-font-sans')));
  protected readonly headingFont = computed(
    () => fontName(this.editor.value('--mimi-font-heading')) || this.textFont(),
  );

  protected readonly angular = signal(true);
  protected readonly views = [
    { id: 'edit', label: this.t.edit },
    { id: 'duplicate', label: this.t.duplicate },
    { id: 'share', label: this.t.share },
  ];
  protected readonly view = signal<string | null | string[]>('edit');
}
