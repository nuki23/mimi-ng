import { Directive, computed, input } from '@angular/core';

/**
 * Lo común de `<button mimiBtn variant="ghost" size="icon">`, ya fusionado por `cn()` y escrito
 * como literal (M.25), sin el tamaño ni el radio. Así la cabecera y el menú móvil no traen Button
 * ni `tailwind-merge` al bundle inicial (`main`). Sin la luz que sigue al puntero (0.10.0): la
 * pone una directiva que tampoco está en `main`.
 */
export const SITE_BUTTON_BASE =
  'inline-flex shrink-0 cursor-pointer items-center justify-center whitespace-nowrap select-none relative isolate border-[length:var(--mimi-button-border-width,var(--mimi-border-width,1px))] border-transparent font-[family-name:var(--mimi-font-button,var(--mimi-font-sans))] leading-none font-[weight:var(--mimi-button-font-weight,500)] tracking-[var(--mimi-button-letter-spacing,normal)] [&_svg]:pointer-events-none [&_svg]:shrink-0 focus-visible:outline-offset-[var(--mimi-focus-offset,2px)] focus-visible:outline-ring focus-visible:outline-[length:var(--mimi-button-focus-ring-width,calc(var(--mimi-focus-ring-width,3px)_-_1px))] disabled:cursor-not-allowed disabled:opacity-[var(--mimi-disabled-opacity,0.5)] aria-disabled:pointer-events-none aria-disabled:opacity-[var(--mimi-disabled-opacity,0.5)] mimi-transition active:not-aria-busy:scale-[var(--mimi-button-press-scale,var(--mimi-press-scale))] motion-safe:not-disabled:not-aria-disabled:not-aria-busy:hover:[translate:0_calc(var(--mimi-button-hover-lift)*-1)] aria-busy:disabled:cursor-progress aria-busy:disabled:opacity-85 aria-busy:aria-disabled:opacity-85 [button&]:aria-busy:cursor-progress [button&]:aria-busy:data-loading:pointer-events-auto p-0 bg-transparent text-foreground hover:not-disabled:not-aria-busy:bg-[color:var(--mimi-highlight-bg,var(--mimi-accent))] hover:not-disabled:not-aria-busy:text-accent-foreground hover:not-disabled:not-aria-busy:[--mimi-light-pattern:var(--mimi-hover-pattern)] hover:not-disabled:not-aria-busy:[--mimi-light-pattern-on:var(--mimi-hover-pattern-on,0)]';

/**
 * Clases de `<button mimiBtn variant="ghost" size="icon">` con las de la cabecera de antes (36px,
 * radio y ícono de 18px). La prueba `icon-button.spec.ts` comprueba que siguen siendo iguales a
 * las de Button: si cambia Button, falla y hay que copiar la cadena nueva.
 */
export const SITE_ICON_BUTTON_CLASSES = `${SITE_BUTTON_BASE} size-9 rounded-[min(var(--mimi-radius),10px)] [&_svg]:size-[18px]`;

/**
 * Las formas del botón del sitio (diseño nuevo, 08/12/2026):
 * - `''` (por defecto): 36 px (el botón de cerrar del menú móvil).
 * - `header`: ícono del tamaño del sitio (`sm · md · lg`: el alto de Button por la escala del tema).
 * - `text`: con texto (idioma, tema), del tamaño del sitio.
 * - `touch`: 44 px, la cabecera del teléfono.
 */
export type SiteButtonShape = '' | 'header' | 'text' | 'touch';

/**
 * El fondo suave y la forma de los botones de la cabecera en «Mimi» (diseño del 24/12/2026,
 * `Main.dc.html`), sin la luz: es de los componentes, no del sitio. En «Simple», las variables no
 * valen: fondo transparente y el radio de antes. Con `!`: la base trae los de Button fantasma. El
 * radio sale del alto: el del tamaño del sitio y, por debajo de lg, 44 px.
 */
const SOFT =
  'mimi-shape max-lg:[--mimi-input-h:2.75rem] rounded-[var(--mimi-field-radius,min(var(--mimi-radius),10px))] bg-[color:var(--mimi-soft-bg,transparent)]! hover:bg-[color:var(--mimi-highlight-bg,var(--mimi-accent))]! border-[color:var(--mimi-primary-edge,transparent)]! shadow-[shadow:var(--mimi-top-light,0_0_transparent)]';

const SHAPES: Record<SiteButtonShape, string> = {
  '': 'size-9 rounded-[min(var(--mimi-radius),10px)] [&_svg]:size-[18px]',
  header: `size-[var(--mimi-button-h,2.5rem)] [&_svg]:size-[var(--mimi-size-icon,1rem)] ${SOFT}`,
  text: `h-[var(--mimi-button-h,2.5rem)] gap-[var(--mimi-size-gap,0.5rem)] px-[var(--mimi-size-px,1rem)] text-[length:var(--mimi-size-text,0.875rem)] [&_svg]:size-[var(--mimi-size-icon,1rem)] ${SOFT}`,
  touch: `size-11 [&_svg]:size-5 ${SOFT}`,
};

/** Las clases de cada forma, ya completas (para las pruebas y para quien no use la directiva). */
export const siteButtonClasses = (shape: SiteButtonShape = '') =>
  `${SITE_BUTTON_BASE} ${SHAPES[shape]}`;

/**
 * Botón del sitio (cabecera y menú móvil): el aspecto de `mimiBtn` fantasma sin su lógica (no hay
 * `loading` ni `disabled` en estos botones). Las clases propias de cada botón (`-ml-2`,
 * `lg:hidden`) se suman en el elemento y no chocan con estas.
 */
@Directive({
  selector: 'button[appIconBtn], a[appIconBtn]',
  host: { '[class]': 'classes()' },
})
export class SiteIconButton {
  readonly shape = input<SiteButtonShape>('', { alias: 'appIconBtn' });
  protected readonly classes = computed(() => siteButtonClasses(this.shape()));
}
