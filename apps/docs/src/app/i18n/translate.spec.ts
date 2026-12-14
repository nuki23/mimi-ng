import { describe, expect, it } from 'vitest';
import { isProseValue, missingTranslations, translate } from './translate';

describe('translate (1.0-22)', () => {
  const es = {
    name: 'Badge',
    lead: 'Etiqueta corta.',
    install: 'badge',
    examples: {
      sizes: [{ id: 'sizes', title: 'Tamaños', sentence: 'Tres tamaños.', source: 'código' }],
    },
    api: {
      inputs: [
        { name: 'size', type: "'sm' | 'md'", default: "'md'", description: 'El alto.' },
        {
          name: 'label (en la pestaña)',
          type: 'string',
          default: 'la del campo',
          description: 'x',
        },
      ],
    },
  };

  it('pone los textos de la traducción y deja el resto (código, ids) como está', () => {
    const page = translate(es, {
      lead: 'Short label.',
      examples: { sizes: [{ title: 'Sizes', sentence: 'Three sizes.' }] },
    });
    expect(page.lead).toBe('Short label.');
    expect(page.examples.sizes[0]).toEqual({
      id: 'sizes',
      title: 'Sizes',
      sentence: 'Three sizes.',
      source: 'código',
    });
    expect(page.install).toBe('badge');
    // Lo que falta queda en español.
    expect(page.api.inputs[0].description).toBe('El alto.');
  });

  it('missingTranslations nombra los textos sin traducir, y no el código', () => {
    expect(missingTranslations(es, { lead: 'Short label.' })).toEqual([
      'examples.sizes.0.title',
      'examples.sizes.0.sentence',
      'api.inputs.0.description',
      'api.inputs.1.name',
      'api.inputs.1.default',
      'api.inputs.1.description',
    ]);
  });

  it('isProseValue: la prosa en español sí; un valor o un tipo, no', () => {
    for (const prose of [
      'la del campo',
      "'md' (o el del contenedor con mimiSize)",
      'label (en la pestaña)',
      'tono natural',
      'círculo',
      'T | null (T[] con multiple)',
    ]) {
      expect(isProseValue(prose), prose).toBe(true);
    }
    for (const value of [
      "'md'",
      'false',
      'T | null · T[]',
      'string',
      '—',
      "''",
      '8px',
      "'la del'",
    ]) {
      expect(isProseValue(value), value).toBe(false);
    }
  });
});
