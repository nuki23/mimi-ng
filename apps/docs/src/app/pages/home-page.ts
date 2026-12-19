import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MimiButton } from '@/components/ui/button';
import { SITE } from '../site';
import { HomeIcon } from './home/home-icon';
import { HomeSections } from './home/home-sections';
import { injectHomeText } from './home/home-text';
import { HomeDemo } from './home/live/home-demo';

/**
 * La portada (1.0-16; diseño aprobado, vista `Main.dc.html`). Este archivo es solo el primer
 * bloque: el título y dos enlaces. Lo demás llega después de pintarlo, cada parte con sus textos:
 *
 * - la app de ejemplo (`home/live/`), al entrar en la pantalla;
 * - las secciones de abajo y el pie (`home/home-sections`), al entrar en la pantalla o en el
 *   primer momento libre: así los títulos están en la página para quien la recorre con un lector
 *   de pantalla o la busca con Ctrl F, sin esperar a que baje.
 */
@Component({
  selector: 'app-home-page',
  imports: [RouterLink, MimiButton, HomeDemo, HomeIcon, HomeSections],
  templateUrl: './home-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomePage {
  protected readonly version = SITE.version;
  protected readonly changelogUrl = `${SITE.githubUrl}/blob/main/CHANGELOG.md`;
  protected readonly t = injectHomeText();
}
