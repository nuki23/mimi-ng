import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ApiTable } from '../doc-page/api-table';
import { ScrollRegion } from './scroll-region';

/**
 * M2 de la puerta de la 0.9.0: las regiones con scroll de las tablas solo se pueden enfocar si de
 * verdad se desplazan. Una tabla que cabe no añade una parada de tabulación vacía; una que no
 * cabe sigue enfocable para recorrerla con el teclado (axe, scrollable-region-focusable).
 */

/** Simula el ancho del contenido y de la caja (jsdom no maqueta: los dos valen 0). */
function fakeWidths(scrollWidth: number, clientWidth: number): () => void {
  const proto = HTMLElement.prototype;
  const sw = Object.getOwnPropertyDescriptor(proto, 'scrollWidth');
  const cw = Object.getOwnPropertyDescriptor(proto, 'clientWidth');
  Object.defineProperty(proto, 'scrollWidth', { configurable: true, get: () => scrollWidth });
  Object.defineProperty(proto, 'clientWidth', { configurable: true, get: () => clientWidth });
  return () => {
    if (sw) Object.defineProperty(proto, 'scrollWidth', sw);
    if (cw) Object.defineProperty(proto, 'clientWidth', cw);
  };
}

@Component({
  imports: [ScrollRegion],
  template: `<div appScrollRegion role="region" aria-label="Tabla"><table></table></div>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class Host {}

describe('ScrollRegion (M2)', () => {
  it('sin desbordar, la región no es una parada de tabulación', async () => {
    const restore = fakeWidths(300, 300);
    try {
      const fixture = TestBed.createComponent(Host);
      await fixture.whenStable();
      const region = fixture.nativeElement.querySelector('[role="region"]') as HTMLElement;
      expect(region.hasAttribute('tabindex')).toBe(false);
    } finally {
      restore();
    }
  });

  it('si desborda, se puede enfocar', async () => {
    const restore = fakeWidths(900, 300);
    try {
      const fixture = TestBed.createComponent(Host);
      await fixture.whenStable();
      const region = fixture.nativeElement.querySelector('[role="region"]') as HTMLElement;
      expect(region.getAttribute('tabindex')).toBe('0');
    } finally {
      restore();
    }
  });

  it('la tabla de la API no lleva tabindex fijo si cabe', async () => {
    const restore = fakeWidths(300, 300);
    try {
      const fixture = TestBed.createComponent(ApiTable);
      fixture.componentRef.setInput('kind', 'inputs');
      fixture.componentRef.setInput('rows', []);
      await fixture.whenStable();
      const region = fixture.nativeElement.querySelector('[role="region"]') as HTMLElement;
      expect(region.getAttribute('aria-label')).toBe('Entradas');
      expect(region.hasAttribute('tabindex')).toBe(false);
    } finally {
      restore();
    }
  });
});
