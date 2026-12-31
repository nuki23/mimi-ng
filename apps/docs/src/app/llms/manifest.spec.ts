import registry from '@mimi-ng/cli/registry.json';
import { copyable } from '../doc-page/copyable';
import { type PieceGuide, pieceId, validatePieceGuide } from '../doc-page/piece-guide';
import { SITE_TEXT_EN } from '../i18n/en/site';
import { missingTranslations } from '../i18n/translate';
import { DOCS_NAV_EN, DOCS_NAV_ES } from '../layout/docs-nav';
import { aheadNotice } from './ahead';
import { CONTENT_EN, CONTENT_ES, type ContentEntry } from './content';
import { buildLlms, LLMS_TEXT_EN, LLMS_TEXT_ES } from './llms';
import { buildManifest, type Manifest } from './manifest';

/**
 * IA.1: los cuatro campos de cada componente y de cada Block, en los dos idiomas, y lo que sale de
 * ellos: el manifiesto (`mimi.json`), `llms.txt` y el `.md` de cada página.
 */
type Piece = Exclude<ContentEntry, { kind: 'guide' }>;
const pieces = (entries: readonly ContentEntry[]) =>
  entries.filter((entry): entry is Piece => entry.kind !== 'guide');
const IDS: ReadonlySet<string> = new Set(
  DOCS_NAV_ES.flatMap((s) => s.items)
    .filter((item) => item.status === 'ready')
    .flatMap((item) => pieceId(item.path) ?? []),
);
const LANGUAGES = [
  { lang: 'es', entries: pieces(CONTENT_ES) },
  { lang: 'en', entries: pieces(CONTENT_EN) },
];
const FIELDS = ['purpose', 'whenToUse', 'whenNotToUse', 'keywords'] as const;

describe('los cuatro campos de cada pieza (IA.1)', () => {
  for (const { lang, entries } of LANGUAGES) {
    it(`${lang}: para qué, cuándo sí, cuándo no (con su pieza) y palabras clave`, () => {
      const errors = entries.flatMap((entry) => {
        const id = pieceId(entry.path)!;
        return validatePieceGuide(id, entry.page, IDS).map((error) => `${id}: ${error}`);
      });
      expect(errors).toEqual([]);
      expect(entries).toHaveLength(IDS.size);
    });
  }

  it('en inglés están traducidos los cuatro, con tantos elementos como en español', () => {
    const errors = pieces(CONTENT_ES).flatMap((entry) => {
      const id = pieceId(entry.path)!;
      const en = (entry.en ?? {}) as Partial<PieceGuide>;
      const es: Partial<PieceGuide> = entry.page;
      const four = (page: Partial<PieceGuide>) =>
        Object.fromEntries(FIELDS.map((field) => [field, page[field]]));
      const missing = missingTranslations(four(es), four(en)).map((path) => `${id}: falta ${path}`);
      const longer = (['whenToUse', 'whenNotToUse', 'keywords'] as const)
        .filter((field) => (en[field]?.length ?? 0) !== es[field]?.length)
        .map((field) => `${id}: ${field} no tiene tantos elementos como en español`);
      return [...missing, ...longer];
    });
    expect(errors).toEqual([]);
  });

  it('la prueba falla si falta un campo, o si un «cuándo no» no nombra una pieza', () => {
    const good: PieceGuide = {
      purpose: 'Elige una opción',
      whenToUse: ['Un país'],
      whenNotToUse: [{ when: 'Pocas opciones', use: ['radio-group'] }],
      keywords: ['lista', 'elegir', 'país', 'opciones'],
    };
    expect(validatePieceGuide('select', good, IDS)).toEqual([]);
    for (const field of FIELDS) {
      expect(validatePieceGuide('select', { ...good, [field]: undefined }, IDS)).toEqual([
        `falta «${field}»`,
      ]);
    }
    const not = (use: string[]) =>
      validatePieceGuide('select', { ...good, whenNotToUse: [{ when: 'Pocas', use }] }, IDS);
    expect(not([])).toEqual(['whenNotToUse 0: no nombra ninguna pieza de Mimi']);
    expect(not(['mat-radio'])).toEqual(['whenNotToUse 0: «mat-radio» no existe']);
    expect(not(['select'])).toEqual(['whenNotToUse 0: se recomienda a sí misma']);
  });
});

describe('el manifiesto, mimi.json (IA.1)', () => {
  const es = buildManifest(CONTENT_ES, '1.2.3', { nav: DOCS_NAV_ES });
  const en = buildManifest(CONTENT_EN, '1.2.3', { nav: DOCS_NAV_EN, t: SITE_TEXT_EN });
  const all = (manifest: Manifest) => [...manifest.components, ...manifest.blocks];

  for (const manifest of [es, en]) {
    it(`${manifest.language}: todas las piezas, con los datos de su página`, () => {
      expect(manifest.version).toBe('1.2.3');
      expect(
        all(manifest)
          .map((p) => p.id)
          .sort(),
      ).toEqual([...IDS].sort());
      const known = new Set(Object.keys(registry.items));
      for (const p of all(manifest)) {
        expect(known.has(p.id), `${p.id}: se instala con la CLI`).toBe(true);
        expect(p.install).toBe(`ng g mimi ${p.id}`);
        expect(p.example.length, `${p.id}: ejemplo`).toBeGreaterThan(0);
        expect(p.accessibility.length, `${p.id}: accesibilidad`).toBeGreaterThan(0);
        for (const r of [...p.inputs, ...p.outputs]) {
          expect(r.name && r.type, `${p.id}: una entrada o salida sin tipo`).toBeTruthy();
        }
      }
    });
  }

  it('los seis temas, cada uno con el comando que lo agrega de verdad (0.12.0)', () => {
    expect(es.themes.map((t) => t.id)).toEqual(['mimi', 'mono', 'simple', 'nube', 'tinta', 'pop']);
    for (const manifest of [es, en]) {
      for (const theme of manifest.themes) {
        expect(theme.purpose, theme.id).toBeTruthy();
        if (theme.id === 'mimi') expect(theme.install).toBe('ng add @mimi-ng/cli');
        else expect(theme.install).toBe(`ng g mimi-theme ${theme.id}`);
      }
    }
    expect(en.themes[0].purpose).not.toBe(es.themes[0].purpose);
    expect(en.themes[0].url).toBe('https://ng.mimiworks.dev/en/docs/theme');
    // Los que no llegan con `ng add` tienen su ítem en el registro.
    const own = Object.keys(registry.items).filter((id) => id.startsWith('theme/'));
    expect(own.sort()).toEqual(['theme/nube', 'theme/pop', 'theme/tinta']);
  });

  it('cada dato sale de la configuración: Select, en los dos idiomas', () => {
    const page = pieces(CONTENT_ES).find((e) => e.path === '/docs/components/select')!;
    if (page.kind !== 'component') throw new Error('Select no es un componente');
    const select = es.components.find((p) => p.id === 'select')!;
    expect(select.purpose).toBe(page.page.purpose);
    expect(select.whenNotToUse).toEqual(page.page.whenNotToUse);
    expect(select.inputs.map((i) => [i.name, i.type])).toEqual(
      page.page.api.inputs.map((i) => [i.name, i.type]),
    );
    // El mismo código, con los imports de Angular que la página da por sabidos.
    expect(select.example).toBe(copyable(page.page.usage.code).trim());
    expect(select.example.endsWith(page.page.usage.code.trim())).toBe(true);
    expect(select.example).toMatch(/^import \{ Component\b.* \} from '@angular\/core';\n/);
    expect(select.url).toBe('https://ng.mimiworks.dev/docs/components/select');

    const english = en.components.find((p) => p.id === 'select')!;
    expect(english.url).toBe('https://ng.mimiworks.dev/en/docs/components/select');
    expect(english.purpose).not.toBe(select.purpose);
    expect(english.whenNotToUse.map((w) => w.use)).toEqual(select.whenNotToUse.map((w) => w.use));
  });

  it('la página mimi.json dice la verdad: su ejemplo y sus campos son los del manifiesto', () => {
    const pages = [
      { manifest: es, entries: CONTENT_ES },
      { manifest: en, entries: CONTENT_EN },
    ];
    for (const { manifest, entries } of pages) {
      const entry = entries.find((e) => e.path === '/docs/ai/manifest');
      if (entry?.kind !== 'guide') throw new Error('falta la página mimi.json');
      const blocks = entry.page.sections.flatMap((s) => s.blocks);

      const sample = blocks.find((b) => b.kind === 'code' && b.lang === 'json');
      if (sample?.kind !== 'code') throw new Error('falta el ejemplo');
      expect(manifest.components.find((p) => p.id === 'select')).toMatchObject(
        JSON.parse(sample.code),
      );

      const fields = entry.page.sections.find((s) => s.id === 'fields')!.blocks;
      const table = fields.find((b) => b.kind === 'table');
      if (table?.kind !== 'table') throw new Error('falta la tabla de campos');
      const told = table.table.rows.flatMap((r) => [...r[0].matchAll(/`(\w+)`/g)].map((m) => m[1]));
      expect(told.sort()).toEqual([...new Set(all(manifest).flatMap(Object.keys))].sort());
    }
  });

  it('si el sitio va por delante de npm, lo dicen mimi.json y llms.txt; si no, nada (0.13.0)', () => {
    const site = { es: { nav: DOCS_NAV_ES }, en: { nav: DOCS_NAV_EN, t: SITE_TEXT_EN } };
    for (const lang of ['es', 'en'] as const) {
      const entries = lang === 'es' ? CONTENT_ES : CONTENT_EN;
      const text = lang === 'es' ? LLMS_TEXT_ES : LLMS_TEXT_EN;
      const ahead = buildManifest(entries, '0.12.0', { ...site[lang], next: '0.13.0' });
      expect(ahead.version).toBe('0.12.0');
      expect(ahead.next).toBe('0.13.0');
      for (const part of ['0.12.0', '0.13.0', `@mimi-ng/cli/dist/catalog.${lang}.json`]) {
        expect(ahead.notice).toContain(part);
      }
      const notice = aheadNotice(lang, '0.12.0', '0.13.0');
      const files = buildLlms(entries, text, { ...site[lang], notice });
      for (const file of [files.index, files.full]) {
        expect(file.indexOf(notice)).toBeGreaterThan(0);
        expect(file.indexOf(notice)).toBeLessThan(600);
      }
      // Sin próxima versión (y en el catálogo del paquete), ni los campos ni la frase.
      const same = buildManifest(entries, '0.13.0', site[lang]);
      expect('next' in same || 'notice' in same).toBe(false);
      expect(buildLlms(entries, text, site[lang]).index).toBe(
        files.index.replace(`${notice}\n\n`, ''),
      );
    }
  });

  it('en texto plano: sin enlaces de la plantilla ni referencias internas del repo', () => {
    const text = JSON.stringify([es, en]);
    expect(text).not.toMatch(/\]\(\/docs\//);
    expect(text).not.toMatch(/docs\/(auto|plan|spec|historial)/);
    expect(text).not.toMatch(/[A-Z]:\\\\|\/Users\/|\/home\//);
    expect(text).not.toMatch(/\b(R|M)\.\d+\b|\bG\d+\.\d+\b|\b1\.0-\d+\b|\bPD-\d+\b|\bIA\.\d\b/);
  });
});

describe('los cuatro campos en llms.txt y en los .md (IA.1)', () => {
  const es = buildLlms(CONTENT_ES, LLMS_TEXT_ES, { nav: DOCS_NAV_ES });
  const en = buildLlms(CONTENT_EN, LLMS_TEXT_EN, {
    nav: DOCS_NAV_EN,
    prefix: '/en',
    t: SITE_TEXT_EN,
  });
  const cases = [
    { output: es, entries: pieces(CONTENT_ES), not: 'Cuándo no usarlo' },
    { output: en, entries: pieces(CONTENT_EN), not: 'When not to use it' },
  ];

  it('cada pieza lleva los suyos', () => {
    const missing: string[] = [];
    for (const { output, entries } of cases) {
      for (const { path, page } of entries) {
        const file = output.files.find((f) => f.path === `${path}.md`)!;
        const texts = [
          page.purpose,
          ...page.whenToUse,
          ...page.whenNotToUse.map((w) => w.when),
          page.keywords.join(', '),
        ];
        for (const text of texts) {
          if (!file.content.includes(text)) missing.push(`${file.path}: ${text}`);
          if (!output.index.includes(text)) missing.push(`llms.txt: ${path}: ${text}`);
        }
      }
    }
    expect(missing).toEqual([]);
  });

  it('el «cuándo no» nombra la pieza: enlazada en el .md, por su nombre en llms.txt', () => {
    const select = es.files.find((f) => f.path === '/docs/components/select.md')!;
    const line =
      '- Una opción entre pocas, siempre a la vista: [Radio Group](https://ng.mimiworks.dev/docs/components/radio-group)';
    expect(select.content.includes(line)).toBe(true);
    expect(es.index.includes('Una opción entre pocas, siempre a la vista → Radio Group')).toBe(
      true,
    );
    for (const { output, not } of cases) {
      expect(output.index.split(`\n  - ${not}: `)).toHaveLength(IDS.size + 1);
    }
  });

  it('llms.txt lleva al manifiesto de su idioma', () => {
    expect(es.index.includes('(https://ng.mimiworks.dev/mimi.json)')).toBe(true);
    expect(en.index.includes('(https://ng.mimiworks.dev/en/mimi.json)')).toBe(true);
  });
});
