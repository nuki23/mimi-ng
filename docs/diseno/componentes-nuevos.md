# Diseño de los componentes nuevos de la 0.9.4

**Estado:** aprobado por el usuario el 14/12/2026. Es el diseño de la tanda B (G5.1 Sidebar, G5.5 Timeline y G5.4 Image Preview) y la referencia de los arreglos de la tanda A (M.39 a M.42).
**Origen:** la vista `ComponentesNuevos.dc.html` del lienzo «Mimi · Landing nueva» (Claude Design) y la sección «Componentes nuevos» de su `DISENO.md`. Como en [`sitio-nuevo.md`](sitio-nuevo.md), las vistas **no están en el repo** (las guarda el usuario fuera de él; D8): entra solo este documento, con lo que hace falta para programar.

**Lo que manda es el repo.** Las réplicas del lienzo imitan a Mimi. Colores, radios, sombras y movimiento salen de `theme-base.css`; si falta un token, se crea uno del componente con respaldo a uno existente, sin ruptura, y se anota como decisión por defecto. Donde el lienzo usa un color fijo (el fondo del visor, los avatares), en el repo va un token.

## Lo que pidió el usuario al revisar la tanda A (14/12/2026)

Rating, Scroll Area (salvo las flechas), Empty, Time Picker y la guía «Formularios» quedan bien.

- **Movimiento:** Button Group y Radio Group no animaban al tocarlos como los demás componentes. Todo componente interactivo usa las mismas transiciones (`mimi-transition`), el mismo efecto al presionar (`--mimi-press-scale`, y `--mimi-press-scale-sm` en los indicadores pequeños) y la misma entrada del indicador (punto, check) que Button, Checkbox y Switch, con los tokens de movimiento de `theme-base.css` y respetando `prefers-reduced-motion`. (M.39)
- **Scroll Area:** en Chrome de Windows se ven las flechas de la barra. Debe verse como las barras del lienzo: finas, sin flechas, pulgar redondeado. `::-webkit-scrollbar` primero (Chrome y Safari); `scrollbar-width` y `scrollbar-color` solo donde no hay `::-webkit-scrollbar` (`@supports not selector(::-webkit-scrollbar)`). (M.40)
- **Time Picker:** en la hoja del teléfono las columnas eran angostas y estaban apretadas en el centro, y la de minutos mostraba una barra gris. (M.41)

## Las barras del lienzo (referencia de Scroll Area)

- `::-webkit-scrollbar`: 10 px de ancho y alto; pista transparente; esquina transparente.
- Pulgar: el color del texto al 18 % (al 32 % con el ratón encima), con un borde transparente de 3 px y `background-clip: padding-box` (se ve de unos 4 px), radio completo.
- Sin botones de flecha.
- Donde no hay `::-webkit-scrollbar` (Firefox): `scrollbar-width: thin` y `scrollbar-color` con el pulgar al 22 % y la pista transparente.

## Tanda A, en el lienzo (referencia)

- **Radio Group:** `list` con descripción (uno deshabilitado al 50 %), `list` con error (bordes en `destructive` y el mensaje debajo) y `card` en tres columnas (ícono en un cuadro `primary-subtle`, título, texto y precio; la elegida con el borde `primary` y su marca). El punto entra con una escala (de 0 a 1) en 0,15 s; borde y sombra de la tarjeta, con transición.
- **Button Group:** texto, con menú (el botón con la flecha pegado, con una línea entre los dos sólidos), solo íconos y vertical. Solo las puntas quedan redondeadas.
- **Time Picker abierto:** el panel de Date Picker; columnas de horas y minutos de 180 px de alto con las opciones de 30 px de alto en letra monoespaciada, la opción elegida con el fondo `primary` a lo ancho de la columna, y la columna de a. m. / p. m. al lado; abajo, «Ahora» y «Listo».

## Tanda B

### Sidebar de dashboard (G5.1)

- Un marco con la barra a la izquierda (232 px abierta, 60 px plegada, con transición de ancho) y el contenido a la derecha. Fondo de la barra `card`, borde a la derecha.
- **Cabecera:** el logo (un cuadro de 26 px, radio 8 px, `primary`) y el nombre; a la derecha, el botón de plegar (30 px, ícono `panel-left`, `aria-label` «Colapsar el menú» / «Expandir el menú» y `aria-expanded`).
- **Búsqueda** (opcional, solo abierta): un campo pequeño con «Buscar» y la tecla `Ctrl K`.
- **Grupos con título** (11 px, mayúsculas, `muted-foreground`); los títulos se ocultan al plegar.
- **Ítems:** 34 px de alto, radio pequeño, 13 px; ícono de 16 px y texto; el actual con `aria-current`, fondo de acento y peso mayor. **Insignias** de conteo a la derecha (`primary-subtle` y `primary-text`, 10,5 px). Plegada: solo el ícono, centrado, con su nombre en un tooltip.
- **Pie:** el usuario (avatar de 30 px, nombre y correo), con un borde arriba; abre un menú.
- **Teléfono:** la barra se abre como Sheet desde la izquierda.

### Timeline (G5.5)

- Lista ordenada (`ol`, `li`) con una línea vertical de 2 px que une los puntos (la del último, transparente).
- **Seguimiento de un pedido:** cada paso con un punto de 28 px: hecho (relleno `primary` con un check), actual (borde `primary`, fondo `card`, un punto y un halo `ring-soft` de 4 px) y por venir (borde `border-strong`, texto en `muted-foreground`). Título (14 px, 600), hora en monoespaciada (12 px) y texto (13 px). La línea es `primary` después de un paso hecho y `border-strong` en los demás.
- **Actividad:** en lugar del punto, un avatar (28 px) o un ícono; el texto con negritas, la hora relativa («hace 2 h») y contenido opcional (una tarjeta con un comentario, una insignia).

### Image Preview (G5.4)

- **Galería:** miniaturas en una cuadrícula (3 columnas, proporción 4:3, radio del tema, cursor `zoom-in`), cada una un botón «Ver <nombre>».
- **Visor** sobre un Dialog: fondo oscuro con desenfoque (`--mimi-overlay-blur`); arriba, el nombre y el contador («2 / 6»), y las herramientas en un grupo (alejar, acercar, girar, descargar, cerrar), botones redondos de 36 px; en el centro, la imagen con «Anterior» y «Siguiente» a los lados; abajo, las miniaturas (40 × 28 px), la actual con borde claro y `aria-current`.
- Esc cierra; las flechas pasan de imagen; el foco queda atrapado y vuelve a la miniatura al cerrar. Las animaciones, las de Dialog.
