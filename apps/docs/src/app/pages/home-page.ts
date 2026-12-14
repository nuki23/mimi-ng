import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  LucideArrowLeftRight,
  LucideArrowRight,
  LucideGitMerge,
  LucideLayers,
  LucideListChecks,
  LucideSparkles,
} from '@lucide/angular';
import { MimiBadge } from '@/components/ui/badge';
import { MimiButton } from '@/components/ui/button';
import { MimiCardImports } from '@/components/ui/card';
import { CodeBlock } from '../code/code-block';
import { SITE } from '../site';
import { injectHomeText } from './home/home-text';
import { ShowcasePreferences } from './home/showcase-preferences';
import { ShowcaseTeam } from './home/showcase-team';
import { ShowcaseToasts } from './home/showcase-toasts';

/**
 * Landing del showcase (spec 10, «Landing»). Ruta lazy: nada de aquí va al bundle inicial. Los
 * textos, en los dos idiomas, en `home/home-text.ts` (1.0-22).
 */
@Component({
  selector: 'app-home-page',
  imports: [
    RouterLink,
    LucideArrowLeftRight,
    LucideArrowRight,
    LucideGitMerge,
    LucideLayers,
    LucideListChecks,
    LucideSparkles,
    MimiBadge,
    MimiButton,
    MimiCardImports,
    CodeBlock,
    ShowcasePreferences,
    ShowcaseTeam,
    ShowcaseToasts,
  ],
  templateUrl: './home-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomePage {
  protected readonly version = SITE.version;

  protected readonly t = injectHomeText();
}
