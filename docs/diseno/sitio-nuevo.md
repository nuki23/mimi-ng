# Diseño nuevo del sitio de Mimi

**Estado:** aprobado por el usuario el 08/12/2026. Es la puerta de diseño (D3) de las tareas 1.0-16, 1.0-17, 1.0-18, 1.0-20, 1.0-21 y 1.0-22.
**Ampliación aprobada por el usuario el 14/12/2026:** la página de inicio (secciones «Aprende» y «Con IA, o sin ella») y la página Para IA, al día en este documento desde el 18/12/2026. También aprobó ese día el Editor de temas, Aprende Mimi y Prueba Mimi: su parte entra aquí con sus tareas (tandas 4b y 4c); mientras tanto está en el documento del usuario, fuera del repo.
**Origen:** lienzo «Mimi · Landing nueva» (Claude Design). Las vistas (`vistas/`) **no están en el repo**: las guarda el usuario fuera de él (decidido el 08/12/2026); entra solo este documento (D8).

## Cómo leer los archivos de `vistas/`

- Cada `X.dc.html` es una vista del lienzo. Por dentro tiene tres partes: HTML con estilos en línea, una plantilla con `{{valor}}`, `<sc-for>` y `<sc-if>`, y una clase `Component` con `renderVals()` que calcula los valores y los datos.
- **No se abren en el navegador:** necesitan el visor del lienzo. Léelos como referencia de estructura, textos, medidas y colores.
- `XMovil.dc.html` son las mismas vistas a 390 px. Usan `this.props.mobile`, y los cambios de móvil están en `renderVals()`, en los valores con `m ?` o `this.props.mobile ?`.
- `paletas-de-los-temas.txt`: los 5 temas, en claro y en oscuro, en hex. En el repo van en oklch.
- **Lo que manda es el repo.** Las réplicas de componentes del lienzo imitan a Mimi; en el sitio se usan los componentes reales de Mimi, no estas réplicas.

| Vista                                    | Archivo                                                                    | Tarea                        |
| ---------------------------------------- | -------------------------------------------------------------------------- | ---------------------------- |
| Página de inicio                         | `Main.dc.html`                                                             | 1.0-16                       |
| Índice de componentes                    | `Componentes.dc.html`                                                      | 1.0-20                       |
| Plantilla de componente (modelo: Button) | `Button.dc.html`                                                           | 1.0-20                       |
| Galería de Blocks                        | `Blocks.dc.html`                                                           | 1.0-20                       |
| Plantilla de Block (modelo: login-01)    | `BlockLogin.dc.html`                                                       | 1.0-20                       |
| Plantilla de guía                        | `Introduccion`, `Instalacion`, `CLI`, `Versiones`                          | 1.0-20                       |
| Temas                                    | `Tema.dc.html`                                                             | 1.0-21                       |
| Buenas prácticas                         | `BuenasPracticas.dc.html`                                                  | 1.0-17                       |
| Para IA                                  | `ParaIA.dc.html`                                                           | 1.0-18, y las ideas «Pronto» |
| Buscador Ctrl K                          | el bloque `cmd` de todas las vistas; `Buscador.dc.html` lo muestra abierto | 1.0-16 (D11)                 |

## Principios

1. **Modo oscuro por defecto.** El usuario puede pasar a claro. Es una decisión solo del sitio: los componentes siguen en claro por defecto.
2. **Tamaño `sm` por defecto en el sitio,** con un selector `sm · md · lg` que cambia todo el sitio (ver «Tamaño»). Los componentes siguen en `md` por defecto.
3. **Minimalista.** Las referencias son PrimeNG (la landing) y HeroUI (la documentación).
   - **Tarjetas:** en el tema Mimi, las tarjetas del sitio son planas (borde fino `--border`, sin sombra). Caramelo y 8 bits conservan sus sombras.
   - **Títulos de página:** 32 px y peso 600; en el móvil, 28 px.
   - **Títulos de sección:** 18 a 20 px en la documentación y 36 px en la landing (26 px en el móvil).
   - **Texto de apoyo:** 15 px, en `--muted-fg`.
   - **Espacio:** mucho entre secciones (ver cada vista).
4. **Accesibilidad:** igual que el resto del sitio (axe sin errores, teclado, foco visible). La rotación automática de la landing tiene botón de pausa y respeta «reducir movimiento».

## Cabecera (todas las páginas)

- **Escritorio:**
  - **Izquierda:** el logo (24 px), la versión en una píldora y el menú **Docs · Componentes · Blocks** (13 px, en gris; la sección actual en `--fg`, peso 600). «Guías» no va.
  - **Derecha:** el buscador (campo `sm` de 220 px con «Ctrl K»), el idioma (`ES ▾`), el tema (`● Tema: Mimi ▾`), modo oscuro y GitHub. Los tres últimos son botones `sm` sin borde.
- **Móvil:** el logo y cuatro botones de 44 px sin borde: buscar, tema, modo y menú. El menú es una hoja con la navegación y el idioma.
- **Menú «Tema»:** los 5 temas (Mimi, Caramelo, 8 bits, Nube, Sobrio), luego «Tamaño de los componentes» con `sm · md · lg` en un control segmentado, luego «Crea el tuyo · Próximamente» (desactivado) y «Descargar tema (.css)».
- **Idioma:** Español marcado; English con «Pronto», desactivado hasta la traducción (1.0-22).

## Tamaño (`sm · md · lg`)

El valor elegido pone en la raíz las variables de abajo, y los controles del sitio (cabecera incluida) las usan. Los valores salen de `theme-base.css`.

|                          | sm      | md      | lg      |
| ------------------------ | ------- | ------- | ------- |
| Alto de los controles    | 32      | 40      | 48      |
| Padding horizontal       | 12      | 16      | 24      |
| Letra                    | 13      | 14      | 15      |
| Icono                    | 14      | 16      | 18      |
| Badge (alto)             | 18      | 22      | 26      |
| Chip (alto)              | 22      | 26      | 30      |
| Tabs pill                | 30      | 34      | 40      |
| Toggle Group             | 28      | 32      | 40      |
| Fila de tabla / cabecera | 34 / 32 | 42 / 38 | 50 / 44 |
| Padding de tarjeta       | 16      | 24      | 32      |
| Avatar                   | 32      | 40      | 56      |
| Checkbox                 | 14      | 16      | 20      |
| Switch                   | 32×18   | 36×20   | 44×24   |
| Celda de Calendar        | 32      | 36      | 40      |

**En el sitio real:** lo natural es poner `data-size` (o el mecanismo de tamaño que ya tiene Mimi, heredado del contenedor) en la raíz del sitio, en vez de copiar estas variables. Decídelo con el código del repo.

## Buscador Ctrl K

- **Es el Command de Mimi dentro de un Dialog:** campo de 52 px, filas de 36 px y fondo de la página difuminado.
- **Resultados agrupados:** Componentes, Blocks, Guías y Acciones (cambiar a modo claro u oscuro; copiar `ng add @mimi-ng/cli`).
- **Búsqueda:** no distingue tildes, y un Block se encuentra por su nombre o por su id.
- **Sin resultados:** una sugerencia de buscar el nombre en inglés.
- **Pie:** ayuda de teclas (↑ ↓, ↵, Esc). Se abre con Ctrl K y con clic en el buscador.

## Página de inicio (`Main.dc.html`, 1.0-16)

En este orden:

1. **Hero:**
   - una píldora `● @mimi-ng/cli 0.9.x`;
   - el título de 52 px (32 px en el móvil), peso 600: «Los componentes son tuyos.» y, en gris, «Las actualizaciones también.»;
   - un texto de 15 px;
   - dos botones `sm`: Empezar (lleva a Instalación) y «Pruébalo sin instalar» (a Prueba Mimi). «Ver componentes» salió del hero el 14/12/2026: ya está en la cabecera.
2. **App de ejemplo:** pestañas Panel · Proyecto · Calendario · Equipo · Ajustes, y botón de pausa.
   - **Rotación:** cambia sola cada 6 s, con una barrita que avanza bajo la pestaña. Se detiene con el mouse encima o con pausa. Si se elige una pestaña, se queda fija. Con «reducir movimiento», solo la primera vista.
   - **Las vistas están hechas con componentes reales en el tamaño elegido:**
     - **Panel:** 4 indicadores, Toggle Group, Date Range, barras y una tabla.
     - **Proyecto:** kanban con Chip, Badge y Avatar.
     - **Calendario:** Calendar, la agenda y un Popover.
     - **Equipo:** tabla con selección, filtros con Chip y Pagination.
     - **Ajustes:** Tabs, campos, Switch, Checkbox, Slider y Toast.
   - **Debajo:** la frase con la lista de componentes usados.
   - **En el móvil:** sin el menú lateral de la app, y 2 columnas en los indicadores y el kanban. Cuidado: las vistas van apiladas en una grilla, y la columna necesita `minmax(0, 1fr)` para que la tabla ancha no empuje todo.
3. **Así de simple:** el texto, el comando y, al lado, el código con números de línea.
4. **Aprende** (14/12/2026): «Pruébala hoy, úsala mañana», dos tarjetas (Prueba Mimi, en el navegador, 10 min; Tu primera app con Mimi, en tu computador, 30 a 45 min), cada una con 4 etiquetas y su botón, y «Ver los dos caminos».
5. **Cómo funciona:** 3 pasos en lista y, al lado, la terminal. Los mensajes de la terminal son ilustrativos: pon los reales de la CLI.
6. **Temas:** la tarjeta «Editar perfil» con etiquetas (`radius`, `primary`, `font`), botones de los 5 temas y, al lado, el CSS del tema activo.
7. **Accesibilidad:** 4 puntos y, al lado, un Select abierto con las teclas.
8. **Buenas prácticas:** 4 tarjetas pequeñas de Haz/Evita y «Ver la guía».
9. **Hecho para el Angular de hoy:** 4 tarjetas en 2×2.
10. **Con IA, o sin ella** (14/12/2026): «La IA usa Mimi sin equivocarse», 4 tarjetas en 2×2 (`llms.txt`, «Disponible»; `npm run mimi:check`, `/mimi:theme "colores del mar"` y `ng g mimi-ai`, «Pronto») y «Ver Para IA». La frase dice que sin IA nada de esto llega a la app.
11. **Blocks:** 4 miniaturas y «Ver los 9 Blocks».
12. **Cierre:** «Empieza en un minuto», también con «Pruébalo sin instalar».
13. **Pie:** 4 columnas, con Aprende Mimi, Buenas prácticas, Migrar, Versiones y cambios, y Para IA (llms.txt).

**Medidas:** 128 px entre secciones (72 px en el móvil), contenido de 1120 px como máximo y columnas separadas 72 px.
**Lo que ya no va:** la franja de cifras, la tabla comparativa, la cuadrícula de 6 funciones, las tarjetas grandes de temas, la tarjeta de migración ni la franja violeta.

## Plantilla de componente (`Button.dc.html`)

- **Tres columnas:**
  - **Menú (220 px):** los grupos Empezar (Introducción, Instalación, Temas, CLI, Versiones, Buenas prácticas), Para IA (llms.txt, AGENTS.md y Comandos /mimi, con «Pronto») y los componentes por categoría. El actual va en fondo `--muted`, sin barra de color.
  - **Contenido:** 820 px como máximo.
  - **«En esta página»:** 200 px, con niveles, y «Recursos» (código fuente, versión en Markdown, CHANGELOG).
- **Arriba:** el título, «Copiar como Markdown» y las flechas ← → redondas; debajo, una línea de descripción.
- **Uso:** la vista previa grande. Un botón de ajustes abre los controles del playground; el código va plegado con difuminado y «Ver código» (al abrirlo: «Copiar» y «Ocultar»).
- **Instalación:** el comando y un desplegable pequeño «Qué se copia a tu proyecto».
- **Ejemplos:** una sección por tipo, cada una con título, una línea, la vista previa y el código plegado. Los ejemplos que no fijan tamaño siguen el selector de tamaño del sitio.
- **Después:** Personalización (tabla de variables y un ejemplo), API (tabla), Accesibilidad, Relacionados y anterior/siguiente.
- **Medidas:** 64 px entre secciones; títulos de sección de 20 px y de ejemplo de 15 px.

## Plantilla de Block (`BlockLogin.dc.html`)

- **Menú:** los 9 Blocks por grupo, con su id.
- **Contenido:**
  - **Arriba:** el título con el id, «Copiar como Markdown» y las flechas.
  - **Vista previa:** el selector Vista previa/Código y el de dispositivo (100 %, 768, 390).
  - **Después:** Instalación, Componentes que usa (botones a sus páginas) y API (tabla).
- **Galería (`Blocks.dc.html`):** 3 columnas con miniaturas reales a escala, que siguen el tema y el tamaño. En el sitio, usa los Blocks reales, no las réplicas del lienzo.

## Plantilla de guía (`Instalacion.dc.html` y las demás)

- **El mismo menú y la misma estructura** que la de componente.
- **Arriba:** una etiqueta de grupo («Empezar»/«Diseño»), el título y la descripción.
- **Piezas:**
  - un aviso gris (`.note`);
  - pasos numerados (círculo de 24 px con el número);
  - comandos en una caja con botón de copiar;
  - código;
  - tablas;
  - «Más detalles» en desplegables.
- **Navegación:** las guías se encadenan con anterior/siguiente en el orden del menú.
- **Textos:** salen de las páginas actuales del repo, resumidos. Recupera lo que se resumió de más si hace falta (en Instalación: `aliases.blocks`/`pages` y la espera de pnpm 11).

## Temas (`Tema.dc.html`, 1.0-21)

- **Galería** de 5 tarjetas. Cada una pinta un formulario pequeño con su tema (en claro u oscuro según el sitio) y tiene «Usar» (cambia el sitio) y «Descargar». Al final va «Crea el tuyo · Próximamente».
- **Cómo usar un tema:** 3 pasos. La forma de instalarlo («pegar las variables después del tema de Mimi») es una **propuesta**: confírmala con el código.
- **Variables principales** del tema elegido, en claro y oscuro, y la nota de claro y oscuro.
- **Los 5 temas** (valores en `paletas-de-los-temas.txt`):
  - **Mimi:** el actual, con el borde de D1.
  - **Caramelo:** rosa, bordes de 1,5 px, sombras solo abajo, Fredoka.
  - **8 bits:** paleta Sweetie-16, radio 0, bordes de 3 px, Pixelify Sans.
  - **Nube:** estilo Vuesax. Azul `#195BFF`, radio 14 px, Poppins, campos rellenos sin borde y sombras de color.
  - **Sobrio:** estilo Ant Design. Azul `#1668DC`, más oscuro que el `#1677ff` de Ant para cumplir 4,5:1; radio 6 px, controles compactos y fuente del sistema.
- **Efectos de Nube:**
  - **Campos:** una línea inferior que crece desde el centro al enfocar, el campo sube 3 px y toma sombra.
  - **Botones:** suben con el mouse y el principal toma una sombra de color.
  - **Dependen de la 1.0-23** (variables de movimiento).

## Buenas prácticas (`BuenasPracticas.dc.html`, 1.0-17)

- **30 reglas en 7 grupos.** Cada una tiene un texto corto y un par «✓ Haz» / «✕ Evita», con una línea verde o roja arriba de la etiqueta.
- **Arriba:** botones a los grupos.
- **Al final:** una lista para revisar antes de publicar.
- **Fuentes de inspiración:** Practical UI, Refactoring UI, Nielsen Norman Group y WCAG 2.2. Los textos son propios.
- **En el móvil**, los pares pasan a una columna (una container query sobre el contenido).

## Para IA (`ParaIA.dc.html`, al día el 14/12/2026)

- Un aviso: hoy ya se puede usar `llms.txt`, el Markdown de cada página y «Copiar como Markdown», en español y en inglés; lo demás es opcional.
- **llms.txt (Disponible):** los cuatro archivos (también `/en/llms.txt`), «Cómo usarlo» (el texto para pegarle al asistente) y «¿Hay que decírselo cada vez?».
- **`ng g mimi-ai` (con AGENTS.md), comandos `/mimi` y `mimi:check` (Pronto).** Comandos: `/mimi:use`, `/mimi:component` (paso a paso), `/mimi:page` (descripción, foto o Figma), `/mimi:theme` y `/mimi:review`.
- **MCP (más adelante, opcional)** con sus cuatro herramientas, y **«Y si no usas IA»**.
- **Dos cambios sobre las vistas, decididos por el usuario el 19/12/2026:** el comando se llama `ng g mimi-ai` (en las vistas llevaba dos puntos, y así Angular no lo encuentra; [`mimi-ia.md`](../plan/mimi-ia.md)), y la página se llama «Para IA» en el menú y en el título (en las vistas, «Resumen»).

## Notas

- **El logo** del lienzo es una imagen subida al lienzo: usa el `mimi-symbol.svg` del repo.
- **Datos inventados** para que las pantallas se vean llenas: las cifras, los nombres de clientes y las tareas de los ejemplos y de las miniaturas de Blocks. Úsalos solo en los ejemplos.
- **Versiones:** el resumen de la 0.9.0 es corto; el historial completo sale del CHANGELOG real.
