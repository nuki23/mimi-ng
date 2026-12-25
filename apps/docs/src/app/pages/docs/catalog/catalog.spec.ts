import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { BLOCK_THUMBS } from '../../../doc-page/block-thumbs';
import { COMPONENT_THUMBS } from '../../../doc-page/catalog-thumbs';
import type { Thumb } from '../../../doc-page/thumb';
import { docsNavItems } from '../../../layout/docs-nav';
import { BlocksPage } from './blocks-page';
import { CATALOG_ES } from './catalog.es';
import { ComponentsPage } from './components-page';

const id = (path: string) => path.split('/').pop()!;

/** Las listas de componentes y de Blocks salen del menú: ninguna pieza sin frase ni miniatura. */
describe('Listas de componentes y de Blocks', () => {
  const lists = [
    ['components', CATALOG_ES.components.items, COMPONENT_THUMBS, ComponentsPage],
    ['blocks', CATALOG_ES.blocks.items, BLOCK_THUMBS, BlocksPage],
  ] as const;

  for (const [kind, texts, thumbs, component] of lists) {
    const menu = docsNavItems([kind]);

    it(`${kind}: cada pieza del menú tiene su frase corta y su miniatura, y no sobra ninguna`, () => {
      const ids = menu.map((item) => id(item.path)).sort();
      expect(Object.keys(texts).sort()).toEqual(ids);
      expect(Object.keys(thumbs).sort()).toEqual(ids);
      for (const text of Object.values(texts)) {
        expect(text.split(/\s+/).length, text).toBeLessThanOrEqual(14);
        expect(text, text).toMatch(/\.$/);
      }
    });

    it(`${kind}: las miniaturas no se salen de su dibujo`, () => {
      for (const [name, { size, shapes }] of Object.entries<Thumb>(thumbs)) {
        for (const shape of shapes) {
          const [right, bottom] = 'w' in shape ? [shape.x + shape.w, shape.y + shape.h] : [0, 0];
          expect(shape.x, name).toBeGreaterThanOrEqual(0);
          expect(shape.y, name).toBeGreaterThanOrEqual(0);
          expect(right, name).toBeLessThanOrEqual(size[0]);
          expect(bottom, name).toBeLessThanOrEqual(size[1]);
        }
      }
    });

    it(`${kind}: la página pinta un enlace por pieza y el número de cada grupo`, async () => {
      TestBed.configureTestingModule({ providers: [provideRouter([])] });
      const fixture = TestBed.createComponent<unknown>(component);
      await fixture.whenStable();
      const el = fixture.nativeElement as HTMLElement;
      const links = [...el.querySelectorAll('[data-slot="catalog"] a')];
      expect(links.map((a) => a.getAttribute('href'))).toEqual(menu.map((item) => item.path));
      expect(links.every((a) => a.querySelector('[aria-hidden="true"] svg :is(rect, text)'))).toBe(
        true,
      );
      const counts = [...el.querySelectorAll('h2 [data-slot="count"]')];
      const total = counts.reduce((sum, badge) => sum + Number(badge.textContent), 0);
      expect(total).toBe(menu.length);
    });
  }
});
