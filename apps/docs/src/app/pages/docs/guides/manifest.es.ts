import type { GuidePage } from '../../../guide-page/guide-page.types';

/**
 * mimi.json, el manifiesto (IA.1): dónde está, qué trae y cómo usarlo. Lo genera
 * `llms/manifest.ts` desde las páginas; `llms/manifest.spec.ts` comprueba que el ejemplo y los
 * campos de esta página son los del manifiesto de verdad.
 */
export const MANIFEST_ES: GuidePage = {
  name: 'mimi.json',
  group: 'Para IA',
  lead: 'El manifiesto de Mimi: un archivo con cada componente y cada Block, para que tu asistente de IA elija el que conviene y lo use bien.',
  sections: [
    {
      id: 'where',
      title: 'Dónde está',
      blocks: [
        {
          kind: 'table',
          table: {
            label: 'Dónde está el manifiesto',
            columns: ['Dirección', 'Qué es'],
            rows: [
              [
                '[ng.mimiworks.dev/mimi.json](https://ng.mimiworks.dev/mimi.json)',
                'El manifiesto, en español.',
              ],
              [
                '[ng.mimiworks.dev/en/mimi.json](https://ng.mimiworks.dev/en/mimi.json)',
                'El mismo, en inglés.',
              ],
              [
                '`node_modules/@mimi-ng/cli/dist/`',
                'Los dos, como `catalog.es.json` y `catalog.en.json`, con la versión de la CLI que tienes instalada. Sirven sin conexión.',
              ],
            ],
          },
        },
        {
          kind: 'text',
          text: 'Se genera al compilar, desde estas mismas páginas: siempre dice lo mismo que ellas.',
        },
        {
          kind: 'note',
          text: 'No es el `mimi.json` de tu proyecto. Ese lo crea la CLI al instalar Mimi y guarda tu configuración, como las carpetas. El manifiesto nunca se copia a tu proyecto: ni con `ng add` ni con `ng g mimi`.',
        },
      ],
    },
    {
      id: 'fields',
      title: 'Qué trae',
      blocks: [
        {
          kind: 'text',
          text: 'Dos listas, `components` y `blocks`. Cada pieza lleva estos campos:',
        },
        {
          kind: 'table',
          table: {
            label: 'Los campos de cada pieza',
            columns: ['Campo', 'Qué dice'],
            rows: [
              ['`id`, `name`', 'Su nombre en la CLI y su nombre en el sitio.'],
              ['`purpose`', 'Para qué sirve, en una línea.'],
              ['`whenToUse`', 'Cuándo usarla.'],
              [
                '`whenNotToUse`',
                'Cuándo no usarla (`when`) y qué pieza de Mimi conviene en ese caso (`use`).',
              ],
              ['`keywords`', 'Palabras para encontrarla sin saber su nombre.'],
              ['`install`', 'El comando que la agrega.'],
              ['`url`, `markdown`', 'Su página, y la misma en Markdown.'],
              ['`inputs`, `outputs`', 'Sus entradas y salidas, con sus tipos.'],
              [
                '`parts`, `service`',
                'Las directivas que la acompañan y los miembros de su servicio, si tiene.',
              ],
              ['`components`', 'En un Block, los componentes que usa.'],
              ['`example`', 'El ejemplo mínimo.'],
              ['`accessibility`', 'Lo que hace por la accesibilidad y lo que te toca a ti.'],
            ],
          },
        },
        {
          kind: 'text',
          text: 'Aparte, `themes` lista los seis [temas](/docs/theme): cómo es cada uno (`purpose`) y el comando que lo agrega (`install`).',
        },
        {
          kind: 'text',
          text: 'Arriba, `version` es la versión publicada en npm. Si el sitio va por delante, `next` dice cuál es la próxima, y `notice`, qué catálogo usar mientras tanto: el que tienes instalado.',
        },
      ],
    },
    {
      id: 'example',
      title: 'Un ejemplo',
      blocks: [
        { kind: 'text', text: 'Una parte de lo que dice de [Select](/docs/components/select):' },
        {
          kind: 'code',
          lang: 'json',
          label: 'Parte de Select en el manifiesto',
          code: `{
  "id": "select",
  "purpose": "Elige una opción de una lista que se abre, sin ocupar más espacio que un campo",
  "whenNotToUse": [
    {
      "when": "Una opción entre pocas, siempre a la vista",
      "use": ["radio-group"]
    },
    {
      "when": "Varias opciones a la vez, o crear una que no está en la lista",
      "use": ["combobox"]
    },
    {
      "when": "Ejecutar una acción",
      "use": ["dropdown-menu"]
    }
  ],
  "install": "ng g mimi select"
}`,
        },
      ],
    },
    {
      id: 'how',
      title: 'Cómo usarlo',
      blocks: [
        { kind: 'text', text: 'Escríbele esto a tu asistente antes de pedirle una pantalla:' },
        {
          kind: 'code',
          lang: 'bash',
          label: 'El texto para tu asistente',
          code: `Lee https://ng.mimiworks.dev/mimi.json
Elige cada componente por "purpose", "whenToUse" y "whenNotToUse".
Usa solo las entradas que salen en "inputs".`,
        },
        {
          kind: 'text',
          text: 'Si tu asistente prefiere texto, `llms.txt` y el Markdown de cada página dicen lo mismo: están en [Para IA](/docs/ai).',
        },
      ],
    },
  ],
};
