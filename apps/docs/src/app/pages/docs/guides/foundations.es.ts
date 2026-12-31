import type { GuidePage } from '../../../guide-page/guide-page.types';
import { FOUNDATION_TEXTS, FoundationData as D, foundationPackageRows } from './foundations.data';

/**
 * Fundamentos, con la plantilla nueva de guía (1.0-20, segunda parte). Los textos, en español
 * (D12); los códigos y las filas de las tablas, en `foundations.data.ts` (los comprueba
 * `foundations-page.spec.ts` contra el registro de la CLI y ui-core).
 */
export const FOUNDATIONS_ES: GuidePage = {
  name: 'Fundamentos',
  group: 'Guías',
  lead: 'Lo que conviene saber antes de usar Mimi: qué copia la CLI, cómo se importa, dónde va `class`, la accesibilidad y la base técnica.',
  sections: [
    {
      id: 'what-gets-copied',
      title: 'Qué copia la CLI',
      blocks: [
        {
          kind: 'text',
          text: '`ng add @mimi-ng/cli` copia a `src/app/components/ui/` el tema (`theme/`) y dos utilidades: `cn`, que mezcla tus clases con las del componente, y `control-styles`, con el foco, el deshabilitado y la presión que comparten los controles. El resto de lo que hace (el import del tema, el alias, las dependencias) está en [Instalación](/docs/installation).',
        },
        {
          kind: 'text',
          text: 'Cada `ng g mimi <nombre>` copia la carpeta del componente y lo que necesite:',
        },
        {
          kind: 'list',
          items: [
            'Utilidades (`utils/`): por ejemplo, `field-state.ts`, el estado del formulario, con los campos; y `overlay.ts`, la posición y la animación de los paneles, con Popover, Select o Dialog.',
            'Otros componentes: por ejemplo, Confirm trae Dialog y Button; Pagination, Button, Input y Select; Dropdown Menu y Context Menu, los ítems de menú (`menu/`).',
            'Los paquetes que falten (ver «Base técnica»).',
          ],
        },
        {
          kind: 'code',
          code: D.tree,
          lang: 'bash',
          label: 'Carpetas después de ng add y ng g mimi select',
        },
        {
          kind: 'text',
          text: 'Todo eso es código tuyo: lo puedes leer y modificar. La carpeta `.mimi/` guarda el original de cada archivo, para que Mimi sepa qué cambiaste (ver «Compatibilidad y actualizaciones»).',
        },
      ],
    },
    {
      id: 'imports',
      title: 'Cómo se importa',
      blocks: [
        {
          kind: 'text',
          text: 'Un componente de una pieza se importa solo: `MimiButton`, `MimiPagination`. Los de varias piezas traen un arreglo con todas, `Mimi<Nombre>Imports` (`MimiCardImports`, `MimiSelectImports`…); el «Uso» de cada página ya trae el suyo.',
        },
        { kind: 'code', code: D.importsExample, lang: 'angular-ts' },
        {
          kind: 'text',
          text: 'Si importas solo una pieza, Angular no reconoce las otras. Con un elemento (`<mimi-avatar-fallback>`) falla la compilación, pero con un atributo (`mimiPopoverTrigger`) no hay error: el botón queda como HTML normal y no abre nada. Por eso conviene el arreglo. Hay una excepción: un control con `formControlName`, `[(ngModel)]` o `[formField]` sin su import compila y falla al abrir la página (ver [Formularios](/docs/forms)).',
        },
        {
          kind: 'text',
          text: 'Toast y Confirm no tienen plantilla: se usan desde el código, con `injectMimiToast()` e `injectMimiConfirm()`.',
        },
      ],
    },
    {
      id: 'class',
      title: 'Dónde va class',
      blocks: [
        {
          kind: 'text',
          text: '`class` va al elemento visible principal del componente; si además hay un panel aparte, se usa `panelClass`. Tus clases se mezclan con las del componente y, si chocan, ganan las tuyas: `<button mimiBtn class="w-full h-12">`.',
        },
        {
          kind: 'table',
          table: {
            label: 'Dónde va class',
            columns: ['Componente', 'A dónde va'],
            rows: D.classPlaces.map((r) => [r.component, r.goes]),
          },
        },
      ],
    },
    {
      id: 'variant-and-tone',
      title: 'Variante y tono',
      blocks: [
        {
          kind: 'text',
          text: 'Son dos cosas separadas. `variant` es cómo se ve: `solid`, `soft`, `outline`, `ghost` y `link`. `tone` es de qué color: `primary`, `secondary`, `success`, `warning`, `info` y `danger`. En Button y Badge, sin `tone` cada variante usa su tono natural: solid, soft y link son primary; outline y ghost, secondary (neutros). `data-variant` y `data-tone` muestran los valores resueltos.',
        },
        { kind: 'code', code: D.toneExample, lang: 'angular-html' },
        {
          kind: 'text',
          text: 'Los demás componentes usan un subconjunto de esa misma lista; no hay otros nombres de tono. Sin `tone`, cada uno usa su color natural («neutro» no es un valor que se escriba):',
        },
        {
          kind: 'table',
          table: {
            label: 'Tonos por componente',
            columns: ['Componente', 'Valores'],
            rows: D.otherTones.map((r) => [r.component, r.values]),
          },
        },
      ],
    },
    {
      id: 'customize',
      title: 'Personalizar',
      blocks: [
        {
          kind: 'text',
          text: 'Los tokens son variables CSS `--mimi-*` en tres niveles, en cascada: los globales (`--mimi-primary`, `--mimi-radius`), los compartidos por los controles (`--mimi-control-height`) y los de cada componente (`--mimi-button-height`). Si no defines el de un componente, toma el compartido, y este el global. Cada página de componente lista los suyos en «Variables CSS».',
        },
        {
          kind: 'text',
          text: 'Los colores de un componente, solo en CSS (cambian entre claro y oscuro). Los colores globales, en CSS o en el preset:',
        },
        { kind: 'code', code: D.cssColors, lang: 'css' },
        {
          kind: 'text',
          text: 'Los tamaños, los radios y los tiempos, en el preset, con `provideMimiTheme()`, que también acepta los colores globales (`colors` y `darkColors`):',
        },
        { kind: 'code', code: D.presetExample, lang: 'angular-ts' },
        {
          kind: 'list',
          items: [
            'Un color del preset gana al mismo color en tu `:root`: define cada color en un solo lugar.',
            'Si das `colors` sin `darkColors`, el modo oscuro conserva el color de la base.',
            'Para una sola instancia, `class`; para todo un componente, también puedes editar su archivo.',
          ],
        },
      ],
    },
    {
      id: 'texts',
      title: 'Textos e idioma',
      blocks: [
        {
          kind: 'text',
          text: 'Los textos que pone Mimi (nombres accesibles, anuncios, mensajes de error) vienen en inglés. Cada componente con textos trae su versión en español:',
        },
        {
          kind: 'table',
          table: {
            label: 'Textos por componente',
            columns: ['Componente', 'Función', 'Español', 'Archivo'],
            rows: FOUNDATION_TEXTS.map((r) => [
              r.component,
              `\`${r.provider}()\``,
              `\`${r.spanish}\``,
              `\`${r.file}\``,
            ]),
          },
        },
        { kind: 'code', code: D.textsExample, lang: 'angular-ts' },
      ],
    },
    {
      id: 'forms',
      title: 'Formularios',
      blocks: [
        {
          kind: 'text',
          text: 'Funcionan con los tres sistemas de Angular, sin adaptadores: Signal Forms (`[formField]`), Reactive Forms (`formControlName`) y `ngModel`. Input y Textarea son directivas sobre el elemento nativo; Switch y Checkbox implementan `FormCheckboxControl` y Select `FormValueControl`. `mimi-form-field` muestra la etiqueta y el primer error sin que escribas nada. Formularios completos, con los dos sistemas, en la guía [Formularios](/docs/forms).',
        },
        { kind: 'code', code: D.formsExample, lang: 'angular-html' },
        {
          kind: 'note',
          text: 'Signal Forms solo se carga si lo usas: un Input suelto, con Reactive Forms o con `ngModel` no lo trae.',
        },
      ],
    },
    {
      id: 'accessibility',
      title: 'Accesibilidad',
      blocks: [
        { kind: 'subtitle', id: 'accessibility-mimi', title: 'Lo que hace Mimi' },
        {
          kind: 'list',
          items: [
            'Teclado según los patrones de WAI-ARIA (APG) en los menús, Select, Tabs, Toolbar y Dialog; Tooltip sigue WCAG 1.4.13 (se abre con el foco y Escape lo cierra sin mover el foco); Toast se alcanza con F8.',
            'Foco siempre visible: una prueba revisa que ningún componente anule su anillo de foco.',
            'Contraste AA (4,5:1) en cada combinación de variante y tono de Button y Badge, en reposo y en hover, en claro y en oscuro, con una prueba automática sobre los tokens.',
            'Movimiento reducido (`prefers-reduced-motion`): sin escalas al pulsar ni desplazamientos; los paneles y los toasts aparecen sin animación, el Skeleton se queda quieto y el indicador de Tabs cambia sin deslizarse. Los spinners siguen girando.',
            'Nombres y anuncios propios (en inglés o en español): los botones internos, las regiones, los anuncios de Toast y de Pagination y el mensaje de error de FormField.',
            'Avisos en desarrollo cuando falta un nombre: Dialog sin título, Popover y Context Menu sin nombre, la Toolbar o uno de sus botones sin `aria-label`, y una pestaña solo con ícono sin `label`.',
            'Cómo se prueba: pruebas automáticas, el teclado en Chrome real y NVDA en el Select.',
          ],
        },
        { kind: 'subtitle', id: 'accessibility-you', title: 'Lo que queda a tu cargo' },
        {
          kind: 'list',
          items: [
            'El nombre de los botones solo con ícono: `<button mimiBtn size="icon" aria-label="Cerrar">`.',
            'El `aria-label` de las regiones: Toolbar, Tabs, y cada paginación si hay más de una en la página.',
            'El contraste de los colores que cambies.',
            'No poner información esencial solo en un tooltip: en pantallas táctiles no se muestra.',
            'El texto alternativo de las imágenes (Avatar) y el orden lógico de tu página.',
          ],
        },
        {
          kind: 'text',
          text: 'Qué nivel se busca, cómo se comprueba, los límites conocidos y cómo avisar de un problema, en la [declaración de accesibilidad](/docs/accessibility); los navegadores y lectores de pantalla probados, en [Compatibilidad](/docs/compatibility).',
        },
      ],
    },
    {
      id: 'technical-base',
      title: 'Base técnica',
      blocks: [
        {
          kind: 'text',
          text: 'La accesibilidad de un Select o de un menú es muy difícil de hacer bien a mano. Por eso Mimi usa por dentro dos paquetes oficiales del equipo de Angular: `@angular/aria` (teclado, foco y atributos ARIA) y `@angular/cdk` (posición de los paneles, diálogos, anuncios y foco). Sus correcciones te llegan con `ng update`.',
        },
        {
          kind: 'table',
          table: {
            label: 'Base técnica',
            columns: ['Usa', 'Componentes'],
            rows: foundationPackageRows('es'),
          },
        },
        {
          kind: 'text',
          text: 'La Toolbar usa el `FocusKeyManager` del CDK y no aria: así sus botones siguen siendo nativos (Enter, Espacio y el clic funcionan como siempre).',
        },
        {
          kind: 'list',
          items: [
            'Nunca forman parte de la API de Mimi: ni entradas, ni tipos, ni directivas expuestas. Si aria o el CDK cambian, Mimi lo absorbe por dentro y tu código que usa los componentes sigue igual (el archivo copiado puede necesitar la versión nueva de Mimi).',
            'La CLI los instala cuando un componente los necesita: `@angular/aria` en la versión exacta de tu `@angular/cdk` (aria lo exige), y si no tienes ninguno, los dos en la versión de tu `@angular/core`.',
            'Para los componentes con paneles, la CLI agrega a tu CSS global, una sola vez y después del tema, los estilos del CDK (si no encuentra tu CSS global, te pide que lo agregues a mano):',
          ],
        },
        { kind: 'code', code: D.overlayImport, lang: 'css' },
      ],
    },
    {
      id: 'bundle-size',
      title: 'Peso',
      blocks: [
        {
          kind: 'text',
          text: 'Cada componente se paga solo si lo usas: es código tuyo y el build deja fuera lo que no importas. aria y el CDK llegan solo con los componentes que los usan, y si esos componentes están en rutas lazy, no tocan tu JS inicial.',
        },
        {
          kind: 'text',
          text: 'Por ejemplo, Pagination carga el selector de registros por página (Select, aria y el overlay: unos 170 kB crudos, 47 kB gzip) con `@defer`, solo si usas `pageSizeOptions`. `@defer` suma una vez a tu app su parte de Angular (unos 6,5 kB crudos, 2,3 kB gzip).',
        },
        {
          kind: 'text',
          text: 'Importar desde la carpeta de un componente lo trae entero. Dos piezas que se usan solas pesan mucho menos desde su archivo: `MimiBlock` de `@/components/ui/loading/block` (62 kB menos) y `mimiTableState` de `@/components/ui/table/table-state` (49 kB menos).',
        },
        {
          kind: 'text',
          text: 'El CSS es distinto: Tailwind genera las clases de todo lo que hay en `src/`, lo uses o no. Con todos los componentes copiados y un solo botón en pantalla son 279 kB de CSS de más (35 kB gzip), así que instala solo lo que uses y borra la carpeta de lo que dejes de usar.',
        },
        {
          kind: 'text',
          text: 'Usa rutas lazy (`loadComponent`) para las páginas con overlays. En un proyecto recién creado con `ng new`, una página con Select, Dialog y Toast cargada desde el inicio deja el bundle inicial en unos 564 kB crudos, y `ng build` muestra un aviso: el presupuesto que trae `ng new` en `angular.json` avisa desde 500 kB (y falla desde 1 MB).',
        },
        {
          kind: 'text',
          text: 'Es solo un aviso del presupuesto por defecto, no un error de Mimi: con esa página en una ruta lazy, el JS inicial no incluye esos componentes ni el CDK.',
        },
      ],
    },
    {
      id: 'compatibility',
      title: 'Compatibilidad y actualizaciones',
      blocks: [
        {
          kind: 'text',
          text: 'Mimi está en 0.x. Desde la 0.9.0, actualizar no debería romper tu código: mientras no llegue la 1.0, un cambio incompatible solo entra si no hay otra salida, y el CHANGELOG lo marca con cómo actualizar. Funciona con Angular 22.3 o superior y Tailwind CSS 4.',
        },
        {
          kind: 'text',
          text: 'Para actualizar, primero `@mimi-ng/cli` y después `ng g mimi --all`: pone al día de una vez los componentes, los Blocks, sus utilidades y el tema que tengas instalados. Lo que modificaste no se pisa: si algo tuyo no encaja con la versión nueva, no se cambia nada y un aviso te dice por qué y qué hacer. Paso a paso, en [Actualizar](/docs/updating).',
        },
      ],
    },
  ],
};
