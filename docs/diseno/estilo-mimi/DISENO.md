## Estilo «Mimi nuevo» (`EstiloMimi.dc.html`, decidido el 19/12/2026)

La vista `EstiloMimi.dc.html` es la referencia viva: cada componente base con el estilo nuevo, en claro y oscuro, y la tabla de variables al final. La página de inicio (`Main.dc.html`) ya usa este estilo cuando el tema es «Mimi».

### Temas

- El estilo nuevo es el tema **«Mimi»** por defecto: el del sitio y el que trae la librería.
- El aspecto actual (0.9.8) pasa a ser un tema aparte llamado **«Simple»**: luz en 0, sin deslizamiento, radios de antes. Quien quiera seguir igual elige «Simple».
- Todo sale de variables `--mimi-*`: cada tema enciende, apaga o baja los efectos. «Movimiento reducido» del sistema siempre gana.
- Opción tipada del tema: `effects: { glow, highlightSlide, press, motion }` (`press` = cuánto se hunden botones y campos; el estirón se descartó). El editor de temas tendrá un grupo «Efectos».

### Borde de luz

- Borde de 1 px; al mover el mouse, un brillo sigue al cursor (::before, opacidad .5 en hover) y el borde se ilumina cerca del cursor (::after con máscara, .9).
- Va en campos, disparadores de menús, tarjetas, Tabs, paginación y botones. **No va** en listas, paneles ni filas seleccionables.
- Los campos se hunden un poco al presionar (scale .982); los botones .975.
- En error, el brillo es rojo.
- Una sola directiva compartida para la luz. Con fuerza 0 no escucha el mouse, y corre fuera de la detección de cambios.

### Botones («Mimi con brillo»)

- Primario sólido sobrio: #793EEA claro / #7A4BF0 oscuro, texto blanco, borde un poco más oscuro, línea de luz interior arriba (rgba(255,255,255,.16)), sin halo de color.
- Hover un poco más claro y el mismo brillo de los campos (blanco sobre sólidos). Sin animación de estirón.
- Secundario blanco como los campos (#FFFEFF / #FFFFFF0A, borde rim). Outline transparente con borde. Ghost. Destructivo #DC2626 / #D93636.

### Una sola regla de selección

- Píldora gris = resaltado (mouse o teclado).
- Violeta suave (psub) con borde parejo de 1 px (#793EEA66 / #A88FFF80, sin línea de luz arriba) = seleccionado. Igual en todos los componentes.
- Banda más clara (#793EEA0F / #A88FFF12) = rango o filas seleccionadas.
- Listas (Select, Combobox, Time Picker, menú de temas): la píldora sigue al mouse y al teclado y vuelve al elemento seleccionado. Texto seleccionado en ptext y negrita; sin chulito.
- Dropdown Menu (acciones): la píldora se desvanece al salir.
- Tabs, segmentados, paginación y Toggle Group: la píldora se mueve solo al hacer clic.
- Date Picker: la píldora se desliza por los días y vuelve; los extremos del rango en psub con el borde; la banda en medio.
- Una sola pieza compartida para la píldora deslizante.

### Checkbox, Radio y Switch

- 22 px. Checkbox marcado = relleno del botón primario con chulito blanco y anillo interior de 2 px (`color-mix(in srgb, var(--primary) 18%, var(--card))`). Radio = punto de 14 px sobre una pista teñida, como el Switch.

### Radios y movimiento

- Más redondos y anidados: interior = exterior − separación. Paneles 22, opciones 16, campos y botones 16, contenedores de grupo 18 con 4 px de separación y piezas de 14 (alto 44 = campo). Tabla: caja 26, cuerpo 20. Sin opción de esquinas rectas.
- Píldoras con deslizamiento suave `cubic-bezier(.3,1.12,.5,1)`, contenedores con `overflow: hidden`, foco dentro del elemento (outline-offset −2px).
- El resorte grande solo para lo que sale de un botón (Tooltip, Popover, entrada de menús: desde scale(.6,.35) con desenfoque).

### Capas y otros

- Tooltip: tarjeta pequeña con borde rim y flecha, sale del botón con resorte. El Slider muestra el valor en un tooltip que sigue al pulgar sin retraso.
- Toast neutro: el color solo en el ícono. Vidrio solo en capas flotantes.
- Tabla encapsulada con paginación flotante de vidrio, **por defecto abajo al centro**.
- Componente nuevo: Input Group.
- Mezclas de color en **sRGB** (oklch con transparente daba un tono salmón).
- Fuera por ahora: FAB, Slider fluido, Switch elástico.

### Variables previstas (nombres por confirmar en la tanda)

`--mimi-glow`, `--mimi-glow-strength`, `--mimi-glow-edge`, `--mimi-highlight-motion`, `--mimi-selected-bg`, `--mimi-selected-fg`, `--mimi-selected-border`, `--mimi-highlight-bg`, `--mimi-range-bg`, `--mimi-press-scale` (ya existe), `--mimi-ease-spring`, `--mimi-motion-scale`.

### Plantillas del sitio en el estilo nuevo (20/12/2026, pendiente de aprobación)

Rediseñadas en el lienzo: `Button` (página de componente), `Instalacion` (guía), `BlockLogin` (Block), `Componentes` (lista) y `EditorTemas`. Las demás páginas siguen su plantilla sin vista propia.

- **Lo común** es igual a la landing: cabecera, Ctrl K, menú de temas con la píldora, «Simple» en la lista, luz solo en botones y campos.
- **Menú lateral:** la píldora gris sigue al mouse y vuelve a la página actual, que va en violeta suave con borde. Sin luz.
- **Segmentados y pestañas pequeñas** (Vista previa/Código, Fácil/Avanzado, Claro/Oscuro, sm/md/lg y los ajustes del editor): lo elegido en violeta suave con borde.
- **Tarjetas de ejemplo** de las páginas de componente: radio 22, sin luz (la llevan los componentes de dentro).
- **Página de Button:** los botones de ejemplo son «Mimi con brillo» (primario sólido sobrio con texto blanco, secundario como los campos, contorno transparente), con luz y hundido al presionar.
- **Componentes:** la entrada actual del menú en violeta suave; las tarjetas de la lista no llevan luz.
- **«Cuándo usarlo» y «Cuándo no»** (pedido del usuario, 20/12/2026): en cada página de componente, justo debajo de la descripción y antes de «Uso», dos tarjetas lado a lado (una debajo de la otra en el teléfono). Salen de los campos del manifiesto (IA.1): «cuándo usarlo» con un chulito verde; «cuándo no» con una equis gris y enlaces a la pieza que sí conviene. Sin luz. Solo en las páginas de componente, no en las guías.

### Componentes que no salen en `EstiloMimi` (20/12/2026)

Cada uno hereda de una pieza que sí sale en la vista. La tanda no inventa nada para ellos: aplica la regla de su fila.

**Heredan directo (no hace falta diseño):**

| Componente             | Hereda de          | Qué cambia                                                            |
| ---------------------- | ------------------ | --------------------------------------------------------------------- |
| Calendar, Date Range   | Date Picker        | Mismo panel, píldora por los días, extremos con borde, banda en medio |
| Context Menu, Menu     | Dropdown Menu      | Panel, píldora que se desvanece al salir, entrada con resorte         |
| Option List            | Lista del Select   | Píldora que vuelve a lo elegido, sin chulito                          |
| Input Mask, Form Field | Input              | Borde de luz en el campo; etiqueta, ayuda y error iguales             |
| Confirm                | Dialog             | Mismo panel y botones «Mimi con brillo»                               |
| Data Table             | Tabla encapsulada  | Caja 26 / cuerpo 20, paginación flotante abajo al centro              |
| Sortable List          | Tarjeta del kanban | La tarjeta se levanta al arrastrar; la columna destino en banda       |
| Timeline               | Stepper            | Punto actual en violeta suave con borde; sin luz                      |
| Scroll Area            | —                  | Barra redonda; sin luz                                                |
| Separator, Loading     | —                  | Sin cambio de aspecto; Loading respeta `--mimi-motion-scale`          |

**Propuesta visual dibujada el 22/12/2026, pendiente de aprobar** (vista `LosOcho.dc.html`; no se hace en la tanda del estilo). Cambia el aspecto, no la API:

| Componente    | Regla                                                                                                                                                                                                                                             |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Command       | Panel de vidrio (radio 26, 8 de separación); buscador con forma de campo y luz; filas de 42 px, radio 16; una sola píldora gris para el mouse y las flechas, siempre visible y nunca violeta (son acciones); un comando peligroso, en rojo        |
| Sheet         | Radio 22 (abajo, 28), a 8 px de los bordes como hoy; borde rim con línea de luz; entra con la curva suave, sin rebote; fondo oscurecido con desenfoque de 3 px                                                                                    |
| Sidebar       | Ítems de 40 px, radio 14; la píldora gris sigue al mouse y vuelve a la página actual (violeta suave con borde); sin luz; plegada mide 65 px y conserva la posición de los íconos. No tiene grupos que se abran: solo etiquetas de grupo, como hoy |
| Tree          | Filas de 38 px, radio 14, con la píldora; líneas finas de nivel; la flecha gira con el muelle; las filas nuevas entran desde arriba. Simple: elegida en violeta suave. Múltiple: casillas con estado parcial y sin fila violeta                   |
| File Upload   | Zona punteada con el borde de campo (3:1), radio 22 y luz; al arrastrar encima, violeta suave y el ícono sube; en error, rojo. Un archivo = una tarjeta de radio 18 con miniatura de 40, avance de 6 px, reintentar y quitar                      |
| Color Picker  | Disparador = campo con luz; panel de 300 px, radio 22, sale como Popover; formato (hex / oklch) = segmentado; muestras de 28, radio 10, con anillo del color primario separado 2 px                                                               |
| Image Preview | Nombre y contador en una cápsula de vidrio; las herramientas, juntas en una barra de vidrio de 44 px (hoy son discos sueltos); flechas y tira de miniaturas en vidrio; la miniatura actual con el anillo del color primario                       |
| Toolbar       | De cápsula con discos de 40 a grupo de radio 18 con piezas de 34 y radio 14: 44 px en total, como un campo. Interruptores en violeta suave, herramientas con la píldora compartida, acciones sin estado                                           |

### Página de inicio en el estilo nuevo (20/12/2026)

- Con el tema «Mimi», `Main.dc.html` aplica la luz a botones, campos y tarjetas, la selección psub con borde a pestañas y menú del ejemplo, y los extremos del rango en el calendario.
- El marco del ejemplo es más alto (660 px en escritorio) y cada vista llena el alto (la gráfica crece, la tabla tiene más filas).
- El kanban del ejemplo funciona: las tarjetas se arrastran entre columnas, el contador se actualiza y el cambio automático de vista se pausa al soltar.
- El menú de temas incluye «Simple». En Mimi, el tema elegido va en violeta suave con borde y sin chulito, y el tamaño elegido también.
- Vista Equipo: tabla encapsulada y paginación flotante de vidrio abajo al centro. Checkbox de 18 px (tamaño sm) con el relleno del botón primario. El Slider de Ajustes muestra su valor en un tooltip.
- La lista del Select de la sección de accesibilidad sigue la regla: gris para el resaltado, violeta suave para lo elegido, sin chulito.
- Con «Simple», todo lo anterior se ve como en la 0.9.8.
- **Botones unificados** (20/12/2026, como EstiloMimi): tamaños sm 34 px, md 44 px, lg 50 px, iguales a los de los campos (corregido el 22/12/2026: las vistas dibujan el botón md de 42 y el campo de 44, y deben quedar alineados); el radio sigue al alto (alto × 0,38: 13, 17, 19). Soft = como los botones normales del sitio («Copiar»): fondo suave, borde rim, línea de luz arriba. Outline = transparente con borde rim (de color solo en success, warning, info y danger). Sólidos de color con texto blanco: success #15803D, warning #B45309, info #2563EB, danger #DC2626 claro / #D93636 oscuro.
- **Borde en reposo de campos, Checkbox, Radio y Switch** (22/12/2026): 3:1 contra el fondo. En claro, #17161D80 en vez de #17161D38 (que da cerca de 1,6:1). En oscuro se queda #FFFFFF59; comprobarlo sobre cada fondo. Tarjetas, paneles y botones siguen con #17161D38.
- **Correcciones por contraste de la tanda 0.10.0** (23/12/2026, mandan sobre lo anterior): los botones sólidos no llevan luz por dentro, solo la del borde (blanco al 85 %), porque el 24 % de dentro bajaba el texto a cerca de 3,5:1. El borde de lo elegido es violeta al 68 % en claro y al 60 % en oscuro (antes 40 y 50 %), para llegar a 3:1. El hover de los sólidos aclara un 4 %, no un 8 %.
- **Radio proporcional al alto también en campos y grupos** (23/12/2026): con 16 px fijos, un campo `sm` de 34 px parece una píldora y no coincide con el botón de al lado. Campos: el mismo radio que Button (alto × 0,38: 13, 17, 19). Toggle Group, Tabs y Pagination: por fuera 14, 18, 20; las piezas, 4 px menos (10, 14, 16).
- **En los botones la luz se nota más que en los campos** (pedido del usuario, 20/12/2026): al pasar el mouse, el brillo de dentro sube a 0,8 y el borde de luz a 0,9; en los botones sólidos el brillo es blanco al 24 % y el borde blanco al 85 %. Los botones secundarios y de contorno usan la luz de los campos.
- **La luz es de los componentes, no del sitio** (pedido del usuario, 20/12/2026): en el sitio solo la llevan los botones, los campos y las tarjetas que forman parte de un ejemplo. No la llevan el marco del ejemplo, las tarjetas de las secciones, los bloques de código, los paneles (Ctrl K, menús, hojas) ni la caja de la tabla. La luz nunca se ve fuera del componente.
- Ctrl K (Command) en Mimi: panel de vidrio de radio 22 con borde rim, campo de búsqueda redondo arriba (16) y opciones de radio 14 con la píldora gris; una sola píldora a la vez (la del mouse, o la del teclado si el mouse no está encima).
- La barrita de progreso del cambio automático de vista no se muestra en Mimi: la pestaña en violeta suave ya dice cuál es.

### Ajustes 0.11.0 (24/12/2026, manda sobre lo anterior; se pidieron como 0.10.1)

Vista: `vistas/Ajustes.dc.html`. Pedido del usuario al probar la 0.10.0. El usuario eligió la forma de píldora.

- **La luz es un foco pequeño que se mueve.** Botones que no son sólidos: 70 px por dentro (color de luz al 15 %) y 62 en el borde (al 60 %). Campos: 100 y 90. Tarjetas: 150 y 120, como antes. Si el foco es más grande que la pieza, pinta todo el borde y parece un borde fijo.
- **Los sólidos vuelven a brillar por dentro, pero solo en una banda pegada al borde** (inset de 8 px, blanco al 68 %, con un foco de 64 px) y la luz del borde va encima del propio borde (1 px, blanco al 75 %). El borde en reposo es el color del botón con 10 % de blanco: nunca un contorno más oscuro, que con la luz se ve como una doble línea (pedido del usuario). El fondo detrás del texto no cambia: 4,63:1 como mínimo en la vista.
- **Forma de píldora en «Mimi»** (elegida por el usuario): radio = mitad del alto (17, 22 y 25 px). Lo de varias líneas conserva ese radio aunque crezca. Tarjetas y paneles sin filas: 26 px.
- **Mismo alto para lo que se pone uno al lado del otro** (pedido del usuario): 34, 44 y 50 px por fuera, en botones, campos, Select, Combobox, Date y Time Picker, Color Picker, Toggle Group, Tabs, Pagination, Toolbar y OTP. Una prueba lo vigila.
- **Simetría:** en una caja con piezas, radio de fuera = radio de dentro + relleno + borde. Los grupos tienen por fuera el alto y el radio de un campo de su tamaño.
- **Las listas siguen el tamaño del campo:** opciones de 34, 40 y 46 px, letra de 13,5, 14,5 y 16 px.
- **Menú de temas:** filas de 40 px con 4 entre ellas, solo el nombre (las descripciones van en la página de temas, pedido del usuario), dos círculos de color y el segmentado de tamaño de 38 px.

### Los 8 (0.11.1) (aprobados por el usuario el 25/12/2026)

Vista: `vistas/LosOcho.dc.html`, con selector de tamaño (fuera del repo). Command, Sheet, Sidebar, Tree, File Upload, Color Picker, Image Preview y Toolbar pasan a la píldora y a los altos de la 0.11.0.

- **Altos:** lo que va en una fila (disparador de Color Picker, Toolbar, barras de Image Preview), 34 / 44 / 50 px; los botones de dentro, 10 menos y redondos. Filas de Command, Sidebar y Tree, 34 / 40 / 46 px, en píldora.
- **Cajas:** Command, radio de su buscador + 9; Color Picker, radio de su campo + 13; Sheet, 26 (31 la de abajo); zona y tarjetas de File Upload, 26; caja de miniaturas, 25, con miniaturas de 16.
- **Redondos:** muestras de color, botones de cerrar y de quitar, flechas.
- **Violeta suave** solo para lo elegido (página actual, archivo elegido, botón encendido). Command no lleva violeta: son acciones, con la píldora gris.
- **Anillo de lo elegido sobre imagen o color** (muestras y miniaturas): violeta, separado 2 px.
- **Vidrio** solo en lo que flota: Command, barras de Image Preview y Toolbar.
- **Luz** solo en campos y botones: buscador, disparador y campo de Color Picker, zona de File Upload.

### Los seis temas y el brillo (0.12.0) (aprobados por el usuario el 26/12/2026)

Vista: `vistas/TemasNuevos.dc.html` (fuera del repo). Reemplaza la lista anterior: **Caramelo, 8 bits y Sobrio quedan descartados**, también donde los nombra este documento más arriba.

- **Orden y nombres:** Mimi, Mono, Simple, Nube, Tinta, Pop.
- **Mimi:** violeta, píldora, luz y movimiento.
- **Mono:** Mimi en blanco y negro, con la misma luz (negra al 34 % sobre el botón blanco del modo oscuro).
- **Simple:** violeta, plano, sin efectos.
- **Nube:** azul, Poppins, 14 px, sombras de color, campos con una sola línea abajo; los botones se elevan.
- **Tinta:** papel blanco crema, líneas de 1 px, todo recto, sin sombras, luz ni movimiento; lo elegido en tinta sólida; tramas de puntos; números y etiquetas en letra de máquina.
- **Pop:** amarillo, borde negro de 2 px y sombra dura; lila, lima, menta y rosa de apoyo, siempre con texto negro; al presionar se hunde sobre su sombra.
- **Brillo de los botones sólidos (Mimi y Mono): siempre encendido.** En reposo, arriba a la izquierda (22 % y 20 %); sigue al puntero y se queda donde este lo dejó. Banda de 8 px (6 en `sm`) y borde de 1 px, blanco al 72 %, foco de 64 px. Los demás botones y los campos solo se encienden con el puntero: 80 px por dentro y 70 en el borde.

#### Fondos corregidos por el usuario (26/12/2026, noche; mandan sobre los valores anteriores)

- **Nube en claro:** fondo blanco `#FFFFFF` (antes `#EEF3FA`) y tarjetas blancas, separadas por su sombra y un borde `#E3EAF3`. Los campos van rellenos en `#F0F4FA` con la línea de abajo en `#75859A` (3,41:1).
- **Modo oscuro más profundo en los seis:**

| Tema          | Fondo     | Tarjeta   | Apagado / campo relleno | Pista     |
| ------------- | --------- | --------- | ----------------------- | --------- |
| Mimi y Simple | `#0E0D12` | `#17161C` | `#1F1E26`               | `#302F38` |
| Mono          | `#0A0A0A` | `#141414` | `#1E1E1E`               | `#2E2E2E` |
| Nube          | `#0B0E14` | `#141924` | `#1C2331`               | `#2B3546` |
| Tinta         | `#0F0E0C` | `#0F0E0C` | `#1C1B17`               | `#3B3932` |
| Pop           | `#120E1B` | `#1B1726` | `#2E2742`               | `#1B1726` |

- **Pop en oscuro:** la sombra dura pasa de negra a violeta `#6D52B5`, porque la negra no se ve sobre un fondo tan oscuro.
- Los colores de texto, los principales y los bordes no cambian. El resto de las vistas del lienzo conserva el oscuro anterior: manda esta tabla.

### Vista nueva: Editor de temas (`EditorTemas.dc.html`, móvil `EditorTemasMovil.dc.html`)

Las vistas quedan fuera del repo.

Decidido con el usuario el 09/12/2026: en vez de un «estudio» de temas completo, un editor rápido. La IA crea los temas; el editor sirve para verlos en todos los componentes y ajustarlos a mano. El estudio completo (escalas automáticas, corrección del contraste) queda para después de la 1.0. Si se aprueba, reemplaza la página Tema actual del sitio (que ya cambia color, radio y densidad).

- **Izquierda, panel de 280 px:** «Punto de partida» como **Select** de Mimi (los 5 temas con su descripción); Modo; Tamaño; las variables en grupos plegables:
  - **Colores** y **Acento y estados:** cada color abre el **Color Picker** de Mimi (área de saturación, barra de tono, colores sugeridos) y tiene el valor en texto y el contraste.
  - **Esquinas, por componente:** Botones, Campos, Tarjetas y ventanas, Insignias y chips, con un Toggle Group (Recto, Suave, Medio, Redondo, Píldora).
  - **Bordes, letra y movimiento:** grosor de bordes, fuente del texto, fuente de los títulos, sombras y movimiento (Ninguno, Suave, Nube).
  - Abajo, el resumen del contraste, «Pegar tema», «Restablecer» y «Copiar CSS».
- **El tema, el modo y el tamaño del editor solo cambian el lienzo de ejemplos.** El sitio (cabecera y panel) sigue con su tema, su modo y su tamaño (pedido del usuario, 09/12/2026).
- **Derecha, lienzo** que se desplaza en las dos direcciones (4 columnas de 380 px, que terminan a la misma altura), con **zoom** (abre en 100 %; −, +, Ajustar) y **tres páginas**, cada una con un título que dice qué agrupa. Cada tarjeta dice abajo qué componentes de Mimi usa, y casi todas muestran también el estado de error:
  - **01 Componentes, cada pieza en sus estados** (normal, foco, desactivado, error): paleta, tipografía, Button, Badge/Chip/Avatar, Card, iconos, Input y Form Field, Textarea, Select, Sheet, Checkbox/Radio/Switch, Slider y Number Input, Tabs y Toggle Group, Progress/Skeleton/Loading, Accordion, Stepper, alertas, Toast, Menu/Tooltip/Popover, Dialog, Date Picker.
  - **02 Pantallas, piezas juntas como en una app:** ventas, visitas, equipo, primer proyecto, configurar pagos, saldo, uso del plan, error al cargar, metas, invitar (con un error), movimientos con estados y paginación, nuevo pedido, actividad.
  - **03 Formularios y datos:** inicio de sesión, registro con resumen de errores, código OTP (correcto y con error), correo enviado, ajustes de perfil, nuevo proyecto (pasos, subir archivos con un error, etiquetas), avisos por correo, preguntas frecuentes, comandos, Combobox (con error), rango de fechas, carpetas, Color Picker, precios, tablero, lista ordenable, sin resultados.
- **Nivel Fácil / Avanzado** (pedido del usuario el 14/12/2026, para que una persona sin experiencia haga más):
  - **Fácil** (abre así): «Ajustes rápidos» con color principal (7 colores; en oscuro se aclara solo), Esquinas (un deslizador de Recto a Píldora que cambia botones, campos, tarjetas e insignias a la vez), Espacio (Compacto, Normal, Amplio: escala altos y rellenos), Tamaño de letra (Pequeña, Normal, Grande), Bordes (Sin borde, Finos, Gruesos), Sombras (Ninguna, Suaves, Marcadas), Letra (5 fuentes, cada una escrita en su fuente) y «Sorpréndeme» (un tema al azar).
  - **Avanzado:** los grupos de siempre y uno nuevo, **«Medidas exactas (px o rem)»**: esquinas de botones, campos, tarjetas e insignias; grosor de bordes; alto de botones y campos; relleno a los lados; letra de botones y campos; relleno y espacio de tarjetas; alto de filas de tabla. Cada una es un número con su unidad (px o rem, se convierte al cambiarla) y un botón para volver al valor del tema.
  - «Copiar CSS» incluye las medidas (también las que salen de Espacio y Tamaño de letra). **Nombres por confirmar o crear sin ruptura:** `--mimi-control-height` (existe en la cascada de altos), `--mimi-card-padding` y `--mimi-card-gap` (existen en `md`), `--mimi-control-padding-x`, `--mimi-control-font-size` y `--mimi-table-row-height` (nuevos).
- **Barras de scroll de Mimi** (también en Prueba): finas, pulgar redondeado sin flechas, del color del texto con transparencia, más oscuras al pasar el mouse; en Chrome y Safari con `::-webkit-scrollbar`, en Firefox con `scrollbar-width` y `scrollbar-color`. Es la referencia del aspecto de Scroll Area (tanda A).
- **Al cambiar el principal**, el acento, el foco y los fondos suaves lo siguen, salvo que se cambien aparte. El contraste solo avisa; no corrige.
- **En el sitio real:** los ejemplos con componentes reales de Mimi; lo editado se guarda en el navegador y en la dirección; el mismo cálculo de contraste que usará la CLI. Confirmar con `theme-base.css` los nombres `--mimi-radius-lg`, `--mimi-border-width`, `--mimi-font-sans`, `--mimi-font-heading`, `--mimi-input-radius` y `--mimi-shadow-*` (ya existen en el repo `--mimi-radius`, `--mimi-radius-sm`, `--mimi-radius-card`, `--mimi-badge-radius`, `--mimi-font-sans`, `--mimi-glass`, `--mimi-glass-border`, `--mimi-glass-blur` y `--mimi-overlay-blur`); las esquinas por componente y la fuente de títulos pueden necesitar variables nuevas (sin ruptura).

#### Editor de temas al día con la 0.12.0 (aprobado por el usuario el 26/12/2026; manda sobre lo anterior de esta sección)

- **Punto de partida:** los seis temas, en este orden: Mimi, Mono, Simple, Nube, Tinta, Pop, cada uno con una frase. Lo elegido se marca con el fondo suave y el borde del tema, sin visto. El menú Tema de la cabecera lleva solo los nombres.
- **Grupo nuevo «Efectos» (Avanzado):** Luz que sigue al mouse (`glow`), Píldora que se desliza en las listas (`highlightSlide`), Se hunde al presionar (`press`) y Movimiento (`motion`), cada uno Sí / No. Son los de la opción tipada `effects`. En **Fácil**, un solo control: Efectos (Todos, Pocos, Ninguno); «Pocos» deja solo el hundido.
- **Valores de partida** (luz, píldora, hundido, movimiento): Mimi y Mono, los cuatro; Simple, solo hundido; Nube y Pop, todos menos la luz; Tinta, ninguno. Si no coinciden con los que quedaron en el código de la 0.12.0, manda el código.
- «Bordes, letra y movimiento» pasa a «Bordes, letra y sombras» (el movimiento está en Efectos). Sombras: Suaves (Mimi), De color (Nube), Duras (Pop), Ninguna (Tinta); en Fácil: Ninguna, Suaves, Duras.
- Fuentes de Fácil: Outfit, Poppins, Schibsted Grotesk, Unbounded, JetBrains Mono, Spline Sans Mono.
- Tarjeta nueva **«Efectos»** en la página 01: dos botones y una lista corta para probar la luz, el hundido y la píldora.
- «Copiar CSS» incluye los efectos. Los nombres `--mimi-glow-strength`, `--mimi-highlight-motion`, `--mimi-press-scale` y `--mimi-motion-scale` de la vista son provisionales: usar los reales de la 0.12.0.
- **Los estilos de un tema no se cuelan en el lienzo de otro:** el sitio puede estar en Pop y el lienzo en Tinta.
