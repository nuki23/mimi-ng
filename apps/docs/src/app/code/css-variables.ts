import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { ScrollRegion } from '../core/scroll-region';
import { SITE_LOCALE } from '../i18n/locale';
import { injectSiteText } from '../i18n/site-text';
import { CodeBlock } from './code-block';
import { COMPONENT_TOKENS, type CssVariable, type TokenComponent } from './component-tokens';
import { TOKEN_DEFAULTS_EN, TOKEN_DESCRIPTIONS_EN } from './component-tokens.en';

/**
 * Las variables de todos los componentes en un idioma: en inglés, la descripción (y el valor por
 * defecto, si es una frase) por el nombre de la variable; lo que falte queda en español
 * (`component-tokens.spec.ts` comprueba que no falte nada).
 */
export function componentTokens(locale: 'es' | 'en'): typeof COMPONENT_TOKENS {
  if (locale !== 'en') return COMPONENT_TOKENS;
  const en = (v: CssVariable): CssVariable => ({
    ...v,
    description: TOKEN_DESCRIPTIONS_EN[v.name] ?? v.description,
    default: TOKEN_DEFAULTS_EN[v.default] ?? v.default,
    ...(v.inherits ? { inherits: TOKEN_DEFAULTS_EN[v.inherits] ?? v.inherits } : {}),
  });
  return Object.fromEntries(
    Object.entries(COMPONENT_TOKENS).map(([key, list]) => [key, list.map(en)]),
  ) as typeof COMPONENT_TOKENS;
}

/**
 * Un color: «solo en CSS» y con el color del tema del que hereda (o transparente). También son
 * «solo en CSS» las sombras, las proporciones y algún peso de letra: no son colores.
 */
export function isColor(token: CssVariable): boolean {
  return (
    !token.preset &&
    (!!token.inherits || token.default === 'transparent') &&
    !token.name.endsWith('-shadow')
  );
}

/**
 * Tabla «Variables CSS» de un componente, desde component-tokens.ts. Si el componente tiene
 * colores, muestra cómo cambiarlos en styles.css, en claro y en oscuro (spec 6.2).
 */
@Component({
  selector: 'app-css-variables',
  imports: [CodeBlock, ScrollRegion],
  template: `
    <p class="text-[0.875rem] text-pretty text-muted-foreground">
      {{ t.tokens.before
      }}<code class="rounded-[6px] bg-muted px-1.5 py-0.5 font-mono text-[0.8125rem]"
        >components.{{ component() }}</code
      >{{ t.tokens.after }}
    </p>
    <div
      class="overflow-x-auto rounded-card border"
      appScrollRegion
      role="region"
      [attr.aria-label]="t.api.tokens"
    >
      <table class="w-full text-left text-[0.8125rem] leading-normal">
        <thead class="bg-muted text-xs text-muted-foreground">
          <tr>
            <th scope="col" class="px-4 py-2.5 font-medium">{{ t.columns.variable }}</th>
            <th scope="col" class="px-4 py-2.5 font-medium">{{ t.columns.default }}</th>
            <th scope="col" class="px-4 py-2.5 font-medium">{{ t.columns.inherits }}</th>
            <th scope="col" class="px-4 py-2.5 font-medium">{{ t.columns.description }}</th>
          </tr>
        </thead>
        <tbody>
          @for (token of tokens(); track token.name) {
            <tr class="border-t align-top">
              <td class="px-4 py-2.5 font-mono text-xs whitespace-nowrap text-brand-text">
                {{ token.name }}
              </td>
              <td class="px-4 py-2.5 font-mono text-xs">{{ token.default }}</td>
              <td class="px-4 py-2.5 font-mono text-xs text-muted-foreground">
                {{ token.inherits ?? '—' }}
              </td>
              <td class="px-4 py-2.5 text-pretty">
                {{ token.description }}
                @if (!token.preset) {
                  {{ t.tokens.cssOnly }}
                }
              </td>
            </tr>
          }
        </tbody>
      </table>
    </div>
    @if (colorExample(); as example) {
      <p class="text-sm text-pretty text-muted-foreground">{{ t.tokens.colors }}</p>
      <app-code-block [code]="example" lang="css" />
    }
  `,
  host: { class: 'flex flex-col gap-3' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CssVariables {
  readonly component = input.required<TokenComponent>();

  protected readonly t = injectSiteText();
  private readonly all = componentTokens(inject(SITE_LOCALE));
  protected readonly tokens = computed(() => this.all[this.component()]);

  /** Ejemplo con el primer color del componente (solo CSS), en claro y en oscuro. */
  protected readonly colorExample = computed(() => {
    const color = this.tokens().find(isColor);
    if (!color) return null;
    return [
      '/* styles.css */',
      `:root {\n  ${color.name}: oklch(0.6 0.15 250);\n}`,
      `.dark {\n  ${color.name}: oklch(0.75 0.12 250);\n}`,
    ].join('\n');
  });
}
