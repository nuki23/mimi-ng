# Plantilla de las páginas de componentes

[← Spec, sección 10 (Showcase)](../spec.md#10-showcase-appsdocs)

**Variante A, completa.** Decidido por el usuario el 14/11/2026 (PD-4 y PD-4c; el texto con el que se decidió está en `docs/historial/docs-paginas/plan.md` y `parte-c.md`). Es la regla para todas las páginas de `/docs/components/…`, las de hoy y las futuras. Los Blocks tienen su propia plantilla (`pages/docs/blocks/block-doc.ts`), que se ajusta en DP.6.

## Cómo se impone

- **Una página es una configuración, no HTML.** `pages/docs/components/<nombre>/<nombre>.page.ts` exporta una constante `DocPage`; `<nombre>-page.ts` (el componente de la ruta) solo pinta `<app-doc-page [page]="page" />` (y, si el componente tiene textos, aplica su proveedor en español en `providers`). No hay `<nombre>-page.html`. Las páginas no escriben encabezados: el orden, los nombres y los `id` los pone `<app-doc-page>`.
- **La prueba:** `apps/docs/src/app/doc-page/doc-pages.spec.ts`. Falla si una carpeta de `pages/docs/components/` (o un ítem `ready` del menú en `/docs/components/`) no tiene su configuración, si su `*-page.ts` hace otra cosa, si queda un `*-page.html`, si falta una sección obligatoria, si al pintarla el orden de los h2 y los h3 no es el de la plantilla, si un ejemplo no tiene su frase delante, si pasa de un límite (abajo) o si hay nombres internos en el texto visible.
- **Aviso en desarrollo:** `<app-doc-page>` llama a `validateDocPage` y escribe en la consola `[Mimi docs] <Nombre>: …` por cada cosa que no cumple, antes de pasar la prueba.
- **Todas las páginas con la plantilla** (desde el 14/11/2026): la lista de pendientes de la migración (DP.0 a DP.5) se vació y se quitó de la prueba. Cada carpeta de `pages/docs/components/` tiene que estar registrada en `PAGES` de `doc-pages.spec.ts` con su `<nombre>.page.ts`: un componente nuevo sin página con la plantilla hace fallar la prueba.
- **Excepciones:** `EXCEPTIONS` de la prueba, con la regla y la razón. **Cada una la aprueba el usuario** y se anota abajo, en «Excepciones aprobadas», con su fecha. Si una página no cabe, primero se rediseña el ejemplo (o se parte en dos archivos con `files`, o pasa a un Block); la prueba no se cambia por cuenta propia.

## Piezas (`apps/docs/src/app/doc-page/`)

| Archivo             | Qué es                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `doc-page.types.ts` | `DocPage`, `DocExample`, `ApiRow`, `OutputRow`, `PartRow`; las categorías, las secciones y sus `id`; `DOC_PAGE_VARIANT` y `DOC_PAGE_LIMITS`.                                                                                                                                                                                                                                                                                                                                                                     |
| `doc-page.rules.ts` | `validateDocPage(page): string[]` y las medidas (palabras, frases, líneas, líneas de la plantilla de «Uso»).                                                                                                                                                                                                                                                                                                                                                                                                     |
| `doc-page.ts/html`  | `<app-doc-page [page]>`: pinta la página dentro de un `<article>` (las clases de `components.css` van con `@scope (article, …)`). Cada ejemplo lo pinta `<app-doc-example>` (`doc-example.ts`): su frase y `CodePreview`, con el componente creado por `ViewContainerRef.createComponent`. **No** se usan `NgComponentOutlet` ni `NgTemplateOutlet`: su módulo de `@angular/common` pasaba al JS inicial (+3,7 kB, medido el 14/11/2026; la misma trampa de la vista previa de los Blocks, spec 10).             |
| `api-table.ts`      | `<app-api-table kind="inputs \| outputs \| parts">` con las columnas fijas.                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `more.ts`           | `<app-more summary>`: `<details>` nativo, cerrado por defecto.                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `install-extras.ts` | «Qué instala»: otros ítems que copia, paquetes de npm y CSS, sin lo que ya trae `ng add`. Lee `install-map.json`, un mapa reducido del registro (solo los componentes y solo eso) que genera `apps/docs/scripts/install-map.mjs` en `pnpm build:docs` (y a mano, tras cambiar el registro); va en el repo y `doc-page.spec.ts` falla si no coincide con `packages/cli/src/registry.json` (la prueba lo lee con el alias `@mimi-ng/cli/registry.json`; el sitio, no).                                             |
| `doc-text.ts`       | `<app-doc-text [text]>`: lo que va entre comillas invertidas en un texto de la configuración se pinta como `<code>`, y `[texto](/ruta)` como un enlace interno con `routerLink` (solo rutas del sitio; decidido por el usuario el 14/11/2026, para enlazar las páginas hermanas: Input y Textarea, Select y Combobox, Checkbox y Switch). Sin HTML: el texto nunca se interpreta. `doc-pages.spec.ts` comprueba que cada enlace va a una página `ready` del menú; las palabras cuentan solo el texto del enlace. |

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

| Qué                                                             | Límite       |
| --------------------------------------------------------------- | ------------ |
| Ejemplos vivos (sin la demo; los de un desplegable cuentan)     | 8            |
| Palabras de la frase de cabecera                                | de 12 a 25   |
| Palabras de la frase de cada ejemplo                            | 25           |
| Palabras de la nota de «Uso» y de cada descripción de la API    | 20           |
| Frases de la nota de «Uso»                                      | 2            |
| Líneas de la plantilla del bloque «Uso»                         | 12           |
| Líneas del archivo de cada ejemplo / de la demo                 | 80 / 60      |
| Viñetas visibles de «Accesibilidad y teclado» (al menos una)    | 6            |
| Prosa visible fuera de la API (cabecera, nota, frases, viñetas) | 400 palabras |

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

## Excepciones aprobadas

Ninguna.

## Guías (plantilla de guías)

Tanda 3 de la 0.9.0 (02/12/2026, modo autónomo). Las páginas de «Primeros pasos» que no son de un componente (Personalización, Iconos, Accesibilidad, Compatibilidad y Migrar desde PrimeNG / NG-ZORRO) usan la **plantilla de guías**, la misma idea que la de componentes: una configuración, no HTML.

- **Piezas** (`apps/docs/src/app/guide-page/`): `guide-page.types.ts` (`GuidePage`, `GuideSection`, `GuideBlock`, `GUIDE_LIMITS`), `guide-page.rules.ts` (`validateGuidePage`) y `guide-page.ts` (`<app-guide-page [page]>`: el h1, la frase y un h2 por sección, con su `id`).
- **Bloques:** párrafo, nota, lista (numerada o no), código, tabla (con `th scope="col"` y `scope="row"`, dentro de una región con nombre que se desplaza) y h3 (`subtitle`). Los textos usan la marca de `<app-doc-text>` (código y enlaces internos); no hay negrita.
- **Sin ejemplos vivos:** las guías no cargan `components.css` (M.23); los ejemplos son código, y enlazan la página del componente que los muestra.
- **Límites:** la frase de cabecera, de 12 a 30 palabras; un párrafo o una nota, 90 palabras; un bloque de código, 40 líneas; los `id`, en kebab-case y únicos; los títulos, sin comillas invertidas; nada de «rodeo» ni «decidido por defecto».
- **Una guía nueva:** `pages/docs/guides/<nombre>.guide.ts` (la configuración), `<nombre>-page.ts` (pinta `<app-guide-page>`), su ruta en `docs.routes.ts`, su ítem `ready` en `docs-nav.ts`, su enlace en «Guías» de Introducción y su registro en `GUIDES` de `guide-page/guide-pages.spec.ts`, que comprueba todo eso y que no quede ninguna página de «Primeros pasos» pendiente.
- Las páginas de «Primeros pasos» anteriores (Fundamentos, Tema, Tamaños y Estados) siguen con su HTML propio: tienen partes interactivas o tablas generadas que la plantilla no cubre. Introducción e Instalación pasaron a la plantilla nueva (abajo) el 08/12/2026.

## Plantilla nueva (1.0-20, primera parte, 08/12/2026)

Diseño aprobado por el usuario el 08/12/2026: `docs/diseno/sitio-nuevo.md` («Plantilla de componente», «de Block» y «de guía»). Se aplica **por página**, con `layout: 'v2'` en la configuración (o `layout="v2"` en `app-block-doc`); la primera parte la lleva a **Button, login-01, Instalación e Introducción**. Las demás páginas siguen con la plantilla de arriba hasta la segunda parte. La lista está en `layout/page-v2.ts` (`PAGE_V2_PATHS`): ahí el layout no pinta las migas, el contenido mide 820 px como máximo y «En esta página» suma «Recursos» (código fuente y CHANGELOG).

- **Piezas** (`apps/docs/src/app/page-v2/`): `page-head.ts` (la etiqueta del grupo en las guías, el h1, «Copiar como Markdown» y las flechas redondas a la página anterior y la siguiente del menú, con `aria-label` «Anterior: X» / «Siguiente: X»; el aviso de copiado va en un `role="status"`), `page-pager.ts` (el pie, un `nav` con nombre), `folded-code.ts` (el código plegado: unas líneas con un difuminado y «Ver código», con `aria-expanded` y `aria-controls`; abierto, «Copiar» y «Ocultar»; el código está siempre entero en la página; el difuminado es el `.fade` del diseño, 64 px, de transparente al fondo del bloque, sólido desde el 70 %, con el botón abajo y centrado; plegado mide 102 px —el relleno, una línea entera y el difuminado—, y no 84 px como el lienzo, para que el botón no tape una línea que todavía se lee, 08/12/2026), `section-menu.ts` (por debajo de `lg`, encima del título: «Componentes · Button», «Blocks · Inicio de sesión» o «Docs · Instalación», que abre la lista de la sección en la hoja del Dropdown Menu, con la página actual marcada —`menuitemradio`— y a la vista; elegir otra navega; `ButtonMovil.dc.html`, 08/12/2026), `example-card.ts` (la tarjeta de un ejemplo: la vista previa y su código plegado) y `markdown.ts` (lo que copia «Copiar como Markdown»: por ahora un **resumen**; el `.md` completo es la 1.0-18).
- **Componente** (`doc-page/doc-page-v2.*`): Uso (la demo), Instalación, Ejemplos (por tipo, cada uno con su h3, su frase y su tarjeta), Personalización (si tiene variables), API (Entradas, Salidas, Partes, Servicio), Accesibilidad y Componentes relacionados (`related` en la configuración), y el pie. La sección «Textos» (proveedor de textos) todavía no se pinta en la plantilla nueva: lo resuelve la segunda parte, antes de pasar un componente que la tenga.
- **Block** (`app-block-doc` con `layout="v2"`): la cabecera nueva (el título es el nombre del Block en el menú del sitio, «Inicio de sesión», con el id en mono al lado; D-4, decidido por el usuario el 08/12/2026: los nombres están en `layout/docs-nav.ts`, no en el registro de la CLI; el menú lateral y el buscador usan los mismos), la vista previa y los selectores de siempre, Instalación, Uso, Componentes que usa, el código de cada archivo plegado, la API y el pie.
- **Guía** (`GuidePage` con `layout: 'v2'`): la cabecera con `group`, una introducción opcional (`intro`), las secciones con un número de paso opcional (`step`: el círculo es decorativo y el lector oye «Paso N: …»; el índice usa `data-toc` con el título solo) y los bloques nuevos `details` (desplegables nativos, juntos en un marco), `cards`, `steps` y `links`. Los enlaces de los textos aceptan también `https://` (se abren en otra pestaña, con `rel="noopener noreferrer"`); `textLinks` solo devuelve las rutas internas, las que se comprueban.
- **Dos idiomas (D12):** los textos de las guías nuevas están en `pages/docs/guides/<nombre>.es.ts`, y los de las piezas en `i18n/es/site.ts` (`siteText()`); `i18n/locale.ts` tiene el idioma de una URL, `localizedPath` y `withLocales` (las rutas con prefijo `/en`, preparadas y sin activar hasta la 1.0-22). Todo en español por ahora.
- **Texto en `rem`** (lo que quedaba de M4): las páginas nuevas no usan tamaños en px.
- **Menú lateral** (`layout/docs-nav.ts`): grupos Empezar (con CLI, Versiones y Buenas prácticas «Pronto»), Guías, Para IA (llms.txt, AGENTS.md y Comandos /mimi, «Pronto») y los componentes por tipo; en las páginas de Blocks, solo los Blocks (Autenticación, Aplicación, Marketing). `docsNavNeighbors(url)` da la página anterior y la siguiente dentro de su menú.
- **Pruebas:** `doc-page/doc-pages.spec.ts` (`expectPageV2`), `guide-page/guide-pages.spec.ts`, `page-v2/page-v2.spec.ts` y `e2e/page-v2.spec.ts` (flechas, teclado en «Ver código», «Copiar como Markdown», índice y ancho a 390 px); axe, en `e2e/axe.spec.ts` con las demás páginas.
