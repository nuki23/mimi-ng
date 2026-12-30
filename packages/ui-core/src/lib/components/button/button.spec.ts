import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MimiButton } from './button';
import type { MimiButtonSize, MimiButtonTone, MimiButtonVariant } from './button.variants';
import { mimiButtonVariants } from './button.variants';

// Los atajos de la 0.1.x se quitaron en la 0.8.0 (M.28): ya no son variantes.
// @ts-expect-error `destructive` es ahora `tone="danger"`.
const REMOVED_SHORTCUT: MimiButtonVariant = 'destructive';

@Component({
  imports: [MimiButton],
  template: `
    <button
      mimiBtn
      [variant]="variant()"
      [tone]="tone()"
      [size]="size()"
      [disabled]="disabled()"
      [loading]="loading()"
      [class]="extra()"
      (click)="clicks.set(clicks() + 1)"
    >
      <svg data-test="icon"></svg>
      Guardar
    </button>
    <a
      mimiBtn
      href="/destino"
      [disabled]="disabled()"
      [loading]="loading()"
      (click)="linkClicks.set(linkClicks() + 1)"
      >Ir</a
    >
  `,
})
class Host {
  readonly variant = signal<MimiButtonVariant>('solid');
  readonly tone = signal<MimiButtonTone | undefined>(undefined);
  readonly size = signal<MimiButtonSize>('md');
  readonly disabled = signal(false);
  readonly loading = signal(false);
  readonly extra = signal('');
  readonly clicks = signal(0);
  readonly linkClicks = signal(0);
}

/** Atributos que escribe el usuario: Button no los pisa cuando no los necesita. */
@Component({
  imports: [MimiButton],
  template: `
    <button data-test="static" mimiBtn aria-disabled="true" tabindex="-1" aria-busy="true">
      Fijos
    </button>
    <button
      data-test="bound"
      mimiBtn
      [attr.aria-disabled]="soft() ? 'true' : null"
      [attr.tabindex]="tab()"
      [attr.aria-busy]="busy() ? 'true' : null"
    >
      Enlazados
    </button>
    <a
      data-test="link"
      mimiBtn
      href="/destino"
      aria-disabled="true"
      tabindex="0"
      [disabled]="linkOff()"
      [loading]="linkLoading()"
      >Ir</a
    >
  `,
})
class UserAttrsHost {
  readonly soft = signal(true);
  readonly tab = signal<number | null>(-1);
  readonly busy = signal(true);
  readonly linkOff = signal(false);
  readonly linkLoading = signal(false);
}

/** Un formulario cuyo envío pone el botón en carga (R.33: no se envía dos veces). */
@Component({
  imports: [MimiButton],
  template: `
    <form (submit)="onSubmit($event)">
      <input name="q" />
      <button type="submit" mimiBtn [loading]="saving()">Guardar</button>
    </form>
  `,
})
class FormHost {
  readonly saving = signal(false);
  readonly submits = signal(0);
  onSubmit(event: Event) {
    event.preventDefault();
    this.submits.update((n) => n + 1);
    this.saving.set(true);
  }
}

describe('MimiButton', () => {
  async function setup() {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const host = fixture.componentInstance;
    const button = el.querySelector('button')!;
    const link = el.querySelector('a')!;
    const update = async (fn: () => void) => {
      fn();
      await fixture.whenStable();
    };
    return { host, button, link, update };
  }

  it('es el elemento nativo, con variante y tamaño por defecto', async () => {
    const { button } = await setup();
    expect(button.tagName).toBe('BUTTON');
    expect(button.dataset['variant']).toBe('solid');
    expect(button.dataset['tone']).toBe('primary');
    expect(button.dataset['size']).toBe('md');
    expect(button.classList).toContain('bg-[color:var(--mimi-primary-solid,var(--mimi-primary))]');
    expect(button.classList).toContain(
      '[--mimi-button-lit:var(--mimi-button-solid-shadow,var(--mimi-shadow-primary))]',
    );
    expect(button.classList).toContain(
      'shadow-[shadow:var(--mimi-button-pressed,var(--mimi-button-lit))]',
    );
    expect(button.classList).toContain(
      'h-[var(--mimi-button-h,var(--mimi-button-height,var(--mimi-control-height,2.5rem)))]',
    );
    expect(button.classList).toContain(
      'focus-visible:outline-[color:var(--mimi-button-focus-solid,var(--mimi-ring))]',
    );
    expect(button.classList).toContain(
      'active:not-aria-busy:scale-[var(--mimi-button-press-scale,var(--mimi-press-scale))]',
    );
    expect(button.hasAttribute('disabled')).toBe(false);
    expect(button.hasAttribute('aria-busy')).toBe(false);
  });

  // Una clase representativa de cada variante con cada tono (button.variants.ts, TONE_CLASSES).
  const EXPECTED: Record<MimiButtonVariant, Record<MimiButtonTone, string>> = {
    solid: {
      primary: 'bg-[color:var(--mimi-primary-solid,var(--mimi-primary))]',
      secondary: 'bg-[color:var(--mimi-soft-bg,var(--mimi-secondary))]',
      success: 'bg-[color:var(--mimi-success-solid,var(--mimi-success))]',
      warning: 'bg-[color:var(--mimi-warning-solid,var(--mimi-warning))]',
      info: 'bg-[color:var(--mimi-info-solid,var(--mimi-info))]',
      danger: 'bg-[color:var(--mimi-destructive-solid,var(--mimi-destructive))]',
    },
    soft: {
      primary: 'bg-[color:var(--mimi-soft-bg,var(--mimi-secondary))]',
      secondary: 'bg-[color:var(--mimi-soft-bg,var(--mimi-muted))]',
      success: 'bg-[color:var(--mimi-soft-bg,var(--mimi-success-soft))]',
      warning: 'bg-[color:var(--mimi-soft-bg,var(--mimi-warning-soft))]',
      info: 'bg-[color:var(--mimi-soft-bg,var(--mimi-info-soft))]',
      danger: 'bg-[color:var(--mimi-soft-bg,var(--mimi-destructive-soft))]',
    },
    outline: {
      primary: 'border-[color:var(--mimi-rim,var(--mimi-primary-border))]',
      secondary: 'border-[color:var(--mimi-rim,var(--mimi-border))]',
      success: 'border-success-border',
      warning: 'border-warning-border',
      info: 'border-info-border',
      danger: 'border-destructive-border',
    },
    ghost: {
      primary:
        'hover:not-disabled:not-aria-busy:bg-[color:var(--mimi-highlight-bg,var(--mimi-accent))]',
      secondary:
        'hover:not-disabled:not-aria-busy:bg-[color:var(--mimi-highlight-bg,var(--mimi-accent))]',
      success: 'hover:not-disabled:not-aria-busy:bg-success-soft',
      warning: 'hover:not-disabled:not-aria-busy:bg-warning-soft',
      info: 'hover:not-disabled:not-aria-busy:bg-info-soft',
      danger: 'hover:not-disabled:not-aria-busy:bg-destructive-soft',
    },
    link: {
      primary: 'text-[color:var(--mimi-primary-text,var(--mimi-selected-fg,var(--mimi-primary)))]',
      secondary: 'text-foreground',
      success: 'text-success-soft-foreground',
      warning: 'text-warning-soft-foreground',
      info: 'text-info-soft-foreground',
      danger: 'text-destructive-soft-foreground',
    },
  };
  const COMBOS = (Object.keys(EXPECTED) as MimiButtonVariant[]).flatMap((variant) =>
    (Object.keys(EXPECTED[variant]) as MimiButtonTone[]).map(
      (tone) => [variant, tone, EXPECTED[variant][tone]] as const,
    ),
  );

  it.each(COMBOS)('variante %s con tono %s', async (variant, tone, expected) => {
    const { host, button, update } = await setup();
    await update(() => {
      host.variant.set(variant);
      host.tone.set(tone);
    });
    expect(button.dataset['variant']).toBe(variant);
    expect(button.dataset['tone']).toBe(tone);
    expect(button.classList).toContain(expected);
  });

  it.each<[MimiButtonVariant, MimiButtonTone]>([
    ['solid', 'primary'],
    ['soft', 'primary'],
    ['outline', 'secondary'],
    ['ghost', 'secondary'],
    ['link', 'primary'],
  ])('sin tone, %s usa su tono natural (%s)', async (variant, tone) => {
    const { host, button, update } = await setup();
    await update(() => host.variant.set(variant));
    expect(button.dataset['tone']).toBe(tone);
  });

  it('outline y ghost sin tone son neutros', async () => {
    const { host, button, update } = await setup();
    await update(() => host.variant.set('outline'));
    for (const cls of [
      'border-[color:var(--mimi-rim,var(--mimi-border))]',
      'bg-[color:var(--mimi-button-outline-bg,var(--mimi-card))]',
      'text-foreground',
      '[--mimi-button-lit:var(--mimi-button-outline-shadow,var(--mimi-shadow-neutral))]',
      'hover:not-disabled:not-aria-busy:bg-[color:var(--mimi-highlight-bg,var(--mimi-accent))]',
      'active:not-aria-busy:ring-ring-soft',
    ]) {
      expect(button.classList).toContain(cls);
    }
    await update(() => host.variant.set('ghost'));
    for (const cls of [
      'bg-transparent',
      'text-foreground',
      'hover:not-disabled:not-aria-busy:bg-[color:var(--mimi-highlight-bg,var(--mimi-accent))]',
    ]) {
      expect(button.classList).toContain(cls);
    }
  });

  it('la luz: blanca en los sólidos de color, la del tema en los demás, y ninguna en link', async () => {
    const { host, button, update } = await setup();
    const WHITE = 'mimi-light-solid';
    expect(button.classList).toContain('mimi-light');
    expect(button.classList).toContain(WHITE);
    // El foco va por dentro: sobre el color, del color del texto.
    expect(button.classList).toContain(
      'focus-visible:outline-[color:var(--mimi-button-focus-solid,var(--mimi-ring))]',
    );
    await update(() => host.tone.set('secondary'));
    expect(button.classList).not.toContain(WHITE);
    await update(() => host.variant.set('link'));
    expect(button.classList).toContain('[--mimi-glow-strength:0]');
  });

  it('los atajos de la 0.1.x ya no existen: un valor así no tiene clases de color (M.28)', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const { host, button, update } = await setup();
    await update(() => host.variant.set(REMOVED_SHORTCUT));
    expect(button.dataset['variant']).toBe('destructive');
    expect(button.classList).not.toContain('bg-destructive');
    expect(warn).not.toHaveBeenCalled();
    warn.mockRestore();
  });

  it('la clase del usuario gana también a los colores del tono', async () => {
    const { host, button, update } = await setup();
    await update(() => {
      host.tone.set('success');
      host.extra.set('bg-info');
    });
    expect(button.classList).toContain('bg-info');
    expect(button.classList).not.toContain('bg-success');
  });

  it('el enlace usa el padding del diseño (4px)', async () => {
    const { host, button, update } = await setup();
    await update(() => host.variant.set('link'));
    expect(button.classList).toContain('px-1');
    expect(button.classList).not.toContain(
      'px-[var(--mimi-button-px-s,var(--mimi-button-px,1rem))]',
    );
  });

  it.each<[MimiButtonSize, string]>([
    // La escala vive en el tema (`[data-size]`): los tres tamaños de texto llevan las mismas clases.
    ['sm', 'h-[var(--mimi-button-h,var(--mimi-button-height,var(--mimi-control-height,2.5rem)))]'],
    ['md', 'h-[var(--mimi-button-h,var(--mimi-button-height,var(--mimi-control-height,2.5rem)))]'],
    ['lg', 'h-[var(--mimi-button-h,var(--mimi-button-height,var(--mimi-control-height,2.5rem)))]'],
    [
      'icon',
      'size-[var(--mimi-button-h,var(--mimi-button-height,var(--mimi-control-height,2.5rem)))]',
    ],
  ])('tamaño %s con la cascada de alturas', async (size, expected) => {
    const { host, button, update } = await setup();
    await update(() => host.size.set(size));
    expect(button.dataset['size']).toBe(size);
    expect(button.classList).toContain(expected);
  });

  it('la clase del usuario gana a la del componente', async () => {
    const { host, button, update } = await setup();
    await update(() => host.extra.set('h-12 bg-secondary w-full'));
    expect(button.classList).toContain('h-12');
    expect(button.classList).toContain('bg-secondary');
    expect(button.classList).toContain('w-full');
    expect(button.classList).not.toContain('bg-primary');
    expect(button.classList).not.toContain(
      'h-[var(--mimi-button-h,var(--mimi-button-height,var(--mimi-control-height,2.5rem)))]',
    );
  });

  it('los valores tipados (length, weight) ceden ante la clase del usuario', async () => {
    const { host, button, update } = await setup();
    await update(() => host.extra.set('border-2 font-bold text-base focus-visible:outline-4'));
    for (const cls of ['border-2', 'font-bold', 'text-base', 'focus-visible:outline-4']) {
      expect(button.classList).toContain(cls);
    }
    for (const cls of [
      'border-[length:var(--mimi-button-border-width,var(--mimi-border-width,1px))]',
      'font-[weight:var(--mimi-button-font-weight,500)]',
      'text-[length:var(--mimi-button-font-size,0.875rem)]',
      'focus-visible:outline-[length:var(--mimi-button-focus-ring-width,calc(var(--mimi-focus-ring-width,3px)_-_1px))]',
    ]) {
      expect(button.classList).not.toContain(cls);
    }
    // Un color de contorno del usuario no borra el grosor (sin el tipo, sí lo borraría).
    await update(() => host.extra.set('focus-visible:outline-ring'));
    expect(button.classList).toContain(
      'focus-visible:outline-[length:var(--mimi-button-focus-ring-width,calc(var(--mimi-focus-ring-width,3px)_-_1px))]',
    );
  });

  it('deshabilitado: disabled nativo en <button>, sin sombra y sin clics', async () => {
    const { host, button, update } = await setup();
    await update(() => host.disabled.set(true));
    expect(button.hasAttribute('disabled')).toBe(true);
    expect(button.hasAttribute('data-disabled')).toBe(true);
    expect(button.hasAttribute('aria-disabled')).toBe(false);
    expect(button.classList).toContain('shadow-none');
    button.click();
    expect(host.clicks()).toBe(0);
  });

  it('deshabilitado en <a>: aria-disabled, tabindex -1 y no navega', async () => {
    const { host, link, update } = await setup();
    expect(link.hasAttribute('aria-disabled')).toBe(false);
    expect(link.hasAttribute('tabindex')).toBe(false);

    await update(() => host.disabled.set(true));
    expect(link.getAttribute('aria-disabled')).toBe('true');
    expect(link.getAttribute('tabindex')).toBe('-1');
    expect(link.hasAttribute('disabled')).toBe(false);
    expect(link.classList).toContain('aria-disabled:pointer-events-none');

    const event = new MouseEvent('click', { bubbles: true, cancelable: true });
    link.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
    expect(host.linkClicks()).toBe(0);
  });

  it('cargando: aria-disabled (no disabled nativo), aria-busy, spinner y sin clics (R.33)', async () => {
    const { host, button, link, update } = await setup();
    await update(() => host.loading.set(true));

    expect(button.hasAttribute('disabled')).toBe(false);
    expect(button.disabled).toBe(false);
    expect(button.getAttribute('aria-disabled')).toBe('true');
    expect(button.getAttribute('aria-busy')).toBe('true');
    expect(button.hasAttribute('data-loading')).toBe(true);
    expect(button.hasAttribute('data-disabled')).toBe(true);
    expect(button.hasAttribute('tabindex')).toBe(false);
    // Conserva la sombra: el diseño de "cargando" la mantiene.
    expect(button.classList).not.toContain('shadow-none');
    expect(button.querySelector('[data-slot="spinner"]')?.getAttribute('aria-hidden')).toBe('true');
    const event = new MouseEvent('click', { bubbles: true, cancelable: true });
    button.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
    expect(host.clicks()).toBe(0);

    // <a> cargando, como hasta ahora: fuera del orden de tabulación.
    expect(link.getAttribute('aria-disabled')).toBe('true');
    expect(link.getAttribute('aria-busy')).toBe('true');
    expect(link.getAttribute('tabindex')).toBe('-1');

    // Al terminar se quitan los dos atributos.
    await update(() => host.loading.set(false));
    expect(button.hasAttribute('aria-disabled')).toBe(false);
    expect(button.hasAttribute('aria-busy')).toBe(false);
    button.click();
    expect(host.clicks()).toBe(1);
  });

  it('cargando: cursor de progreso sin disabled nativo, y sin hover ni clic visibles (tanda 2)', async () => {
    const { host, button, update } = await setup();
    await update(() => host.loading.set(true));
    // aria-disabled pone pointer-events-none: en un <button> que carga el puntero vuelve (solo con
    // data-loading, el que bloquea los clics) para que se vea el cursor de progreso.
    expect(button.classList).toContain('[button&]:aria-busy:cursor-progress');
    expect(button.classList).toContain('[button&]:aria-busy:data-loading:pointer-events-auto');
    expect(button.matches('[aria-busy="true"][data-loading]')).toBe(true);
    // Con el puntero dentro, ni el hover ni el clic de ningún tono cambian el aspecto.
    for (const variant of ['solid', 'soft', 'outline', 'ghost', 'link'] as const) {
      for (const tone of [
        'primary',
        'secondary',
        'success',
        'warning',
        'info',
        'danger',
      ] as const) {
        const classes = mimiButtonVariants({ variant, tone, size: 'md' }).split(/\s+/);
        const pointer = classes.filter((c) => /^(hover|active):/.test(c));
        expect(pointer.filter((c) => !c.includes(':not-aria-busy:'))).toEqual([]);
      }
    }
  });

  it('cargando y deshabilitado a la vez: gana el disabled nativo', async () => {
    const { host, button, update } = await setup();
    await update(() => {
      host.loading.set(true);
      host.disabled.set(true);
    });
    expect(button.hasAttribute('disabled')).toBe(true);
    expect(button.hasAttribute('aria-disabled')).toBe(false);
    expect(button.getAttribute('aria-busy')).toBe('true');
  });

  it('cargando no envía el formulario otra vez (R.33)', async () => {
    const fixture = TestBed.createComponent(FormHost);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const button = el.querySelector('button')!;
    button.click();
    expect(fixture.componentInstance.submits()).toBe(1);
    await fixture.whenStable();
    // Otro clic, ya cargando: cancelado.
    const second = new MouseEvent('click', { bubbles: true, cancelable: true });
    button.dispatchEvent(second);
    expect(second.defaultPrevented).toBe(true);
    // El envío implícito (Enter en un campo) llega como un clic en el botón de envío.
    const implicit = new MouseEvent('click', { bubbles: true, cancelable: true });
    button.dispatchEvent(implicit);
    expect(implicit.defaultPrevented).toBe(true);
    expect(fixture.componentInstance.submits()).toBe(1);
    expect(button.getAttribute('aria-disabled')).toBe('true');
  });

  it('el foco se queda en el botón al empezar y al terminar de cargar (R.33)', async () => {
    const { host, button, update } = await setup();
    button.focus();
    expect(document.activeElement).toBe(button);
    await update(() => host.loading.set(true));
    expect(document.activeElement).toBe(button);
    await update(() => host.loading.set(false));
    expect(document.activeElement).toBe(button);
  });

  it('cargando no cambia el ancho: el spinner va encima y el contenido sigue en su lugar', async () => {
    const { host, button, update } = await setup();
    const content = button.querySelector('[data-slot="content"]')!;
    expect(button.querySelector('[data-slot="spinner"]')).toBeNull();
    expect(content.classList).not.toContain('text-transparent');

    await update(() => host.loading.set(true));
    const spinner = button.querySelector('[data-slot="spinner"]')!;
    // Fuera del flujo (absolute), así no ocupa espacio en la fila del botón.
    expect(spinner.classList).toContain('absolute');
    expect(spinner.classList).toContain('inset-0');
    expect(button.classList).toContain('relative');
    // El contenido sigue ahí (mismo ancho) y conserva el nombre accesible.
    expect(content.classList).toContain('text-transparent');
    expect(content.textContent).toContain('Guardar');
    expect(content.querySelector('[data-test="icon"]')).not.toBeNull();
    expect(button.textContent).toContain('Guardar');

    await update(() => host.loading.set(false));
    expect(button.querySelector('[data-slot="spinner"]')).toBeNull();
    expect(content.classList).not.toContain('text-transparent');
    expect(button.hasAttribute('disabled')).toBe(false);
    expect(button.hasAttribute('aria-busy')).toBe(false);
  });

  it('conserva el aria-disabled, el tabindex y el aria-busy del usuario (fijos o enlazados)', async () => {
    const fixture = TestBed.createComponent(UserAttrsHost);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const get = (name: string) => el.querySelector<HTMLElement>(`[data-test="${name}"]`)!;
    const host = fixture.componentInstance;

    // <button> con atributos fijos: Button no los necesita, así que no los toca.
    expect(get('static').getAttribute('aria-disabled')).toBe('true');
    expect(get('static').getAttribute('tabindex')).toBe('-1');
    expect(get('static').getAttribute('aria-busy')).toBe('true');
    // Con aria-disabled, la clase del diseño deshabilitado (y pointer-events-none) aplica.
    expect(get('static').classList).toContain('aria-disabled:pointer-events-none');

    // Enlazados: siguen los cambios del usuario.
    expect(get('bound').getAttribute('aria-disabled')).toBe('true');
    expect(get('bound').getAttribute('tabindex')).toBe('-1');
    expect(get('bound').getAttribute('aria-busy')).toBe('true');
    host.soft.set(false);
    host.tab.set(null);
    host.busy.set(false);
    await fixture.whenStable();
    expect(get('bound').hasAttribute('aria-disabled')).toBe(false);
    expect(get('bound').hasAttribute('tabindex')).toBe(false);
    expect(get('bound').hasAttribute('aria-busy')).toBe(false);
    host.soft.set(true);
    await fixture.whenStable();
    expect(get('bound').getAttribute('aria-disabled')).toBe('true');

    // <a> con atributos propios: mientras Mimi no lo deshabilita, quedan los del usuario.
    expect(get('link').getAttribute('aria-disabled')).toBe('true');
    expect(get('link').getAttribute('tabindex')).toBe('0');
    // Deshabilitado o cargando por Mimi: los de Mimi; al terminar, vuelven los del usuario.
    host.linkOff.set(true);
    host.linkLoading.set(true);
    await fixture.whenStable();
    expect(get('link').getAttribute('aria-disabled')).toBe('true');
    expect(get('link').getAttribute('tabindex')).toBe('-1');
    expect(get('link').getAttribute('aria-busy')).toBe('true');
    host.linkOff.set(false);
    host.linkLoading.set(false);
    await fixture.whenStable();
    expect(get('link').getAttribute('aria-disabled')).toBe('true');
    expect(get('link').getAttribute('tabindex')).toBe('0');
    expect(get('link').hasAttribute('aria-busy')).toBe(false);
  });

  it('habilitado responde al clic y al teclado como un botón nativo', async () => {
    const { host, button } = await setup();
    button.click();
    expect(host.clicks()).toBe(1);
    // Es un <button> nativo: Enter y Espacio los resuelve el navegador; basta con que
    // siga siendo enfocable y sin tabindex propio.
    button.focus();
    expect(document.activeElement).toBe(button);
    expect(button.hasAttribute('tabindex')).toBe(false);
  });

  it('los íconos del usuario se dimensionan solos', async () => {
    const { button } = await setup();
    expect(button.classList).toContain('[&_svg]:size-4');
    expect(button.classList).toContain('[&_svg]:shrink-0');
    expect(button.querySelector('[data-test="icon"]')).not.toBeNull();
  });
});
