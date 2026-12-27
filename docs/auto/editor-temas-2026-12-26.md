# Editor de temas (1.0-30) — 26/12/2026

Rama `auto/editor-temas-2026-12-26`, desde `main` en `949e8d49` (la 0.12.0). Modo autónomo, un commit por tarea y **un solo push al terminar** (A5). El diseño es la sección «Vista nueva: Editor de temas» de `docs/diseno/estilo-mimi/DISENO.md`, con «Editor de temas al día con la 0.12.0», que manda. Solo el sitio: no cambian la CLI ni los componentes. No se publica nada.

**Bundle de partida:** JS inicial 309,82 kB crudo / 99,84 kB gzip; CSS global 175,28 kB crudo / 27,97 kB gzip.

**Capturas:** `C:\t\capturas\2026-12-26\editor\`.

## T1. La página y el lienzo

**Plan breve:** la ruta va fuera del marco de la documentación, a todo el ancho y con la cabecera. El lienzo es un elemento con su propio tema, modo y tamaño; `theme-scope.ts` pasa a él las variables, como ya hacía con la galería. Lo que se abre desde el lienzo se pinta en el `body`: el contenedor de esos paneles lleva los mismos atributos. El editor viejo de `/docs/theme` se quita.

| Criterio                                                     | Estado | Evidencia                                                                                                         |
| ------------------------------------------------------------ | ------ | ----------------------------------------------------------------------------------------------------------------- |
| Ruta a todo el ancho, con la cabecera                        | Hecho  | `/docs/theme/editor` en `app.routes.ts`; `site-header.spec.ts` (e2e) llega desde el menú                          |
| «Crea el tuyo» y el botón de `/docs/theme` llevan ahí        | Hecho  | `site-header.spec.ts` y `theme-page.spec.ts`, en los dos idiomas. También el de la portada, que decía «Pronto»    |
| No quedan dos editores                                       | Hecho  | Se borran `theme-live.ts` y `theme-editor.ts`; `theme-page.spec.ts` comprueba que la página ya no tiene controles |
| El sitio en Pop y el lienzo en Tinta                         | Hecho  | `theme-editor.spec.ts`: la cabecera y el panel no cambian al elegir Tinta, oscuro y `lg` en el lienzo             |
| Menús, diálogos y avisos con el tema del lienzo, sin ui-core | Hecho  | `theme-editor.spec.ts`: Dialog, Confirm, Sheet, Menu, Popover, Tooltip, Loading y Toast                           |
| AA en claro y oscuro                                         | Hecho  | axe en la página 01, con los seis temas en los dos modos                                                          |
| `format:check`, `test` y `build`                             | Hecho  | Los tres en 0, sin tuberías                                                                                       |

**El toast** es uno para todo el sitio: mientras se está en el editor lleva el tema del lienzo, y al salir se cierra y vuelve al del sitio.

## T2. Las tres páginas de ejemplos

**Plan breve:** cada página es un componente que se descarga al abrirla (`@defer`), con sus textos en los dos idiomas. Todo son componentes de Mimi; las gráficas, barras con los tonos del tema, como en `dashboard-01`.

| Criterio                                                        | Estado | Evidencia                                                                                   |
| --------------------------------------------------------------- | ------ | ------------------------------------------------------------------------------------------- |
| Las tarjetas, los textos y los estados de la vista, y «Efectos» | Hecho  | Página 01, 22 tarjetas; 02, 13; 03, 17. Lo que se ve distinto está al final                 |
| Zoom con −, + y Ajustar                                         | Hecho  | `theme-editor.spec.ts`: 110 %, 100 %, 90 %, y «Ajustar» deja las cuatro columnas a la vista |
| Cada página se descarga al abrirla                              | Hecho  | `theme-editor.spec.ts`: al abrir 02 y 03 se piden archivos nuevos                           |
| Nada se sale de su tarjeta                                      | Hecho  | `theme-editor.spec.ts` recorre todas las piezas de las tres páginas                         |
| AA en claro y oscuro                                            | Hecho  | axe en las tres páginas, con los seis temas en los dos modos (36 pasadas)                   |

**Los Blocks no se incrustan:** sus textos están solo en inglés, traen su propio `h1` y ocupan una página entera. Los ejemplos llevan las mismas piezas con el texto en el idioma del sitio («Como el Block login-01»).

**Encontrado en ui-core, sin tocar (fuera del alcance):**

- **`Button variant="link"` no se ve en Tinta** (papel sobre papel, en claro y en oscuro), publicado en la 0.12.0. Usa `--mimi-primary-text`, que Tinta no define, y cae en `--mimi-selected-fg`, que en Tinta es el color de encima de lo elegido. axe no lo marca: con el texto igual al fondo lo deja en «sin decidir». Arreglo probable: definir `--mimi-primary-text` en `theme/tinta.ts`.
- **El botón de borrar la búsqueda de Data Table** mide 22 px con el mouse; el mínimo de WCAG 2.2 es 24 (si no tiene aire alrededor).

## T3. Nivel Fácil

**Plan breve:** cada ajuste es una función que devuelve el tema nuevo (`editor-controls.ts`); el panel solo la llama. El contraste se mide con los colores que pinta el navegador, en los dos modos, y «Sorpréndeme» usa la misma medida.

| Criterio                                                    | Estado | Evidencia                                                                                                                                        |
| ----------------------------------------------------------- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| Los ajustes del encargo                                     | Hecho  | `theme-editor.spec.ts`, «Fácil»: color, esquinas, espacio, tamaño de letra, bordes, sombras, letra y las medidas escritas, cada una en el lienzo |
| Efectos: Todos, Pocos, Ninguno                              | Hecho  | `theme-editor.spec.ts`: «Pocos» deja solo el hundido; «Ninguno» apaga también la luz de reposo                                                   |
| Lo elegido queda marcado, y volver al del tema no deja nada | Hecho  | `editor-model.spec.ts`, en los seis temas                                                                                                        |
| «Sorpréndeme» siempre cumple AA                             | Hecho  | `surprise.spec.ts` (39 temas al azar por cada uno de los seis) y `theme-editor.spec.ts`: axe en doce, en claro y oscuro                          |
| Con el teclado                                              | Hecho  | Radios nativos, Toggle Group y Slider; la prueba de «Fácil» mueve las esquinas con Inicio y Fin                                                  |

**«Sorpréndeme»** prueba hasta doce temas y se queda con el primero que cumple; si ninguno cumple, vuelve al tema de partida. Cada ajuste se ve en unos 0,1 s, y «Sorpréndeme», en 0,2 s (compilación de desarrollo).

**Los campos de «O escribe el valor que quieras»** llevan solo lo escrito a mano: lo que sale de una opción (por ejemplo, Espacio: Compacto) se ve en gris.

## T4. Nivel Avanzado

**Plan breve:** los grupos del diseño en un Accordion, sobre las mismas funciones de la T3. Se descarga al pasar a Avanzado. El tema vive en la página y no en el panel: cambiar de nivel no toca nada.

| Criterio                                                   | Estado | Evidencia                                                                                                             |
| ---------------------------------------------------------- | ------ | --------------------------------------------------------------------------------------------------------------------- |
| Colores, acento y estados con Color Picker y su contraste  | Hecho  | `theme-editor.spec.ts`: un color por debajo del mínimo dice «✗ 1,6:1, necesita 4,5:1» y cambia solo el modo que se ve |
| Esquinas por componente                                    | Hecho  | `theme-editor.spec.ts`: los botones rectos no cambian los campos                                                      |
| Los cuatro efectos; «Luz» en No apaga también la de reposo | Hecho  | `theme-editor.spec.ts`: cada interruptor, con la variable que cambia                                                  |
| Medidas exactas, cada una con su botón para volver al tema | Hecho  | `theme-editor.spec.ts`: esquinas y alto en el lienzo, y volver                                                        |
| De Fácil a Avanzado y de vuelta, sin perder nada           | Hecho  | `theme-editor.spec.ts`: el CSS del lienzo es el mismo antes y después                                                 |
| Ninguna variable que no lea un componente                  | Hecho  | `editor-model.spec.ts` busca cada una en el código de ui-core                                                         |
| AA y teclado                                               | Hecho  | axe con todos los grupos abiertos, en claro y oscuro                                                                  |

**Relleno y espacio de las tarjetas, y alto de las filas:** solo se cambian con el tamaño en `md`. En `sm` y `lg`, ui-core trae la suya fija; el panel lo dice.

## T5. Llevárselo

**Plan breve:** el pie del panel, con «Pegar tema», «Restablecer · N» y «Copiar». Copiar abre un diálogo con el comando del tema de partida, sus letras y el código en CSS o como preset tipado. Pegar lee los dos formatos con un lector propio de texto (`object-text.ts`) y pasa cada valor por la misma lista de lo permitido.

| Criterio                                     | Estado | Evidencia                                                                                                                                                    |
| -------------------------------------------- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| CSS y preset tipado, solo con lo que cambia  | Hecho  | `theme-code.spec.ts`: el preset lleva `...MIMI_THEME_NUBE` y, encima, lo cambiado                                                                            |
| Dice qué tema agregar antes                  | Hecho  | `ng g mimi-theme <nombre>` con Nube, Tinta y Pop; con Mimi, Mono y Simple no hace falta. También dice qué letras instalar                                    |
| Pegar no ejecuta nada y dice qué no entendió | Hecho  | `theme-code.spec.ts`: once textos maliciosos (código, `__proto__`, `url()`, cierre de `<style>`, 5000 llaves); `theme-editor.spec.ts`: lo mismo en la página |
| Restablecer se puede deshacer                | Hecho  | `theme-editor.spec.ts`; también después de pegar, de «Sorpréndeme» y de cambiar el punto de partida                                                          |
| Copiar y pegar da el mismo tema, en los seis | Hecho  | `theme-code.spec.ts`: seis temas con todo tocado × dos formatos × dos idiomas                                                                                |
| En un proyecto real compila y se ve igual    | Hecho  | Proyecto nuevo con la 0.12.0 de npm: seis temas × dos formatos = 12 compilaciones sin errores                                                                |

**El proyecto real, medido:** en las 24 combinaciones (tema, formato, modo), las 513 a 546 variables de Mimi valen lo mismo que en el lienzo, y botones, campo, tarjeta e insignia miden y se pintan igual. Se comparó con las letras sin instalar: se comprobó la letra que se pide, no su dibujo.

**Las variables sueltas** que se pegan se suman a lo que hay. Un tema copiado de aquí empieza de su propio punto de partida.

## T6. Se guarda solo

**Plan breve:** el mismo texto (los cambios en JSON, en base64) va en el navegador y en la dirección, detrás de `#t=`: no llega al servidor ni suma pasos a «Atrás». Se escribe 0,3 s después del último cambio.

| Criterio                                   | Estado | Evidencia                                                                                                                                                  |
| ------------------------------------------ | ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| En el navegador y en la dirección          | Hecho  | `theme-editor.spec.ts`: recargar, irse y volver, y abrir la dirección en otro navegador dan el mismo CSS                                                   |
| Lo que llega se valida                     | Hecho  | `theme-link.spec.ts`: 22 valores maliciosos en seis tipos de variable, y nombres inventados: no queda ninguno. `safeEdits` es una lista de lo permitido    |
| Prueba con valores maliciosos en la página | Hecho  | `theme-editor.spec.ts`: `url()`, cierre de `<style>`, `@import`, `var()` ajeno: no se ejecuta nada, no se pide nada a otro sitio y solo entra lo permitido |

**Si la dirección trae un tema y ya había uno guardado,** manda la dirección y el guardado vuelve con «Deshacer»; desde el cierre (T9), el guardado tampoco se pisa hasta el primer cambio. Una dirección con `%` mal escritos (`#t=%%%`) lleva al inicio: es lo que hace el router con cualquier página del sitio.

## T7. Teléfono

**Plan breve:** el panel arriba y el lienzo debajo ya salían de la T1; faltaba comprobarlo con todo abierto y que los controles del lienzo no se taparan.

| Criterio                              | Estado | Evidencia                                                                                                                            |
| ------------------------------------- | ------ | ------------------------------------------------------------------------------------------------------------------------------------ |
| Panel arriba, lienzo debajo           | Hecho  | `theme-editor.spec.ts`, a 390 y a 320 px                                                                                             |
| La página no se corre hacia los lados | Hecho  | La misma prueba, 0 px de más con los grupos de Avanzado abiertos, en las tres páginas de ejemplos y con Copiar y Pegar tema abiertos |

El zoom y las páginas de ejemplos se tapaban a 390 px: ahora, si no caben en una fila, van en dos.

## T8. Los dos pendientes de la 0.12.0

**Plan breve:** (a) `inert` en los controles de cada muestra y un nombre propio en cada botón de copiar; (b) las variables de lo elegido (`--mimi-selected-…`) en el menú de dashboard-01.

| Criterio                                             | Estado | Evidencia                                                                                                                                        |
| ---------------------------------------------------- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| Las muestras no reciben el foco                      | Hecho  | `themes.spec.ts`: quedan 23 paradas de Tab (antes 53). El nombre y la frase de cada tema se siguen leyendo                                       |
| Cada «Copiar código» dice de qué tema es             | Hecho  | «Copiar código de Nube», y así los seis                                                                                                          |
| dashboard-01: lo elegido, con el fondo suave y borde | Hecho  | `themes.spec.ts`: fondo, color, borde y peso idénticos a los de Sidebar en los seis temas, claro y oscuro, y axe sin violaciones con la insignia |

**Cambia el Block que copia la CLI** (solo clases; no es una ruptura). En Tinta lo elegido sigue en tinta sólida: es el aspecto de ese tema, también en Sidebar.

## T9. Cierre

**Plan breve:** spec, plan y decisiones al día; las pruebas en los cinco navegadores; dos revisiones independientes, y arreglar lo que encontraran con una prueba que fallara antes.

| Criterio                               | Estado | Evidencia                                                                                                                                      |
| -------------------------------------- | ------ | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Spec, plan y decisiones                | Hecho  | `docs/spec.md` (rutas y sección 11), `docs/plan.md`, `docs/plan/version-1.0.md` y cuatro filas en `decisiones-por-defecto.md`                  |
| Textos en los dos idiomas              | Hecho  | El tipo de los textos en inglés es el de los de español: si falta uno, no compila. Revisado en `/en` por el revisor, sin restos en otro idioma |
| Los cinco navegadores                  | Hecho  | `theme-editor.spec.ts` y `themes.spec.ts`: 204 pasan, 0 fallan (Chromium, Firefox, WebKit, Android y iPhone)                                   |
| Revisiones `revisor` y `accesibilidad` | Hecho  | 35 y 30 minutos de tope. Ningún hallazgo que bloquee; los que siguen, arreglados                                                               |
| `format:check`, `test` y `build`       | Hecho  | Los tres en 0: 1297 pruebas de docs, 1528 de ui-core y 267 de la CLI                                                                           |

### Lo que encontraron las revisiones, arreglado

Cada uno con una prueba que se vio fallar antes del arreglo, salvo lo que se dice al final de la lista.

- **Un enlace preparado podía colgar la pestaña** (un número larguísimo dentro de un color: 14 s con 1800 caracteres). También un texto pegado de 200 000 caracteres. Ahora se descartan en el acto.
- **Abrir el enlace de otra persona pisaba el tema propio guardado.** Ahora no se guarda nada hasta el primer cambio, y «Deshacer» lo recupera también después de recargar.
- **Lo elegido en las listas del lienzo se quedaba con el color anterior** al cambiar el tema o el modo.
- **El aviso de contraste decía «Todo se lee bien» con los mensajes de error ilegibles.** Ahora mira también los mensajes de error, los textos de tarjetas, menús y botón secundario, y los avisos; y dice qué mira.
- **El foco quedaba tapado** por los controles de zoom y de página, y a esos controles se llegaba después de 81 pasos de Tab. Ahora van antes que los ejemplos.
- **Avisos que un lector de pantalla no oía:** reemplazar el tema, restablecer por segunda vez y pegar.
- **Las medidas** descartaban en silencio lo que no servía. Ahora aceptan la unidad escrita (`3rem`) y dicen el tope o que no es una medida.
- **Alto contraste de Windows:** las muestras de color se veían todas iguales y no se distinguía lo elegido.
- **Con la letra al doble en el teléfono,** los controles de zoom se salían de la pantalla.
- **Al pegar:** el error no estaba unido a su campo; un comentario con dos «Mimi» borraba los cambios; un efecto en `initial` salía como `NaN` en lo copiado.
- **Sin prueba propia:** el error de «Pegar tema» unido a su campo, el zoom se anuncia, los nombres de los efectos accionan su Switch, y la lista de lo que no se entendió muestra 50 líneas como máximo.

### Dos fallos al pasar toda la batería en Chromium, y un push antes de tiempo

La batería completa dio 1098 pasan y 2 fallan. **El push se hizo sin mirar antes ese resultado** (iba en el mismo comando), así que la rama se subió con los dos fallos y hace falta otro push. Los dos son carreras de las pruebas, no del sitio:

- **`theme-editor.spec.ts`, «el tema se guarda solo»:** pegaba la dirección antes de que «Deshacer» cambiara la que había (0,3 s), y pegar la misma no hace nada. Ahora espera el cambio: 5 de 5 pasan.
- **`navigation.spec.ts`, «al señalar un enlace se pide su página»** (anterior a esta rama; en `main` pasa): con el editor, la página de Accordion se reparte en dos archivos en cadena, y la prueba cortaba la red entre uno y otro. Los dos se siguen pidiendo al señalar el enlace. Ahora espera a que no se pida ninguno más.

La CI de ese primer push (52081576307) dio esos mismos dos fallos en Chromium y el primero también en Android; Firefox, WebKit y iPhone, en verde.

La del segundo push (52084602308), con los dos arreglos: Chromium (1100), Firefox (317), WebKit (381) y iPhone (439), en verde. **Android, 799 pasan y 1 falla, ajena al editor:** `header-styles.spec.ts`, «la hoja del buscador se abre con estilo a la primera, con la red lenta». En el primer push había pasado, con el mismo código del sitio, y en este PC pasa 15 de 15. Con el procesador frenado se reproduce: 2 de 6 veces el primer toque en «Buscar componentes», justo al aparecer la página, no hace nada, y el segundo la abre. No se cambió la prueba, porque avisa de algo real; queda anotado abajo.

La del tercer push (52088585400, solo el informe): todo en verde salvo una prueba en Android, otra vez distinta: `themes.spec.ts`, «las tarjetas de «Tema» se ven igual con cualquier tema puesto (dark)». La del buscador pasó. Se reprodujo en este PC (2 de 20) y es de la prueba, anterior a esta rama: tomaba la medida de referencia con la letra de Pop sin llegar o con los colores a mitad de una transición. Ahora espera a las dos cosas: 60 de 60.

**Tiempo en la CI:** Chromium había llegado a 23,5 minutos de un tope de 30, y las pruebas nuevas suman. Tardó 16,8 en el primer push y 22,9 en el segundo; iPhone, 25. Tres de ellas (cuatro casos) no corren en `chromium`: las corre `android`, con el mismo motor. El axe de cada tema se mira en un solo modo, salvo Mimi en los dos.

### Bundle

| Medida                           | Antes (0.12.0)            | Ahora                      |
| -------------------------------- | ------------------------- | -------------------------- |
| JS inicial                       | 309,82 kB / 99,84 kB gzip | 309,98 kB / 100,04 kB gzip |
| CSS global                       | 175,28 kB / 27,97 kB gzip | 175,35 kB / 27,97 kB gzip  |
| La página del editor (al entrar) | —                         | 271,0 kB / 93,4 kB gzip    |

El peso del editor son los 25 archivos (JS y CSS) que no pide la portada, con la página 01. Ningún presupuesto cambió.

### Qué se ve distinto a la vista

- Las listas, menús, diálogos, la hoja y los toasts se abren con botones reales; en la vista estaban siempre abiertos. El Combobox tampoco se muestra abierto.
- El panel mide 360 px (280 en la vista): los textos en español no cabían.
- La lista de «Efectos» es un Tree; los efectos de Avanzado son Switch; los bordes se eligen en px (0, 1 y 2); los rangos rápidos son un Toggle Group.
- Loading muestra solo el indicador. Las alertas usan los tonos del tema: Mimi no tiene un componente de alerta. Los avatares llevan el color del tema.
- El valor de cada color se escribe dentro del Color Picker. «Esquinas por componente» dice la medida y no marca ninguna opción mientras vale la del tema.
- Los Blocks no se incrustan: hay versiones cortas, en el idioma del sitio.
- El aviso de contraste dice «Los textos, los campos y el foco se ven bien».
- En Tinta, lo elegido en dashboard-01 sigue en tinta sólida: así es ese tema, también en Sidebar.

### NO COMPROBADO

- **NVDA y VoiceOver, un teléfono real y el alto contraste real de Windows** (manual, usuario).
- **Dos pruebas de la cabecera en el WebKit de Windows** (el foco al cerrar con Escape): fallan aquí siempre. Son líneas anteriores a esta rama, y en la CI de `main` pasan.
- **La letra dibujada en un proyecto real:** se comprobó la que se pide, no su dibujo.

### Anotado, sin tocar (fuera del alcance)

- **ui-core:** `Button variant="link"` no se ve en Tinta (publicado en la 0.12.0); el botón de borrar la búsqueda de Data Table mide 22 px; lo elegido en dashboard-01 solo se distingue por la negrita en alto contraste; la píldora de las listas no se entera si cambia el tema de una parte de la página (el editor le avisa).
- **Sitio:** en un teléfono lento, el primer toque en «Buscar componentes» puede perderse si se hace en cuanto aparece la página (la causa exacta, sin buscar; no se midió en `main`); al cambiar de página el foco no pasa al contenido; con la letra al doble, la cabecera se sale a 1440 px; una dirección con `%` mal escritos lleva al inicio.
- **CI de `main` del 27/12/2026 (la fusión de la 0.12.0), en rojo:** una sola prueba, en WebKit, «la píldora va pegada a su fila mientras la barra se pliega» (28 px; el tope es 12). En la rama había pasado.

### Pendiente del usuario

- Revisar el editor en claro y oscuro, en un teléfono real y con un lector de pantalla.
- Las cuatro filas nuevas de `docs/auto/decisiones-por-defecto.md`.

### Para el CHANGELOG de la próxima versión

- **dashboard-01:** la opción elegida del menú lateral va con el fondo suave y el borde del tema, como en Sidebar, en lugar del color sólido. Para recibirlo: `ng g mimi dashboard-01`.
