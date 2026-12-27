import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  computed,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { MimiButton } from '@/components/ui/button';
import { MimiDialogImports } from '@/components/ui/dialog';
import {
  MIMI_DIALOG_TEXT,
  MIMI_DIALOG_TEXT_EN,
  MIMI_DIALOG_TEXT_ES,
} from '@/components/ui/dialog/dialog-texts';
import { MimiTextarea } from '@/components/ui/textarea';
import { MimiToggleGroupImports } from '@/components/ui/toggle-group';
import { CodeBlock } from '../../../../code/code-block';
import { SITE_PRESETS } from '../../../../core/site-preset.service';
import { changeCount } from './editor-controls';
import { type EditorTheme, newTheme } from './editor-model';
import { EditorState } from './editor-state';
import { injectEditorText, localText } from './editor-text';
import { cssCode, needsCommand, presetCode, readThemeCode, themeFonts } from './theme-code';

type Format = 'css' | 'preset';

/** El pie del panel: pegar un tema, restablecer y copiarlo. */
@Component({
  selector: 'app-editor-take',
  imports: [CodeBlock, MimiButton, MimiDialogImports, MimiTextarea, MimiToggleGroupImports],
  template: `
    @if (state.previous()) {
      <p class="flex items-center justify-between gap-2 text-[0.8125rem]">
        {{ t.replaced }}
        <button mimiBtn type="button" variant="soft" size="sm" (click)="undo()">
          {{ t.undo }}
        </button>
      </p>
    }
    <div class="flex flex-wrap gap-2">
      <button mimiBtn type="button" variant="outline" size="sm" (click)="openPaste()">
        {{ t.paste }}
      </button>
      <button
        #resetButton
        mimiBtn
        type="button"
        variant="outline"
        size="sm"
        [attr.aria-disabled]="changes() === 0 || null"
        [class.opacity-50]="changes() === 0"
        (click)="reset()"
      >
        {{ changes() ? t.resetCount(changes()) : t.reset }}
      </button>
      <button mimiBtn type="button" size="sm" class="ml-auto" (click)="copying.set(true)">
        {{ t.copy }}
      </button>
    </div>
    <p role="status" class="sr-only">{{ status() }}</p>

    <mimi-dialog [(open)]="copying" width="720px">
      <ng-template mimiDialogContent>
        <mimi-dialog-header>
          <h2 mimiDialogTitle>{{ t.takeTitle }}</h2>
          <p mimiDialogDescription>{{ t.takeText(baseName()) }}</p>
        </mimi-dialog-header>
        <mimi-dialog-body class="flex min-w-0 flex-col gap-4">
          @if (command(); as line) {
            <div class="flex flex-col gap-2">
              <p class="text-sm">{{ t.first(baseName()) }}</p>
              <app-code-block
                prompt="$"
                [code]="line"
                [label]="t.commandLabel"
                [copyLabel]="t.copyWhat(t.commandLabel)"
              />
            </div>
          }
          @if (fonts(); as packages) {
            <p class="text-sm">{{ t.fonts(packages) }}</p>
          }
          @if (changes() > 0) {
            <div class="flex flex-col gap-2">
              <mimi-toggle-group
                class="self-start"
                [aria-label]="t.format"
                [value]="format()"
                (valueChange)="format.set($any($event))"
              >
                <button mimiToggleGroupItem="css">CSS</button>
                <button mimiToggleGroupItem="preset">{{ t.preset }}</button>
              </mimi-toggle-group>
              <p class="text-sm text-muted-foreground">
                {{ format() === 'css' ? t.cssWhere : t.presetWhere }}
              </p>
              <app-code-block
                class="[&_pre]:max-h-[320px]"
                [attr.data-format]="format()"
                [lang]="format() === 'css' ? 'css' : 'typescript'"
                [code]="code()"
                [label]="format() === 'css' ? 'CSS' : t.preset"
                [copyLabel]="t.copyWhat(format() === 'css' ? 'CSS' : t.preset)"
              />
            </div>
          } @else {
            <p class="text-sm">{{ t.nothingToCopy(baseName()) }}</p>
          }
          <p class="text-sm text-muted-foreground">{{ t.share }}</p>
        </mimi-dialog-body>
      </ng-template>
    </mimi-dialog>

    <mimi-dialog [(open)]="pasting" width="560px">
      <ng-template mimiDialogContent>
        <mimi-dialog-header>
          <h2 mimiDialogTitle>{{ t.paste }}</h2>
          <p mimiDialogDescription>{{ t.pasteText }}</p>
        </mimi-dialog-header>
        <mimi-dialog-body class="flex flex-col gap-3">
          <label class="text-sm font-medium" for="editor-paste">{{ t.pasteLabel }}</label>
          <textarea
            #pasted
            mimiTextarea
            id="editor-paste"
            rows="8"
            spellcheck="false"
            autocomplete="off"
            class="max-h-[40vh] font-mono text-xs"
            placeholder="--mimi-primary: #0e7490;"
            aria-describedby="editor-paste-result"
            [showError]="!!result()?.failed"
          ></textarea>
          <div id="editor-paste-result" role="status" class="flex flex-col gap-1.5 text-sm">
            @if (result(); as done) {
              <p>{{ done.text }}</p>
              @if (done.unknown.length) {
                <p class="font-medium">{{ t.notUnderstood(done.unknown.length) }}</p>
                <ul class="max-h-40 list-disc overflow-y-auto pl-5 font-mono text-xs">
                  @for (line of done.unknown.slice(0, maxLines); track $index) {
                    <li class="break-all">{{ line }}</li>
                  }
                  @if (done.unknown.length > maxLines) {
                    <li>{{ t.andMore(done.unknown.length - maxLines) }}</li>
                  }
                </ul>
              }
            }
          </div>
        </mimi-dialog-body>
        <mimi-dialog-footer>
          <button mimiBtn type="button" variant="outline" mimiDialogClose>{{ t.close }}</button>
          <button mimiBtn type="button" (click)="applyPaste(pasted)">{{ t.apply }}</button>
        </mimi-dialog-footer>
      </ng-template>
    </mimi-dialog>
  `,
  providers: [localText(MIMI_DIALOG_TEXT, MIMI_DIALOG_TEXT_EN, MIMI_DIALOG_TEXT_ES)],
  host: { class: 'flex flex-col gap-2' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EditorTake {
  protected readonly state = inject(EditorState);
  protected readonly t = injectEditorText();
  protected readonly copying = signal(false);
  protected readonly pasting = signal(false);
  protected readonly format = signal<Format>('css');
  protected readonly status = signal('');
  private readonly resetButton = viewChild.required<string, ElementRef<HTMLButtonElement>>(
    'resetButton',
    {
      read: ElementRef,
    },
  );

  protected readonly baseName = computed(
    () => SITE_PRESETS.find((theme) => theme.id === this.state.theme().base)!.name,
  );
  protected readonly changes = computed(() => changeCount(this.state.theme()));

  /** Lo que hay que hacer antes de pegar el código. */
  protected readonly command = computed(() => {
    const { base } = this.state.theme();
    return needsCommand(base) ? `ng g mimi-theme ${base}` : null;
  });
  protected readonly fonts = computed(() => {
    const base = this.state.base();
    return base ? themeFonts(this.state.theme(), base).join(', ') : '';
  });
  protected readonly code = computed(() => {
    const [theme, base] = [this.state.theme(), this.state.base()];
    if (!base) return '';
    return this.format() === 'css'
      ? cssCode(theme, base, this.t.code)
      : presetCode(theme, base, this.t.code);
  });

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private timer: ReturnType<typeof setTimeout> | undefined;
  /** El reemplazo que ya se contó con su propio mensaje. */
  private told: EditorTheme | null = null;

  constructor() {
    // «Sorpréndeme», otro punto de partida o la dirección: se dice que hay algo que recuperar.
    effect(() => {
      const previous = this.state.previous();
      if (previous && previous !== this.told) this.say(`${this.t.replaced} ${this.t.canUndo}`);
    });
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  /**
   * Un mensaje para los lectores de pantalla. Primero se vacía, para que uno igual al anterior se
   * oiga; y con un diálogo abierto espera a que se cierre: mientras tanto, la página no se lee.
   */
  private say(text: string): void {
    clearTimeout(this.timer);
    this.status.set('');
    const wait = (tries: number) => {
      this.timer = setTimeout(() => {
        if (tries > 0 && this.host.closest('[aria-hidden="true"]')) wait(tries - 1);
        else this.status.set(text);
      }, 120);
    };
    wait(20);
  }

  private replace(theme: EditorTheme): void {
    this.state.replace(theme);
    this.told = this.state.previous();
  }

  protected reset(): void {
    if (this.changes() === 0) return;
    this.replace(newTheme(this.state.theme().base));
    this.say(this.t.wasReset(this.baseName()));
  }

  protected undo(): void {
    this.state.undo();
    this.say(this.t.wasUndone);
    // El botón que tenía el foco desaparece.
    this.resetButton().nativeElement.focus();
  }

  /** Las líneas que no se entendieron: con más, la lista no ayuda. */
  protected readonly maxLines = 50;
  protected readonly result = signal<{
    text: string;
    unknown: readonly string[];
    failed?: boolean;
  } | null>(null);
  protected openPaste(): void {
    this.result.set(null);
    this.pasting.set(true);
  }

  protected applyPaste(field: HTMLTextAreaElement): void {
    const themes = this.state.themes();
    if (!themes) return;
    const pasted = readThemeCode(field.value, this.state.theme(), themes);
    if (!pasted || (pasted.read === 0 && pasted.unknown.length > 0)) {
      this.result.set({ text: this.t.nothingRead, unknown: pasted?.unknown ?? [], failed: true });
      field.focus();
      return;
    }
    this.replace(pasted.theme);
    const done = this.t.wasPasted(this.baseName(), pasted.read);
    if (pasted.unknown.length > 0) {
      this.result.set({ text: done, unknown: pasted.unknown });
      return;
    }
    this.pasting.set(false);
    this.say(done);
  }
}
