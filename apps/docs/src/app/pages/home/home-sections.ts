import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MimiBadge } from '@/components/ui/badge';
import { MimiButton } from '@/components/ui/button';
import { MimiCardImports } from '@/components/ui/card';
import { SITE_PRESETS } from '../../core/site-preset.service';
import { HomeBlockThumb } from './block-thumb';
import { HomeCode } from './home-code';
import { HomeIcon } from './home-icon';
import { HomeCommand, HomeHeading } from './home-parts';
import { KeyboardCard } from './keyboard-card';
import { PracticesCards } from './practices-cards';
import { ADD_COMMAND, injectSectionsText } from './sections-text';
import { ThemeCard } from './theme-card';

/**
 * Las secciones de la portada debajo de la app de ejemplo, y el pie (1.0-16; diseño aprobado, vista
 * `Main.dc.html`). En su propio archivo: se descarga cuando el título ya está pintado. Los ejemplos
 * con componentes (la tarjeta del tema, el Select y las buenas prácticas) y las miniaturas de los
 * Blocks, al llegar a ellos.
 */
@Component({
  selector: 'app-home-sections',
  imports: [
    RouterLink,
    MimiBadge,
    MimiButton,
    MimiCardImports,
    HomeBlockThumb,
    HomeCode,
    HomeCommand,
    HomeHeading,
    HomeIcon,
    KeyboardCard,
    PracticesCards,
    ThemeCard,
  ],
  templateUrl: './home-sections.html',
  host: { class: 'block' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeSections {
  protected readonly t = injectSectionsText();
  protected readonly command = ADD_COMMAND;

  /** Los temas del menú «Tema» (son nombres propios: iguales en los dos idiomas). */
  protected readonly themes = SITE_PRESETS;

  /** Lo común de las secciones de dos columnas y de las tarjetas planas. */
  protected readonly section = 'px-4 pb-[72px] md:px-6 md:pb-32';
  protected readonly columns =
    'mx-auto grid max-w-[1120px] items-center gap-10 md:grid-cols-2 md:gap-[72px]';
  protected readonly cards = 'mx-auto grid max-w-[880px] gap-4 md:grid-cols-2';
  /** Sin la luz: en el sitio la llevan los botones, los campos y los ejemplos, no las secciones. */
  protected readonly card =
    'flex flex-col gap-2 p-[22px] shadow-none [--mimi-light-opacity:0] [--mimi-light-edge-opacity:0]';
  protected readonly code = 'font-mono text-xs text-brand-text wrap-anywhere';
  protected readonly link =
    'inline-flex min-h-6 items-center rounded-sm text-muted-foreground mimi-transition hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring';
}
