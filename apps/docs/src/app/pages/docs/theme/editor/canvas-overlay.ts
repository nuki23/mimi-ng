import { Dialog } from '@angular/cdk/dialog';
import { Overlay, OverlayContainer, OverlayPositionBuilder } from '@angular/cdk/overlay';
import { Injectable, type Provider, effect, inject } from '@angular/core';
import { MimiDialogService } from '@/components/ui/dialog';
import { MimiLoadingService } from '@/components/ui/loading';
import { EditorState } from './editor-state';

/**
 * Donde se pintan los diálogos, las hojas y los avisos que se abren desde el lienzo: fuera de él, en
 * el `body`, así que lleva los mismos atributos y salen con el tema del editor y no con el del sitio.
 */
@Injectable()
class CanvasOverlayContainer extends OverlayContainer {
  private readonly state = inject(EditorState);

  constructor() {
    super();
    effect(() => this.paint());
  }

  protected override _createContainer(): void {
    super._createContainer();
    this.paint();
  }

  private paint(): void {
    // Se leen siempre: si todavía no hay contenedor, el efecto tiene que volver.
    this.state.mode();
    this.state.size();
    if (this._containerElement) this.state.paint(this._containerElement);
  }
}

/**
 * Los servicios del lienzo que abren algo: con sus propias copias, usan su contenedor. Los menús, las
 * listas y los popovers se montan junto a su botón, dentro del lienzo, y no lo necesitan.
 */
export const CANVAS_OVERLAY_PROVIDERS: Provider[] = [
  CanvasOverlayContainer,
  { provide: OverlayContainer, useExisting: CanvasOverlayContainer },
  OverlayPositionBuilder,
  Overlay,
  Dialog,
  MimiDialogService,
  MimiLoadingService,
];
