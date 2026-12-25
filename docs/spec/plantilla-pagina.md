# Plantilla de las páginas de componentes

[← Spec, sección 10 (Showcase)](../spec.md#10-showcase-appsdocs)

**Variante A, completa.** Decidido por el usuario el 14/11/2026 (PD-4 y PD-4c; el texto con el que se decidió está en `docs/historial/docs-paginas/plan.md` y `parte-c.md`). Es la regla para todas las páginas de `/docs/components/…`, las de hoy y las futuras. Los Blocks tienen su propia plantilla (`pages/docs/blocks/block-doc.ts`) y su configuración (`BlockPage`; abajo, «Plantilla del sitio»). Desde el 08/12/2026 todas las páginas usan la plantilla del sitio de la 1.0-20 (abajo), la única.

## Cómo se impone

- **Una página es una configuración, no HTML.** `pages/docs/components/<nombre>/<nombre>.page.ts` exporta una constante `DocPage`; `<nombre>-page.ts` (el componente de la ruta) solo pinta `<app-doc-page [page]="page" />` (y, si el componente tiene textos, aplica su proveedor en español en `providers`). No hay `<nombre>-page.html`. Las páginas no escriben encabezados: el orden, los nombres y los `id` los pone `<app-doc-page>`.
- **La prueba:** `apps/docs/src/app/doc-page/doc-pages.spec.ts`. Falla si una carpeta de `pages/docs/components/` (o un ítem `ready` del menú en `/docs/components/`) no tiene su configuración, si su `*-page.ts` hace otra cosa, si queda un `*-page.html`, si falta una sección obligatoria, si al pintarla el orden de los h2 y los h3 no es el de la plantilla, si un ejemplo no tiene su frase delante, si pasa de un límite (abajo) o si hay nombres internos en el texto visible.
- **Aviso en desarrollo:** `<app-doc-page>` llama a `validateDocPage` y escribe en la consola `[Mimi docs] <Nombre>: …` por cada cosa que no cumple, antes de pasar la prueba.
- **Todas las páginas con la plantilla** (desde el 14/11/2026): la lista de pendientes de la migración (DP.0 a DP.5) se vació y se quitó de la prueba. Cada carpeta de `pages/docs/components/` tiene que estar registrada en `PAGES` de `doc-pages.spec.ts` con su `<nombre>.page.ts`: un componente nuevo sin página con la plantilla hace fallar la prueba.
- **Excepciones:** `EXCEPTIONS` de la prueba, con la regla y la razón. **Cada una la aprueba el usuario** y se anota abajo, en «Excepciones aprobadas», con su fecha. Si una página no cabe, primero se rediseña el ejemplo (o se parte en dos archivos con `files`, o pasa a un Block); la prueba no se cambia por cuenta propia.

## Piezas (`apps/docs/src/app/doc-page/`)

| Archivo             | Qué es                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `doc-page.types.ts` | `DocPage`, `DocExample`, `ApiRow`, `OutputRow`, `PartRow`; las categorías, las secciones y sus `id`; `DOC_PAGE_VARIANT` y `DOC_PAGE_LIMITS`.                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `doc-page.rules.ts` | `validateDocPage(page): string[]` y las medidas (palabras, frases, líneas, líneas de la plantilla de «Uso»).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `doc-page.ts`       | `<app-doc-page [page]>`: pinta siempre `<app-doc-page-v2>` (`doc-page-v2.ts/html`, la plantilla de componente de la 1.0-20, abajo) dentro de un `<article>` (las clases de `components.css` van con `@scope (article, …)`), y avisa en desarrollo. Cada ejemplo lo pinta `<app-example-card>` (`page-v2/example-card.ts`), con el componente creado por `ViewContainerRef.createComponent`. **No** se usan `NgComponentOutlet` ni `NgTemplateOutlet`: su módulo de `@angular/common` pasaba al JS inicial (+3,7 kB, medido el 14/11/2026; la misma trampa de la vista previa de los Blocks, spec 10). |
| `api-table.ts`      | `<app-api-table kind="inputs \| outputs \| parts">` con las columnas fijas.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `more.ts`           | `<app-more summary>`: `<details>` nativo, cerrado por defecto.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `install-extras.ts` | «Qué instala»: otros ítems que copia, paquetes de npm y CSS, sin lo que ya trae `ng add`. Lee `install-map.json`, un mapa reducido del registro (solo los componentes y solo eso) que genera `apps/docs/scripts/install-map.mjs` en `pnpm build:docs` (y a mano, tras cambiar el registro); va en el repo y `doc-page.spec.ts` falla si no coincide con `packages/cli/src/registry.json` (la prueba lo lee con el alias `@mimi-ng/cli/registry.json`; el sitio, no).                                                                                                                                  |
| `doc-text.ts`       | `<app-doc-text [text]>`: lo que va entre comillas invertidas en un texto de la configuración se pinta como `<code>`, y `[texto](/ruta)` como un enlace interno con `routerLink` (solo rutas del sitio; decidido por el usuario el 14/11/2026, para enlazar las páginas hermanas: Input y Textarea, Select y Combobox, Checkbox y Switch). Sin HTML: el texto nunca se interpreta. `doc-pages.spec.ts` comprueba que cada enlace va a una página `ready` del menú; las palabras cuentan solo el texto del enlace.                                                                                      |

Las clases de `doc-page/` van en `components.css` (no en el CSS global): solo las usan las páginas de componentes.

## Reglas comunes

1. **Orden fijo.** Una sección que no aplica se omite: nunca cambia de lugar ni de nombre.
2. **Nombres e `id` fijos:**
   - h2: `Instalación` (`installation`), `Uso` (`usage`), `Ejemplos` (`examples`), `Accesibilidad y teclado` (`accessibility`) y `API` (`api`);
   - h3 de API: `Entradas` (`inputs`), `Salidas` (`outputs`), `Piezas` (`parts`), `Servicio` (`service`, opcional), `Textos` (`texts`) y `Variables CSS` (`tokens`);
   - el h3 de las pestañas de formularios: `Formularios` (`forms`).
3. **Cabecera:** el h1 con el nombre del menú (`DocPage.name` igual al título de `docs-nav.ts`) y **una frase de 12 a 25 palabras**, nominal («Botón para…»): qué es y para qué sirve, sin enumerar todas sus funciones.
4. **Demo principal**, sin título y antes de Instalación: **un** ejemplo realista del caso común, con su frase y con Vista y Código, de **60 líneas como máximo** (sumando sus archivos).
5. **Instalación:** el comando y el desplegable «Qué instala», generado desde el registro. Nada de versiones exactas: van en Fundamentos.
6. **Uso:** el código mínimo (**12 líneas** de plantilla, la medida de R.24) y, si hace falta, una nota de **dos frases y 20 palabras como máximo**. Nada de cómo está hecho por dentro. Una explicación para el usuario de más de tres frases va en un desplegable debajo (`usage.more`: un título y una lista, numerada si es un orden), como el orden de los mensajes de error de Form Field (Parte C del plan: los h2 propios de Form Field pasan «a un ejemplo `advanced` y a un desplegable en Uso»).
7. **Cada ejemplo** lleva un h3 y **una frase de 25 palabras como máximo**, distinta del título: qué muestra y, si hace falta, cómo probarlo. En presente o en imperativo, sin nombres internos.
8. **Los ejemplos van en un orden fijo**, por categoría (`DocPage.examples`), solo con las que aplican:
   1. `sizes`: Tamaños
   2. `variants`: Variantes (los tonos dentro)
   3. `states`: Estados (deshabilitado, solo lectura, carga y error, en **un** ejemplo)
   4. `forms`: las pestañas de R.13 (`DocPage.forms`, obligatorio si el componente está en `FORMS_SPECS`). **No hay ejemplos vivos que repitan las pestañas**, salvo uno de validación si el control tiene algo propio (Input OTP, Slider de rango).
   5. `advanced`: Casos avanzados
   6. `custom`: Personalizar con `class`
   7. `alternatives`: Alternativas (`[options]` en Select y Combobox)
9. **Los ejemplos son cortos:** **80 líneas como máximo** por archivo. Si un caso necesita más, se parte en dos archivos (`files`) o pasa a un Block. Un ejemplo puede llevar otro en un desplegable (`more`; por ejemplo, la matriz variante × tono), que cuenta como ejemplo vivo.
10. **API:** columnas fijas `Entrada | Tipo | Por defecto | Descripción`, `Salida | Tipo | Descripción`, `Pieza | Selector | Para qué` y `Miembro | Tipo | Descripción`. **Servicio** (`api.service`; PD-8, decidido por el usuario el 14/11/2026) es la API del servicio y de su referencia (`MimiDialogService.open(…)`, `MimiDialogRef.close(…)`, un token como `MIMI_DIALOG_DATA`), para los componentes que se usan también por código: Dialog, y Toast, Confirm y Command al migrarse; descripciones de **20 palabras como máximo**; los `data-*` en una línea debajo de Entradas (`api.dataAttributes`). **Textos** (`DocPage.texts`, una lista de proveedores `{ constant, provider, path, note? }`: varios si el componente usa los textos de otro, como el chip en el Combobox múltiple) es obligatorio si el componente tiene `<nombre>-texts.ts` en ui-core o la página aplica un `provideMimi…Text`; la frase y el código los arma `<app-doc-page>`; **Variables CSS** (`DocPage.tokens`: una tabla o una lista, la primera la del componente y las demás las de lo que usa por dentro, como el chip en Tags Input y Combobox o Progress en File Upload; PD-9, decidido por el usuario el 14/11/2026), si el componente tiene tabla en `component-tokens.ts`.
11. **Fuera de la página:** decisiones y rodeos internos (a la spec); versiones, atajos que se quitan y migraciones (al CHANGELOG); notas para el revisor. La prueba rechaza en el texto visible `rodeo`, `@angular/aria`, `@angular/cdk`, `CDK` y «decidido por defecto» (fuera de «Qué instala»).
12. **Desplegable** (`<app-more>`, cerrado): «Qué instala», el ejemplo `more` de un ejemplo, las explicaciones largas de Uso (`usage.more`) y lo que pase de 6 viñetas de accesibilidad (`accessibility.more`). Los nombres internos de la regla 11 tampoco van en estos desplegables (salvo «Qué instala»).

## Límites de la variante A (`DOC_PAGE_LIMITS`)

| Qué                                                                       | Límite       |
| ------------------------------------------------------------------------- | ------------ |
| Ejemplos vivos (sin la demo; los de un desplegable cuentan)               | 8            |
| Palabras de la frase de cabecera                                          | de 12 a 25   |
| Palabras de la frase de cada ejemplo                                      | 25           |
| Palabras de la nota de «Uso» y de cada descripción de la API              | 20           |
| Frases de la nota de «Uso»                                                | 2            |
| Líneas de la plantilla del bloque «Uso»                                   | 12           |
| Líneas del archivo de cada ejemplo / de la demo                           | 80 / 60      |
| Viñetas visibles de «Accesibilidad y teclado» (al menos una)              | 6            |
| Prosa visible fuera de la API (cabecera, «Cuándo», nota, frases, viñetas) | 400 palabras |

## Cómo se escribe una página

```ts
// pages/docs/components/button/button.page.ts
export const BUTTON_PAGE: DocPage = {
  name: 'Button',
  lead: 'Botón para las acciones de una página…',
  demo: { id: 'demo', title: '', sentence: '…', component: ButtonDemoExample, source: demoSource },
  install: 'button',
  usage: { code: USAGE, note: '…' },
  examples: { sizes: [{ id: 'sizes', title: 'Tamaños', sentence: '…', component: …, source: … }] },
  accessibility: { points: ['Enter y Espacio activan…'] },
  api: { inputs: [...], dataAttributes: ['data-variant', 'data-tone', 'data-size'] },
  tokens: 'button',
};

// pages/docs/components/button/button-page.ts (la ruta no cambia)
@Component({
  selector: 'app-button-page',
  imports: [DocPageView],
  template: '<app-doc-page [page]="page" />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ButtonPage {
  protected readonly page = BUTTON_PAGE;
}
```

- El código de cada ejemplo se importa también como texto (`with { loader: 'text' }`, spec 10): lo que se ve en Código es lo que corre.
- **Escape para lo que no encaja:** solo `advanced` (un ejemplo más), `accessibility.more`, `usage.note` o `usage.more`. No hay un campo de HTML libre.
- Una página nueva: su `<nombre>.page.ts`, el envoltorio de una línea y su registro en `PAGES` de `doc-pages.spec.ts`; su `*-page.spec.ts` incluye `it('cumple la plantilla', () => expect(validateDocPage(<NOMBRE>_PAGE)).toEqual([]))`.

### Los cuatro campos para elegir (IA.1, 20/12/2026)

Obligatorios en cada componente (`DocPage`) y en cada Block (`BlockPage`), en español y en inglés. Son `PieceGuide`, en `doc-page/piece-guide.ts`:

```ts
purpose: 'Elige una opción de una lista que se abre, sin ocupar más espacio que un campo',
whenToUse: ['Un valor de una lista conocida: país, categoría o estado', …],
whenNotToUse: [{ when: 'Una opción entre pocas, siempre a la vista', use: ['radio-group'] }, …],
keywords: ['lista desplegable', 'elegir', 'opciones', …],
```

- **`whenNotToUse` siempre nombra en `use` la pieza de Mimi que sí conviene**, por su id. Si ninguna conviene, el caso no se escribe.
- **Cortos y concretos:** `purpose`, 20 palabras; cada caso, 22, y cuatro como máximo; de 4 a 10 palabras clave, en minúsculas, como las buscaría alguien que no sabe el nombre. Sin punto final.
- **El inglés** (`.en.ts`) lleva `purpose`, `whenToUse`, `keywords` y solo el `when` de cada «cuándo no»: `use` no se traduce.
- **Dónde salen:** los cuatro van al `.md` (y a «Copiar como Markdown»), a `llms.txt` y al manifiesto (spec 5, «El manifiesto para IA»). Desde el estilo Mimi (24/12/2026), `whenToUse` y `whenNotToUse` se ven también en la página del componente, en «Cuándo usarlo» y «Cuándo no» (abajo, «Componente»), y cuentan en las 400 palabras de prosa. La página de un Block no los muestra: su diseño aprobado no los tiene.
- Los comprueba `llms/manifest.spec.ts`: falla si falta uno en cualquiera de los dos idiomas, si un «cuándo no» no nombra ninguna pieza o si nombra una que no existe.

## Excepciones aprobadas

Ninguna.

## Guías (plantilla de guías)

Tanda 3 de la 0.9.0 (02/12/2026, modo autónomo); todas las guías desde el 08/12/2026 (1.0-20, segunda parte). Las páginas que no son de un componente usan la **plantilla de guías**, la misma idea que la de componentes: una configuración, no HTML. Son catorce: Introducción, Instalación, Tema, Fundamentos, Personalización, Tamaños, Estados, Formularios (G5.13, 14/12/2026), Iconos, Accesibilidad, Compatibilidad, Migrar desde PrimeNG / NG-ZORRO, Para IA (1.0-25, 18/12/2026) y mimi.json (IA.1, 20/12/2026; `/docs/ai/manifest`).

- **Piezas** (`apps/docs/src/app/guide-page/`):
  - `guide-page.types.ts`: `GuidePage`, `GuideSection`, `GuideBlock`, `GUIDE_LIMITS`;
  - `guide-page.rules.ts`: `validateGuidePage`;
  - `guide-page.ts`: `<app-guide-page [page]>`, con la plantilla de guía (abajo);
  - `guide-blocks.ts`: los bloques;
  - `guide-live.ts`: la directiva de los bloques `live`.
- **Bloques:**
  - párrafo, nota, lista (numerada o no), código y h3 (`subtitle`);
  - tabla: con `th scope="col"` y `scope="row"`, dentro de una región con nombre que se desplaza;
  - los de la plantilla de guía: `details`, `cards`, `steps` y `links`.
  - Los textos usan la marca de `<app-doc-text>` (código y enlaces internos); no hay negrita.
- **Partes en vivo (`live`; 08/12/2026):** `{ kind: 'live', component, label }` pinta un componente del sitio dentro de la sección. Lo crea `GuideLive` con `ViewContainerRef.createComponent`, no con `NgComponentOutlet`, por lo mismo que los ejemplos. En «Copiar como Markdown» sale como «_(label: interactivo, en el sitio.)_».
  - Lo usan Tamaños (`SizesDemo`), Estados (`StatesGrid`, `StatesScroll`) y Tema (`ThemeCustomize`, `ThemePreview`, `ThemeExport`). Las tres de Tema comparten el estado del editor con la página por el token `THEME_EDITOR`.
  - **Con texto que también sirve leído (`markdown`; 1.0-25, 18/12/2026):** un bloque `live` puede llevar `markdown`, una lista de bloques con lo que dice la pieza; el Markdown y el `.md` los usan en vez de la etiqueta, y los límites y enlaces se comprueban igual. Lo usa Para IA (`AiFlow`, `AiLevels`, `AiFiles`, `AiInstall`, `AiCommands`, `AiCheck`, `AiTools`), con los textos de las piezas y los del Markdown en el mismo sitio (`guides/ai/ai-text.es.ts` y `.en.ts`).
  - Solo Estados, Formularios y Para IA cargan `components.css` (M.23; `COMPONENTS_PREFIXES` de `core/components-styles.ts`). Las demás guías no lo cargan, y sus ejemplos de código enlazan la página del componente.
- **Ejemplo con pestañas (`example`; G5.13, 14/12/2026):** `{ kind: 'example', component, label, tabs: [{ name, code }] }` pinta la vista previa viva de `component` en una tarjeta (como los ejemplos de los componentes; en `/en`, con `lang="es"`, porque las demos están en español) y, debajo, el código en pestañas de Tabs (`[aria-label]` «Tipo de formulario», como «Con formularios» de las páginas de componentes). Lo usa Formularios: una pestaña Signal Forms (la vista previa) y otra Reactive Forms.
  - Cada código es el archivo entero del ejemplo, importado como texto: **80 líneas como máximo por pestaña** (como los ejemplos de los componentes) y **dos pestañas como mínimo**. Los archivos van en `pages/docs/guides/<guía>/`, que `styles.css` excluye y `components.css` incluye (sus clases van a la hoja de componentes), y la guía va en `COMPONENTS_PREFIXES`.
  - En «Copiar como Markdown», cada pestaña sale como su nombre en negrita y su código.
  - Lo comprueban `guide-pages.spec.ts` (límites, pestañas, Markdown) y una prueba de los ejemplos (`guides/forms/forms-examples.spec.ts`: que validan y envían).
- **El estado de una sección (`status`; 1.0-25, 18/12/2026):** `'available'` pone un Badge «Disponible» (`success`) junto al título y `'soon'`, «Pronto» (`secondary`); el índice de la página lleva el título solo y el Markdown, la palabra entre paréntesis. Regla de Para IA: lo que lleva «Pronto» se cuenta en futuro, sin botón de copiar, sin fechas y con sus resultados `inert`. Cuando una parte salga, se cambia su `status` y su ítem del menú.
- **Límites:** la frase de cabecera, de 12 a 30 palabras; un párrafo o una nota, 90 palabras; un bloque de código, 40 líneas (el de un `example`, 80 por pestaña); los `id`, en kebab-case y únicos; los títulos, sin comillas invertidas; nada de «rodeo» ni «decidido por defecto».
- **Una guía nueva:**
  - los archivos: `pages/docs/guides/<nombre>.es.ts` (la configuración con sus textos, D12) y `<nombre>-page.ts` (pinta `<app-guide-page>`); los datos que no son texto, en `<nombre>.data.ts`;
  - el registro: su ruta en `docs.routes.ts`, su ítem `ready` en `docs-nav.ts`, su enlace en «Guías» de Introducción y su entrada en `GUIDES` de `guide-page/guide-pages.spec.ts`;
  - esa prueba comprueba todo eso y que no quede ninguna guía pendiente.

## Plantilla del sitio (1.0-20, 08/12/2026)

Diseño aprobado por el usuario el 08/12/2026: `docs/diseno/sitio-nuevo.md` («Plantilla de componente», «de Block» y «de guía»).

- **Es la única plantilla del sitio:** desde la segunda parte de la 1.0-20 (08/12/2026) la usan las 44 páginas de componentes, los 9 Blocks y las 11 guías. Ya no hay interruptor `layout` ni plantilla vieja.
- **Layout** (`layout/docs-layout.*`): sin migas, el contenido de 820 px como máximo y «En esta página» con «Recursos» (código fuente y CHANGELOG; `layout/page-resources.ts`).

- **Piezas** (`apps/docs/src/app/page-v2/`): `page-head.ts` (la etiqueta del grupo en las guías, el h1, «Copiar como Markdown» y las flechas redondas a la página anterior y la siguiente del menú, con `aria-label` «Anterior: X» / «Siguiente: X»; el aviso de copiado va en un `role="status"`), `page-pager.ts` (el pie, un `nav` con nombre), `folded-code.ts` (el código plegado: unas líneas con un difuminado y «Ver código», con `aria-expanded` y `aria-controls`; abierto, «Copiar» y «Ocultar»; el código está siempre entero en la página; el difuminado es el `.fade` del diseño, 64 px, de transparente al fondo del bloque, sólido desde el 70 %, con el botón abajo y centrado; plegado mide 102 px —el relleno, una línea entera y el difuminado—, y no 84 px como el lienzo, para que el botón no tape una línea que todavía se lee, 08/12/2026), `section-menu.ts` (por debajo de `lg`, encima del título: «Componentes · Button», «Blocks · Inicio de sesión» o «Docs · Instalación»; `ButtonMovil.dc.html`, 08/12/2026). Abre una hoja inferior de borde a borde con el Command de Mimi: «Filtrar…» con el foco, la lista de la sección con la página actual marcada («Actual», el `shortcut` de Command) y a la vista, y los Blocks también por su id (`keywords`). Elegir otra página navega. Escape borra el texto, y con el campo vacío cierra la hoja y devuelve el foco al botón. Command corta la propagación de Escape, así que la directiva `EmptyEscape` lo escucha en la fase de captura. El botón, cada opción y el campo miden 44 px, `example-card.ts` (la tarjeta de un ejemplo: la vista previa y su código plegado) y `markdown.ts` (lo que copia «Copiar como Markdown»: la **página entera**, el mismo texto que su `.md`; ver «`llms.txt` y el `.md` de cada página», abajo).
- **`llms.txt` y el `.md` de cada página** (1.0-18, 14/12/2026; D-6): `pnpm build:docs`, después de `ng build`, corre `apps/docs/scripts/llms.mjs`, que escribe en `dist/docs/browser` `llms.txt` (el índice, con el formato de llmstxt.org: una sección por grupo del menú y una línea por página con su frase de cabecera; desde la IA.1, la línea de un componente o un Block lleva para qué sirve y, debajo, cuándo usarlo, cuándo no y sus palabras clave), `llms-full.txt` (todas las páginas, en el orden del menú, separadas por `---`) y un `.md` por página (`/docs/components/button.md`). El script lee las configuraciones (`DocPage`, `GuidePage`, `BlockPage`) con un cargador propio: `typescript` transpila cada archivo a CommonJS, los alias de `tsconfig.base.json` se resuelven a mano y los imports `with { loader: 'text' }` se leen como texto; `@angular/compiler` se carga primero porque `@lucide/angular` viene compilado en parcial. Desde la IA.1, los componentes de los ejemplos y los íconos no se cargan de verdad (solo hace falta su texto): pasó de 60 s a unos 10 s, con la misma salida. Escribe también el manifiesto, `mimi.json`; y con `--catalog <carpeta>`, solo el de la CLI. Sin dependencias nuevas. La lista de páginas está en `apps/docs/src/app/llms/content.ts` (no la importa la app) y los archivos los arma `llms/llms.ts`, con las funciones de `markdown.ts`: el `.md` y «Copiar como Markdown» son el mismo texto. El `.md` de un componente lleva la página entera salvo lo visual (la demo y los controles de «Uso»): uso, instalación, cada ejemplo con su código, Formularios, Personalización (las variables CSS), la API, Accesibilidad y Relacionados; el de un Block, también sus archivos. `PageHead` pone en el `<head>` `<link rel="alternate" type="text/markdown">` y `<link rel="describedby">` al `.md` de la página y los quita al salir: sin prerender (la 5.14, que decide el usuario: trae `@angular/ssr`) solo los ven los navegadores y los agentes que ejecutan JavaScript. Lo comprueba `llms/llms.spec.ts`: cada página del menú tiene su `.md` y su línea, «Copiar como Markdown» copia el mismo texto (un componente, una guía y un Block) y no hay rutas personales, correos reales ni referencias internas del repo (números de tarea o de decisión).
- **Componente** (`doc-page/doc-page-v2.*`), en este orden:
  - «Cuándo usarlo» y «Cuándo no» (estilo Mimi, 24/12/2026; `when-to-use.ts`): dos cajas justo debajo de la descripción, con `whenToUse` y `whenNotToUse`; cada «cuándo no» enlaza a la pieza que conviene. Sus títulos son h2 sin `id`: «En esta página» empieza en «Uso»;
  - Uso: la demo y sus controles;
  - Instalación;
  - Ejemplos: por tipo, cada uno con su h3, su frase y su tarjeta;
  - Personalización, si tiene variables;
  - API: Entradas, Salidas, Partes, Servicio y **Textos**;
  - Accesibilidad;
  - Componentes relacionados (`related` en la configuración);
  - el pie.
  - **Textos** (el proveedor de textos; 08/12/2026) va como último h3 de API, después de Servicio. Es el mismo orden de los h3 de API de arriba; las variables, en cambio, tienen su propio h2 (Personalización).
- **Controles en «Uso»** (D-3, decidido por el usuario el 08/12/2026; `page-v2/playground.ts`, `DocPage.playground`):
  - **El panel:** el botón «Opciones del ejemplo» (ícono de 32 px, arriba a la derecha de la demo, con `aria-expanded` y `aria-controls`) abre debajo de la demo un panel en rejilla. Cada entrada con opciones va como un Toggle Group de Mimi, o como un Select de Mimi si tiene muchas opciones largas (más de 4 y más de 28 caracteres en total, como `tone` de Button; decisión 4 (a) del usuario, 09/12/2026); los booleanos van juntos, como Switch, en el grupo «Estado».
  - **De dónde salen:** `playground.inputs` dice qué entradas se controlan. Con un nombre, sale de `api.inputs`: las opciones salen del tipo (`'a' | 'b'` o `boolean`) y el valor inicial, del primer literal de `default`. Con un objeto, se describe ahí (el `disabled` nativo de Input, que no está en la API). `options` limita las opciones y `values` da los valores iniciales.
  - **La demo:** cambia en vivo, porque la demo de «Uso» tiene una entrada por cada control. El código de «Uso» muestra los atributos elegidos, en `{attrs}`; una entrada cuyo atributo va en otro elemento tiene su propio lugar, `{attrs:<nombre>}` (Password: `disabled` en el `<input>`).
  - **El tamaño empieza en «Auto»** (09/12/2026): su primera opción, marcada al empezar, con la frase «Hereda el tamaño del contenedor; en este sitio es sm.» debajo (`aria-describedby`), **solo mientras «Auto» está elegida** (desde el 09/12/2026, tanda de calidad; con sm, md o lg, la frase y su `aria-describedby` se quitan). Una entrada de `playground.inputs` necesita su etiqueta en `site.ts` (`playground.labels`): lo comprueba `validatePlayground`. Con «Auto», la demo no recibe `size` (hereda el `sm` del sitio) y el código no lo lleva; con sm, md o lg, la demo y el código llevan `size="…"`.
  - **Los booleanos que valen `true` por defecto** (la flecha de Popover, la X de Sheet) no salen en el panel (decisión 1 (a) del usuario, 09/12/2026).
  - Un componente sin nada que controlar no lleva `playground` y no muestra el botón.
  - **Las pruebas:** `doc-pages.spec.ts` comprueba con `validatePlayground` que cada entrada controlada esté en la API y en la demo.
- **Block** (`app-block-doc`; la configuración es un `BlockPage` en `pages/docs/blocks/<id>.block.ts`, y `<id>-page.ts` solo pinta `<app-block-doc [block]="block" />`, 08/12/2026; la lee el script de `llms.txt` de la 1.0-18, D-6). Pinta la cabecera nueva (el título es el nombre del Block en el menú del sitio, «Inicio de sesión», con el id en mono al lado; D-4, decidido por el usuario el 08/12/2026: los nombres están en `layout/docs-nav.ts`, no en el registro de la CLI; el menú lateral y el buscador usan los mismos), la vista previa y los selectores de siempre, Instalación, Uso, Componentes que usa, el código de cada archivo plegado, la API y el pie.
- **Guía** (`GuidePage`; arriba, «Guías»): la cabecera con `group`, una introducción opcional (`intro`), las secciones con un número de paso opcional (`step`: el círculo es decorativo y el lector oye «Paso N: …»; el índice usa `data-toc` con el título solo) y los bloques nuevos `details` (desplegables nativos, juntos en un marco), `cards`, `steps` y `links`. Los enlaces de los textos aceptan también `https://` (se abren en otra pestaña, con `rel="noopener noreferrer"`); `textLinks` solo devuelve las rutas internas, las que se comprueban.
- **Las listas de componentes y de Blocks** (`/docs/components` y `/docs/blocks`, 24/12/2026; `pages/docs/catalog/`): dos `GuidePage` hechas con el menú, una sección por grupo, con el número de piezas (`count`) junto al título y el bloque `catalog` (`doc-page/catalog-grid.ts`: miniatura, nombre y una frase; en los Blocks, además, el id). Las frases están en `catalog.es.ts` y `catalog.en.ts`, y las miniaturas, dibujos sencillos con los colores del tema, en `doc-page/catalog-thumbs.ts` (componentes) y `doc-page/block-thumbs.ts` (Blocks; las usa también la portada). Las pinta `svg[appThumb]` (`doc-page/thumb.ts`). **Un componente o un Block nuevo necesita su frase y su miniatura:** lo comprueba `catalog.spec.ts`. Van a todo el ancho, sin «En esta página», y tienen su entrada en el menú lateral: «Todos los componentes», después de «Empezar», y «Todos los Blocks», la primera en las páginas de los Blocks.
- **La vista previa de un Block** (`block-frame.ts`, 24/12/2026): una tarjeta con los controles arriba (ancho, modo, estado y «Abrir en una pestaña») y el Block debajo, en su marco; en el teléfono, sin margen.
- **Dos idiomas (D12; inglés desde la 1.0-22, 14/12/2026):** los textos de las guías están en `pages/docs/guides/<nombre>.es.ts`, y los de las piezas en `i18n/es/site.ts` y `i18n/en/site.ts` (`injectSiteText()`); `i18n/locale.ts` tiene el idioma de una URL y `localizedPath`.
  - **La traducción de una página** va al lado de su configuración: `<nombre>.page.en.ts` (componentes), `<nombre>.en.ts` (guías) y `<id>.block.en.ts` (Blocks). Es un `Translation<…>` (`i18n/translate.ts`): **solo los textos**, con las listas en el mismo orden; el código, los nombres de las entradas y lo demás salen de la configuración en español. La página la mezcla con `injectLocalized(ES, EN)`.
  - **Lo que se traduce:** títulos, frases, notas, descripciones, filas de las tablas y, en `name`, `type` y `default`, solo si son una frase (`isProseValue`). El código de los ejemplos no cambia, y los textos de las demos siguen en español (no están separados del código).
  - **Las pruebas:** cada página tiene su traducción completa (`missingTranslations`, en `doc-pages.spec.ts`, `guide-pages.spec.ts` y `block-pages.spec.ts`), y la versión en inglés cumple **los mismos límites** de palabras y líneas (`validateDocPage` y `validateGuidePage`): si no cabe, se acorta el texto. `e2e/english.spec.ts` abre cada página en `/en` y busca palabras del español en la plantilla.
  - **El marco** (cabecera, menú lateral, buscador, títulos del menú y de las pestañas) está en `layout/shell-text.ts` y `i18n/en/nav.ts`, en `main`; los textos de las páginas, en los chunks de cada página.
- **Texto en `rem`** (lo que quedaba de M4): las páginas no usan tamaños de letra en px.
- **La página actual en los menús** (estilo Mimi, 24/12/2026; `layout/nav-pill.ts`): en violeta suave con borde. Una píldora sigue al puntero y al teclado y vuelve a ella, en el menú lateral y en el del teléfono. Con movimiento reducido, o en «Simple», no hay píldora: cada enlace pinta su fondo.
- **Menú lateral** (`layout/docs-nav.ts`): grupos Empezar (con CLI, Versiones y Buenas prácticas «Pronto»), Guías, Para IA (las páginas `/docs/ai` y, desde la IA.1, `mimi.json`, `/docs/ai/manifest`; y `ng g mimi-ai`, Comandos /mimi, `mimi:check` y MCP, «Pronto»; 1.0-25), la lista de componentes y los componentes por tipo; en las páginas de Blocks, su lista y los Blocks (Autenticación, Aplicación, Marketing). `docsNavNeighbors(url)` da la página anterior y la siguiente dentro de su menú.
- **Pruebas:**
  - `doc-page/doc-pages.spec.ts` (`expectPageV2`, en las 44 páginas), `guide-page/guide-pages.spec.ts`, `pages/docs/blocks/block-pages.spec.ts`, `page-v2/page-v2.spec.ts`, `page-v2/playground.spec.ts` y `page-v2/section-menu.spec.ts`.
  - `e2e/page-v2.spec.ts`: flechas, teclado en «Ver código», «Copiar como Markdown», índice, ancho a 390 px, el desplegable del teléfono, y axe con el panel de controles abierto, una prueba por página y por modo.
  - axe en todas las páginas, en `e2e/axe.spec.ts`.
