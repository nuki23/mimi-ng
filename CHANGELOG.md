# Cambios

Todos los cambios de `@mimi-ng/cli` y de los componentes que copia. Mimi usa [versionado semántico](https://semver.org/lang/es/): desde la 0.9.0 y hasta la 1.0, un cambio incompatible solo entra si es imprescindible, y va marcado como ruptura con cómo actualizar (ver [`docs/spec.md`](docs/spec.md), sección 12).

## 0.12.0 (26/12/2026): seis temas, y luz en los botones sólidos

**Sin rupturas.** Ningún selector, entrada, salida, atributo `data-*` ni nombre de variable cambia ni se quita. Tres temas nuevos, Nube, Tinta y Pop, que se agregan con un comando. En el tema «Mimi» se ven distintas dos cosas: la luz de los botones y el modo oscuro, más profundo.

### Cómo actualizar desde la 0.11.1

Instala la 0.12.0 (`npm i -D @mimi-ng/cli@0.12.0`, o con tu gestor) y ejecuta `ng g mimi` con **todos** tus componentes; con `--dry-run` ves antes lo que haría. Cambian casi todos: aceptan más variables para los temas nuevos, pero sin ellas no cambian de aspecto.

Revisa esto en tu app:

- **Los botones sólidos ahora tienen luz también en reposo** (temas «Mimi» y «Mono»): una banda clara arriba a la izquierda, que sigue al puntero y se queda donde este la dejó. Para que solo se enciendan con el puntero, como antes:

  ```ts
  provideMimiTheme({ effects: { glowRest: false } });
  ```

  O en tu CSS, después del tema: `:root { --mimi-glow-rest: 0; }`. Para quitar toda la luz, `effects: { glow: false }` (o `--mimi-glow-strength: 0`); si ya lo tenías así, no cambia nada.

- **El modo oscuro es más profundo** en «Mimi» y «Simple»: cambian los fondos; los textos, el color principal y los bordes, no. Los colores que ya hayas puesto tú siguen ganando. Para conservar los fondos de la 0.11.1:

  ```ts
  provideMimiTheme({
    darkColors: {
      background: 'oklch(0.205 0.014 292)',
      card: 'oklch(0.235 0.014 292)',
      popover: 'oklch(0.26 0.014 292)',
      muted: 'oklch(0.27 0.014 292)',
      secondary: 'oklch(0.3 0.014 292)',
      accent: 'oklch(0.3 0.014 292)',
      glass: 'oklch(0.205 0 0 / 0.7)',
    },
    darkVariables: {
      '--mimi-track': 'color-mix(in oklab, var(--mimi-foreground) 16%, var(--mimi-background))',
    },
  });
  ```

  Con «Simple», lo mismo sobre su preset: `{ ...MIMI_THEME_SIMPLE, darkColors: { … }, darkVariables: { ...MIMI_THEME_SIMPLE.darkVariables, '--mimi-track': … } }`. Si solo cambiaste el fondo o la tarjeta, mira que sigan combinando con los demás.

- **Con «Reducir movimiento»,** la luz de los botones sólidos se queda quieta en su esquina (antes no se veía).
- **`MIMI_THEME_NEUTRAL`** se pone al día y se llama también `MIMI_THEME_MONO` (los dos nombres sirven): en claro, el negro es algo más suave; las tarjetas oscuras, algo más claras; los textos y los bordes se marcan más y en oscuro el botón principal es blanco con luz negra. Ahora trae también `variables` y `darkVariables`, y su `name` es `mono`: si lo extiendes con las tuyas, mezcla las dos (`variables: { ...MIMI_THEME_NEUTRAL.variables, … }`); y si le cambias el color principal en oscuro, pon `'--mimi-primary-solid-glow': 'initial'` en `darkVariables` para volver a la luz blanca.
- **`effects.motion`** (`--mimi-motion-scale`) ahora también alcanza las duraciones que cada componente tenía escritas. Con `0`, solo se mueven los indicadores de carga.
- **El tema «Simple»** se ve igual que en la 0.11.1, salvo los fondos del modo oscuro y lo que se arregla.

### Temas

```bash
ng g mimi-theme nube
```

- **Nube:** azul sobre blanco, con sombras de color en vez de bordes. Los campos llevan una sola línea abajo y los botones suben con el puntero.
- **Tinta:** papel y tinta. Todo recto, líneas de 1 px, sin sombras ni movimiento; lo elegido va en tinta sólida.
- **Pop:** amarillo, borde negro de 2 px y sombra dura. Al presionar un botón, baja sobre su sombra.
- **Mono** y **Simple** ya vienen con Mimi.

El comando copia el tema (un archivo, tuyo) y te dice la línea para `app.config.ts` y cómo poner sus letras; no edita tus archivos ni instala nada. Después, `ng g mimi` lo actualiza. Los seis cumplen el contraste AA en claro y en oscuro.

**Para tu propio tema:** `fonts` acepta `heading`, `label`, `number` y `button`, y hay variables opcionales nuevas para los redondos, el texto y el borde del color principal, las tramas, el borde de los estados y el botón presionado. La lista, en [`docs/spec.md`](docs/spec.md), sección 6.8.

### Componentes

**Arreglado:**

- **Toolbar e Image Preview:** el anillo del foco de un botón deshabilitado se veía apagado.
- **Calendar, Date Picker y Date Range:** lo mismo en un día que no se puede elegir.
- **Date Picker, Date Range, Time Picker y Color Picker, en alto contraste:** el campo con el foco lleva un contorno; antes solo cambiaba el color de su borde.
- **Toolbar `sm`:** el contador tapaba casi la mitad del ícono.
- **File Upload:** el texto de ayuda no llegaba al contraste al arrastrar un archivo encima (4,35:1; ahora, el color del texto).
- **Botones dentro de una tarjeta con luz:** la luz del botón se movía con el puntero lejos de él.

### Documentación

- **Tema:** una tarjeta por tema, con una muestra de componentes reales, «Usar», «Descargar .css» y su comando. El menú del sitio tiene los seis, cada uno con sus letras.
- **El manifiesto para IA** (`mimi.json`) lista los temas, en `themes`.
- **Con la letra del navegador al doble, a 360 px,** ya no se cortan «Copiar como Markdown», el código en línea ni las demos de Input, Toolbar, Command e Image Preview. La demo de teléfono de Data Table ya no se sale de su tarjeta, y las de Image Preview se ven en Firefox (medían 0 px).
- **Si un archivo del sitio llegó mal,** la recarga automática ahora los corrige todos; a veces dejaba uno mal y mostraba el aviso.

## 0.11.1 (26/12/2026): los ocho componentes que faltaban, en el estilo «Mimi»

**Sin rupturas.** Command, Sheet, Sidebar, Tree, File Upload, Color Picker, Image Preview y Toolbar pasan a la píldora y a los altos de la 0.11.0. Ningún selector, entrada, salida, atributo `data-*` ni nombre de variable cambia. **El tema «Simple» se ve igual que en la 0.11.0,** salvo en lo que se arregla.

### Cómo actualizar desde la 0.11.0

Instala la 0.11.1 (`npm i -D @mimi-ng/cli@0.11.1`, o con tu gestor) y ejecuta `ng g mimi` con **todos** tus componentes; con `--dry-run` ves antes lo que haría. Cambian esos ocho, el tema, las utilidades y los que tienen un arreglo.

Revisa esto en tu app, si usas el tema «Mimi»:

- **Sidebar:** cada ítem mide 40 px (antes, 34), así que un menú de diez crece 60 px. La barra mide 236 px (antes, 232) y plegada, 61 (antes, 60). Para dejarlo como estaba: `--mimi-sidebar-item-height: 34px`, `--mimi-sidebar-width: 232px` y `--mimi-sidebar-width-collapsed: 60px`.
- **Tree:** cada fila mide 40 px (antes, 32) y cada nivel entra 30 px (antes, 18). Para dejarlo como estaba: `--mimi-tree-row-height: 32px` y `--mimi-tree-indent: 18px`.
- **Toolbar:** los botones van más juntos, el vidrio deja ver menos lo de detrás y lo encendido es violeta suave, no violeta lleno. Si le diste color a `--mimi-toolbar-active-bg`, `-active-fg`, `-pressed-bg` o `-ring`, sigue mandando el tuyo.
- **Si ya cambiaste una variable de estos componentes,** sigue ganando.

### Componentes

- **Command:** el buscador es un campo del tamaño del componente y la fila activa se marca con la píldora suave de las demás listas, que se desliza con el mouse y con las flechas. El panel es de vidrio.
- **Sheet:** a 8 px de los bordes, con las esquinas en paralelo a las opciones que lleva dentro. Entra sin rebote. También las hojas de Select, las fechas y los menús en el teléfono.
- **Sidebar y Tree:** filas en píldora de 34, 40 y 46 px. Una sola píldora sigue al mouse y al teclado y vuelve a la página actual o a lo elegido. Tree dibuja las líneas de cada nivel, y la flecha gira.
- **File Upload:** la zona se ilumina junto al puntero; con un archivo encima, el ícono sube. Cada archivo es una tarjeta con su avance, su error y «Reintentar».
- **Color Picker:** el panel va en paralelo a sus campos, el formato es un control segmentado con la píldora y el color elegido lleva un anillo separado.
- **Image Preview:** las herramientas van juntas en una barra de vidrio y el nombre, en otra. La miniatura actual lleva un anillo violeta. El visor toma el tamaño de donde está la galería.
- **Toolbar:** una sola píldora de vidrio del alto de un campo, en horizontal y en vertical. Las herramientas de las que se elige una comparten una píldora que se desliza. Si no cabe en una línea, `class="flex-wrap"` la parte en dos y conserva sus esquinas.

**Arreglado** (también en «Simple»):

- **Color Picker en alto contraste:** desaparecían el área, el tono y las muestras. Ahora se ven, y la elegida se distingue sin depender del color.
- **Date Range y Date Picker en alto contraste:** los días y el atajo elegidos solo se distinguían por la negrita.
- **Toolbar e Image Preview en alto contraste:** no se veía qué botón estaba encendido ni cuál era la miniatura actual.
- **Tree en alto contraste:** el foco del teclado no se veía en ninguna fila, y lo elegido solo se distinguía por la negrita.
- **Sidebar en alto contraste:** la página actual casi no se distinguía, y plegada, nada.
- **File Upload en alto contraste:** el foco de la zona casi no se veía.
- **Image Preview:** las miniaturas y la imagen ampliada salían con las esquinas rectas.
- **Tabs en pantallas angostas:** los nombres largos se tocaban. Ahora, si no caben en columnas iguales, cada pestaña mide lo que pide su nombre.
- **Dropdown Menu y Context Menu:** el anillo del foco de una opción deshabilitada se veía apagado.
- **Pagination `sm` con el dedo:** el campo de la página responde en 44 px de alto.

Y solo en «Mimi»: el borde de lo elegido (días, pestañas, opciones) se ve un poco más, para llegar a 3:1.

### Documentación

- **La cabecera del sitio,** en el teléfono con la letra al doble, ya no deja el menú fuera de la pantalla.
- **Tema:** se quita la muestra «Violeta», que se veía igual que «De fábrica».

## 0.11.0 (25/12/2026): botones en píldora y todo del mismo alto

**Trae dos rupturas, solo en variables del tema «Mimi»** (abajo, «Rupturas»): si no lees ni cambias esas variables, no te afectan. Ningún selector, entrada, salida, atributo `data-*` ni nombre de variable cambia ni se quita. Cambia el aspecto del tema «Mimi»; **el tema «Simple» se ve igual que en la 0.10.0.**

### Cómo actualizar desde la 0.10.0

Instala la 0.11.0 (`npm i -D @mimi-ng/cli@0.11.0`, o con tu gestor) y ejecuta `ng g mimi` con **todos** tus componentes, para que no convivan las dos formas; con `--dry-run` ves antes lo que haría. Cambian el tema, las utilidades y casi todos los campos, grupos y listas.

**Para volver al redondeo de la 0.10.0 en botones, campos, grupos y opciones de lista,** pon estas dos variables en tu preset, o en `:root` después del tema:

```ts
provideMimiTheme({
  variables: { '--mimi-button-radius-ratio': '0.38', '--mimi-button-radius-max': '1.2' },
});
```

Las cajas tienen las suyas: `--mimi-radius-card: 22px` (tarjetas, ahora 26), `--mimi-radius-panel: 22px` y `--mimi-radius-option: 16px` (paneles y opciones de Select, Combobox y menús), `--mimi-popover-radius: 20px` (ahora 26) y `--mimi-color-picker-radius: 16px` (ahora 26).

Revisa esto en tu app:

- **Redondeo:** botones, campos y opciones de lista son una píldora: 17, 22 y 25 px de radio en `sm`, `md` y `lg`. Lo de varias líneas (Textarea) usa el radio de su tamaño, no el de su alto. Con un `--mimi-radius` propio más pequeño quedan menos redondos: con 12 px, hasta 19,2; con 8, hasta 12,8; con 0, rectos.
- **Altos:** lo que va en una fila mide lo mismo, 34, 44 y 50 px. Cambian, en `sm` y `lg` sobre todo, Toggle Group, Tabs, Pagination, Tags Input, Toolbar (de 46, 54 y 62 a 34, 44 y 50) e Input OTP (casillas cuadradas de 34, 44 y 50).
- **Tus variables siguen mandando:** `--mimi-button-radius`, `--mimi-select-option-height`, `--mimi-combobox-option-height`, `--mimi-toolbar-item-size`, `--mimi-otp-width`, `--mimi-input-px`… Las excepciones, en «Rupturas» y en «Si usas variables del tema».

### Rupturas (qué cambia en algo que ya tenías y qué hacer)

- **RUPTURA: siete variables están ahora vacías en «Mimi»,** porque su valor sale del tamaño: `--mimi-radius-panel`, `--mimi-radius-option`, `--mimi-input-px`, `--mimi-list-item-px`, `--mimi-group-item-height`, `--mimi-code-width` y `--mimi-code-height`. Lo que rompe: un CSS tuyo que las **lee** sin respaldo (`border-radius: var(--mimi-radius-panel)`) se queda sin valor, y no da error. **Cómo actualizar:** búscalas en tu CSS y pon de respaldo el valor de la 0.10.0: `var(--mimi-radius-panel, 22px)`, `var(--mimi-radius-option, 16px)`, `var(--mimi-input-px, 14px)`, `var(--mimi-list-item-px, 12px)`, `var(--mimi-group-item-height, 34px)`, `var(--mimi-code-width, 44px)` y `var(--mimi-code-height, 48px)`. Si les **das** un valor, no hagas nada: manda en los tres tamaños, como antes.
- **RUPTURA: `--mimi-radius-card` ya no cambia Command ni Tree, y `--mimi-radius-group-item` ya no cambia las horas de Time Picker ni los atajos de Date Range:** su radio sale del alto de sus filas. Lo que rompe: si les diste un valor, esas piezas dejan de seguirlo (las tarjetas y los días del calendario sí lo siguen). **Cómo actualizar:** en Command y Tree, `class="rounded-[…]"` para la caja, y `--mimi-command-item-radius` y `--mimi-tree-row-radius` para sus filas; en las horas y los atajos, este CSS (14px era el valor de la 0.10.0):

  ```css
  [data-slot='columns'] [role='option'],
  [data-slot='presets'] button {
    --mimi-list-radius: 14px;
  }
  ```

### Si usas variables del tema

Si no tocaste ninguna de estas, no tienes que hacer nada.

- **`--mimi-list-item-height`** cambia solo las listas `md` de Select y Combobox (antes, las tres); para las otras están `--mimi-list-item-height-sm` y `-lg`.
- **`--mimi-input-px`** mueve también el lado del chevron de Select y Combobox (antes, fijo en 10 px); para uno distinto, `--mimi-input-pe`.
- **`--mimi-rim-hover` y `--mimi-input-hover`** no se ven mientras la luz está encendida: el borde se queda en su color y solo se ilumina la parte cercana al puntero. Con la luz apagada (`effects: { glow: false }`) se ven como antes.
- **La luz:** `--mimi-glow-solid` es ahora una banda pegada al borde de los botones sólidos (antes, todo el fondo, y venía transparente). Las variables `--mimi-light-*` se ponen en la pieza, no en `:root` ni en un contenedor.

### Componentes

- **La luz se ve moverse:** es un foco pequeño que ilumina solo el tramo del borde junto al puntero. Antes, el borde entero cambiaba de color.
- **Los botones sólidos brillan por dentro,** pegado al borde, sin perder contraste: el texto queda siempre en 4,5:1 o más.
- **Las cajas van en paralelo con lo que llevan dentro:** en Toggle Group, Tabs, Pagination, Input Group, las listas y los menús, la curva de fuera sigue la de dentro.
- **Las listas siguen el tamaño del campo que las abre:** opciones y buscador de 34, 40 y 46 px, con su letra y su ícono, en Select, Combobox, los menús, Time Picker, los atajos de Date Range, Color Picker y «Registros por página» de Pagination. En la hoja del teléfono, 44 px como mínimo.
- **Relleno lateral** de campos y opciones por tamaño: 14, 18 y 22 px.

**Arreglado:**

- **El panel toma el tamaño de su campo.** Un Date Range o una Pagination con `size` propio, dentro de un contenedor con otro `mimiSize`, abría el panel con el tamaño del contenedor.
- **Input:** con la luz encendida, el borde se pintaba dos veces.
- **Select en alto contraste:** el foco del teclado no se veía.
- **Con `--mimi-radius: 0`,** los paneles de las listas quedan rectos.

### Documentación

- **Tema:** los dos temas de Mimi, qué los distingue y cómo activar «Simple». El menú «Tema» del sitio muestra solo el nombre.
- **La política de cambios,** al día: desde la 0.9.0, un cambio incompatible solo entra si es imprescindible.

## 0.10.0 (24/12/2026): el estilo nuevo de Mimi, e Input Group

**Cambia el aspecto por defecto de todos los componentes. Tu código no cambia:** los selectores, las entradas, las salidas y los atributos `data-*` son los mismos. El aspecto de antes sigue disponible como tema «Simple».

### Volver al aspecto de antes: el tema «Simple»

```ts
// app.config.ts
import { provideMimiTheme } from '@/components/ui/theme/provider';
import { MIMI_THEME_SIMPLE } from '@/components/ui/theme/simple';

providers: [provideMimiTheme(MIMI_THEME_SIMPLE)];
```

Para cambiarle algo, parte de él: `provideMimiTheme({ ...MIMI_THEME_SIMPLE, colors: { … } })`. Una diferencia: en «Simple», la píldora de Tabs y Toggle Group cambia de sitio sin deslizarse; para que se deslice, `effects: { highlightSlide: true }`.

**Límite conocido:** en «Simple», el Switch apagado se ve igual que en la 0.9.8, y su contraste con el fondo no llega a 3:1 (1,53:1 en claro y 1,84:1 en oscuro). Para darle un borde que sí llega, pon `--mimi-choice-switch-border` en claro y en oscuro:

```ts
const switchBorder = { '--mimi-choice-switch-border': 'var(--mimi-input)' } as const;

provideMimiTheme({
  ...MIMI_THEME_SIMPLE,
  variables: { ...MIMI_THEME_SIMPLE.variables, ...switchBorder },
  darkVariables: { ...MIMI_THEME_SIMPLE.darkVariables, ...switchBorder },
});
```

### Cómo actualizar desde la 0.9.9

Instala la 0.10.0 (`npm i -D @mimi-ng/cli@0.10.0`, o con tu gestor) y ejecuta `ng g mimi` con **todos** tus componentes, para que no convivan los dos aspectos; con `--dry-run` ves antes lo que haría. Cambian el tema, las utilidades y casi todos los componentes.

- **No modificaste nada:** se actualiza solo.
- **Modificaste el tema o un componente:** la CLI no cambia nada y muestra el aviso de siempre, con sus tres salidas (`--overwrite`, adaptar a mano o `--partial`). Con `--partial`, los componentes nuevos sobre tu tema de antes se ven como antes: cada variable nueva tiene de respaldo su valor anterior.

Revisa esto en tu app:

- **Altos:** un control `md` pasa de 40 a 44 px, `sm` de 32 a 34 y `lg` de 48 a 50. Para los de antes en botones y campos, `controls: { height: 'var(--mimi-control-height-touch, 2.5rem)', heightSm: '2rem', heightLg: '3rem' }` en tu preset (así, con el dedo siguen en 44). Tabs, Toggle Group y las opciones de las listas tienen sus propias medidas: para todas, el tema «Simple».
- **Radio:** `--mimi-radius` pasa de 12 a 16 px. En botones y campos, el radio sale además del alto (13, 17 y 19 px en `sm`, `md` y `lg`), así que un campo y el botón de al lado coinciden. Tus variables (`--mimi-radius`, `--mimi-input-radius`, `--mimi-select-radius`…) siguen mandando.
- **Un color propio en oscuro, escrito en tu CSS:** los botones sólidos usan ahora `--mimi-primary-solid`. Si cambias `--mimi-primary` dentro de `.dark`, pon también `--mimi-primary-solid` y `--mimi-primary-solid-foreground`. Con `provideMimiTheme` no hace falta.
- **Card** es ahora `relative isolate`: un elemento con `z-index` dentro de una tarjeta ya no se compara con los de fuera. Y con `overflow-hidden` en la tarjeta, la luz del borde no se ve.
- **Data Table:** la paginación flota abajo al centro. Para la barra de antes, `paginationPosition="bar"`.
- **Chip** ya no sigue a `--mimi-badge-radius`: usa `--mimi-radius-mark` (o `--mimi-chip-radius`).
- **`--mimi-table-bg`** en Data Table pinta las filas, y no la caja de fuera.

### Componentes

**Nuevo:**

- **Input Group** (`ng g mimi input-group`): íconos, textos y botones dentro de la caja de un Input. El valor y el formulario siguen en tu `<input mimiInput>`.
- **Data Table:** la entrada opcional `paginationPosition` (`floating` o `bar`).

**Aspecto nuevo:**

- **Una luz sigue al puntero** en el borde de botones, campos y tarjetas. No aparece con el dedo ni si el sistema pide reducir el movimiento.
- **Lo elegido se ve igual en todas partes:** violeta suave con borde, en Tabs, Toggle Group, Pagination, listas y calendarios. Lo resaltado, en gris. En Select y Combobox, lo elegido va en negrita y sin chulito (vuelve en alto contraste).
- **La píldora se desliza** hasta lo elegido y, en las listas y los menús, sigue al puntero y al teclado.
- **Botones:** los de color, sólidos y con texto blanco; los demás, con el fondo suave de los campos. Botones y campos se hunden un poco al presionar.
- **Checkbox, Radio Group y Switch**, más grandes (22 px en `md`).
- **Tooltip**, una tarjeta pequeña con borde; **Toast**, neutro, con el color solo en el ícono; **Data Table** y **Accordion**, una caja con tarjetas dentro.

**Arreglado:**

- **Alto contraste** (los colores forzados de Windows): se ve la opción activa con el teclado en Select, Combobox y los menús, y lo elegido en Tabs y Toggle Group.
- **Pagination:** el foco de «Registros por página» se ve con un contorno; antes solo tenía un halo muy suave.

### Tema

- **`effects`** en el preset: `glow`, `highlightSlide`, `press` y `motion`, para apagar o graduar la luz, el deslizamiento, el hundido y los resortes.
- **`MIMI_THEME_SIMPLE`**, y las variables nuevas (`--mimi-glow-*`, `--mimi-selected-*`, `--mimi-highlight-*`, `--mimi-<tono>-solid` y los radios por pieza).
- **Utilidades nuevas:** `utils/light.ts`, `utils/pill.ts` y `utils/list-pill.ts`; la CLI las copia con los componentes que las usan.

### Documentación

- El menú «Tema» del sitio deja elegir entre Mimi y Simple.
- Página nueva de Input Group, y las medidas de todas las páginas al día.

## 0.9.9 (22/12/2026): el manifiesto para tu asistente de IA

Sin rupturas (spec 12): ningún nombre público, entrada, salida ni valor por defecto cambia ni se quita.

### Cómo actualizar desde la 0.9.8

Instala la 0.9.9 (`npm i -D @mimi-ng/cli@0.9.9`, o con tu gestor). Los componentes, los Blocks, el tema y las utilidades son los mismos de la 0.9.8: no hace falta ejecutar `ng g mimi`.

### CLI

- **El manifiesto viaja dentro del paquete:** `node_modules/@mimi-ng/cli/dist/catalog.es.json` y `catalog.en.json`, con cada componente y cada Block de la versión que tienes instalada. Sirven sin conexión. No es el `mimi.json` de tu proyecto, y ni `ng add` ni `ng g mimi` lo copian a tu proyecto.

### Documentación

Solo el sitio; sin efecto en lo que copia la CLI:

- **El manifiesto, `mimi.json`**, en [ng.mimiworks.dev/mimi.json](https://ng.mimiworks.dev/mimi.json) y en inglés en [/en/mimi.json](https://ng.mimiworks.dev/en/mimi.json). De cada componente y cada Block: para qué sirve, cuándo usarlo, cuándo no (y qué pieza de Mimi conviene en ese caso), palabras clave, el comando que lo instala, sus entradas y salidas con sus tipos, un ejemplo mínimo y su accesibilidad.
- **Las 62 piezas** (53 componentes y 9 Blocks) tienen esos cuatro campos nuevos (para qué, cuándo sí, cuándo no y palabras clave), en español y en inglés.
- **`llms.txt` y el Markdown de cada página** muestran también los cuatro campos; «Copiar como Markdown», lo mismo.
- **Página nueva `mimi.json`** (`/docs/ai/manifest`): dónde está el manifiesto, qué trae, un ejemplo y cómo dárselo a tu asistente. En Para IA y en la página de inicio, el manifiesto aparece como «Disponible».
- **Menú lateral:** marca solo la página actual, también cuando su dirección está dentro de la de otra.

## 0.9.8 (19/12/2026): la burbuja de Slider en alto contraste, y página de inicio nueva

Sin rupturas (spec 12): ningún nombre público, entrada, salida ni valor por defecto cambia ni se quita.

### Cómo actualizar desde la 0.9.7

Instala la 0.9.8 (`npm i -D @mimi-ng/cli@0.9.8`, o con tu gestor) y ejecuta `ng g mimi slider`; con `--dry-run` ves antes lo que haría. Solo cambia Slider. El tema, las utilidades y los demás componentes son los mismos de la 0.9.7.

- **No modificaste Slider:** se actualiza solo.
- **Lo modificaste:** la CLI te avisa y no lo toca.
- **Modificaste el tema:** no cambió en esta versión; la CLI lo deja como está y sigue.

### Componentes

**Arreglado:**

- **Slider:** en alto contraste (los colores forzados de Windows), la burbuja con el valor lleva borde; antes quedaba del color de la página y el valor parecía parte de la etiqueta. El aspecto normal no cambia.

Cambia `slider/slider.ts`.

### Documentación

Solo el sitio; sin efecto en lo que copia la CLI:

- **Página de inicio nueva**, en español e inglés, con una app de ejemplo hecha con los componentes de Mimi. Con una conexión lenta, el título aparece un segundo antes.
- **Página nueva «Para IA»** (`/docs/ai`): cómo darle la documentación de Mimi a tu asistente con `llms.txt` y el Markdown de cada página, y lo que llega después, marcado «Pronto».

## 0.9.7 (18/12/2026): Slider y Progress en alto contraste, y la barra de Image Preview

Sin rupturas (spec 12): ningún nombre público, entrada, salida ni valor por defecto cambia ni se quita.

### Cómo actualizar desde la 0.9.6

Instala la 0.9.7 (`npm i -D @mimi-ng/cli@0.9.7`, o con tu gestor) y ejecuta `ng g mimi` con tus componentes; con `--dry-run` ves antes lo que haría. Cambian tres componentes: Slider, Progress e Image Preview. El tema y las utilidades son los mismos de la 0.9.6.

- **No modificaste nada:** los tres se actualizan solos.
- **Modificaste uno de los tres:** la CLI te avisa y no lo toca; los demás se actualizan.
- **Modificaste el tema:** no cambió en esta versión; la CLI lo deja como está y sigue.

### Componentes

**Arreglado:**

- **Slider y Progress:** en alto contraste (los colores forzados de Windows) se ven la pista y lo que va lleno; antes, el navegador les quitaba el fondo y no se veían. El aspecto normal no cambia.
- **Image Preview:** si el nombre no cabe al lado de los botones, la barra pasa a dos filas antes de cortarlo (a 390 px se leía «Mont…»). Solo se corta si no cabe ni en una fila propia.

Cambian `slider/slider.ts`, `progress/progress.ts` e `image-preview/image-preview.ts`.

### Documentación

Solo el sitio; sin efecto en lo que copia la CLI:

- **El CSS que se descarga al entrar** es unos 17 kB más pequeño: el buscador y cuatro componentes que solo usan sus páginas traen sus estilos aparte, y el buscador espera a tenerlos para abrirse.

## 0.9.6 (17/12/2026): accesibilidad de Image Preview, Switch y Rating, y actualizar con el tema modificado

Sin rupturas (spec 12): ningún nombre público, entrada, salida ni valor por defecto cambia ni se quita.

### Cómo actualizar desde la 0.9.5

Instala la 0.9.6 (`npm i -D @mimi-ng/cli@0.9.6`, o con tu gestor) y ejecuta `ng g mimi` con tus componentes; con `--dry-run` ves antes lo que haría. Cambian cinco componentes: Image Preview, Rating, Switch, Sidebar y Command. El tema y las utilidades son los mismos de la 0.9.4 y la 0.9.5.

- **No modificaste nada:** los cinco se actualizan solos.
- **Modificaste uno de los cinco:** la CLI te avisa y no lo toca; los demás se actualizan.
- **Modificaste el tema:** ya no hace falta `--partial`. La CLI ve que el tema no cambió en esta versión, lo deja como está y sigue.

### Componentes

**Arreglado:**

- **Image Preview:** el anillo de foco se ve en claro y en oscuro; la miniatura actual se distingue bien; si el nombre no cabe, la barra pasa a dos filas; y al cerrar, el foco vuelve a quien lo abrió (la miniatura o tu botón), aunque hayas pasado a otra imagen.
- **Rating:** en `sm`, cada estrella tiene un área de 24 × 24 px para el dedo; el dibujo mide lo mismo.
- **Switch:** en alto contraste se ve si está encendido. El aspecto normal no cambia.
- **Sidebar:** el botón de plegar se llama siempre igual («Side menu» o «Menú lateral») y el lector de pantalla dice si está abierta o cerrada. Es un texto nuevo y opcional, `toggle`; si cambiaste `collapse`, se usa el tuyo. `expand` ya no se usa, pero sigue en la interfaz.
- **Command:** a pantalla completa en el teléfono, la lista llena el alto y el pie queda abajo.

Cambian `image-preview/image-preview.ts`, `rating/rating.ts`, `switch/switch.ts`, `sidebar/sidebar.ts`, `sidebar/sidebar-texts.ts` y `command/command.ts`.

### CLI

- **Un tema modificado ya no detiene la actualización si no hace falta:** si el tema de la versión nueva es igual al que tenías de base, la CLI lo conserva con tus cambios, lo dice y sigue. Si el tema sí cambió, se detiene como antes y muestra las tres salidas.

### Documentación

Solo el sitio; sin efecto en lo que copia la CLI:

- **En el teléfono:** el buscador es una hoja que sube desde abajo y se ajusta al teclado, y el menú es el Sheet de Mimi.

## 0.9.5 (15/12/2026): Image Preview se mueve con zoom, y mejoras de accesibilidad

Sin rupturas (spec 12): ningún nombre público, entrada, salida ni valor por defecto cambia ni se quita.

### Cómo actualizar desde la 0.9.4

Instala la 0.9.5 (`npm i -D @mimi-ng/cli@0.9.5`, o con tu gestor) y ejecuta `ng g mimi` con tus componentes; con `--dry-run` ves antes lo que haría. Cambian cinco componentes: Image Preview, Time Picker, Rating, Radio Group y Sidebar. El tema y las utilidades son los mismos de la 0.9.4.

- **No modificaste nada:** los cinco se actualizan solos.
- **Modificaste uno de los cinco:** la CLI te avisa y no lo toca; los demás se actualizan.
- **Modificaste el tema:** `ng g mimi` no cambia nada y muestra el aviso de siempre. En esta versión, usa `--partial` (`ng g mimi image-preview --partial`): actualiza los componentes y deja tu tema como está. Es seguro, porque el tema no cambió; no hagas caso de la frase del aviso sobre tokens nuevos.

### Componentes

**Añadido:**

- **Image Preview, moverse con zoom:** se arrastra la imagen con el dedo o el ratón, hasta sus bordes; doble toque o doble clic acerca a ese punto, y otra vez vuelve al tamaño normal; pellizcar acerca y aleja. Con el teclado, las flechas mueven la imagen y «0» vuelve al tamaño normal. Con zoom, ← y → ya no pasan de imagen; sin zoom, como antes. Dos textos nuevos y opcionales en `MIMI_IMAGE_PREVIEW_TEXT`: `zoomHelp` (la ayuda del teclado) y `zoomLevel` (el anuncio del nivel de zoom).

**Arreglado:**

- **Image Preview:** el zoom y el giro se animan; un clic en la imagen o en un hueco de la barra ya no deja el visor sin teclado; y si las miniaturas no caben, se llega a todas y la actual queda a la vista.
- **Time Picker:** con una hora fuera del paso (`07:32`, de 15 en 15), se llega a los minutos con Tab. En alto contraste se ve la opción elegida.
- **Rating:** en el teléfono, tocar una estrella ya no elige la siguiente; las flechas se ven aunque el ratón esté encima; y en solo lectura con `aria-labelledby`, el lector de pantalla lee también el valor.
- **Radio Group:** un clic no enfoca una opción deshabilitada. En alto contraste se ve la opción elegida.
- **Sidebar:** el disparador del teléfono no lleva `aria-controls`, que apuntaba a una barra vacía.

Cambian `image-preview/image-preview.ts`, `image-preview/image-preview-texts.ts`, `time-picker/time-picker.ts`, `rating/rating.ts`, `radio-group/radio-group.ts` y `sidebar/sidebar.ts`.

### CLI

- Los comentarios del código del paquete ya no citan tareas internas de Mimi. El comportamiento no cambia.

### Documentación

Solo el sitio; sin efecto en lo que copia la CLI:

- **Cambiar de página es más rápido:** lo que hace falta se pide antes del clic, y una barra arriba avisa si la página tarda.
- **Accesibilidad:** «Saltar al contenido» lleva al contenido y no al menú lateral; el menú del teléfono marca la sección actual; y los ejemplos de Empty no pierden el foco.

## 0.9.4 (15/12/2026): nueve componentes nuevos y la guía «Formularios»

Sin rupturas (spec 12): solo se agregan componentes, tipos y variables; ningún nombre público, entrada, salida ni valor por defecto cambia ni se quita.

### Cómo actualizar desde la 0.9.3

Instala la 0.9.4 (`npm i -D @mimi-ng/cli@0.9.4`, o con tu gestor) y ejecuta `ng g mimi` con tus componentes; con `--dry-run` ves antes lo que haría. Cambia el tema: `theme-base.css` agrega variables (la escala de Empty y la de Rating, abajo) y `theme/types.ts` los tipos de los componentes nuevos; nada de lo que ya estaba cambia.

- **No modificaste el tema:** se actualiza solo y la CLI lo dice («theme actualizado de 0.9.3 a 0.9.4»). Los componentes que no tocaste, igual.
- **Modificaste el tema o un componente:** `ng g mimi` no cambia nada y muestra el aviso de siempre, con sus tres salidas (`--overwrite`, adaptar a mano o `--partial`; ver «Cómo actualizar desde la 0.9.0», en la 0.9.1). Para adaptar a mano el tema, copia estas líneas en `theme-base.css`, al final de los bloques de la escala (`:root, [data-size='md']`, `[data-size='sm']` y `[data-size='lg']`), como las de los demás componentes:

  ```css
  /* :root, [data-size='md'] */
  --mimi-empty-p: var(--mimi-empty-padding, 2rem);
  --mimi-empty-icon-s: var(--mimi-empty-icon-size, 44px);
  --mimi-empty-svg: 22px;
  --mimi-empty-title: 1rem;
  --mimi-empty-text: 0.875rem;
  --mimi-empty-gap-s: 0.5rem;
  --mimi-rating-s: var(--mimi-rating-size, 1.25rem);
  /* [data-size='sm'] */
  --mimi-empty-p: 1.5rem;
  --mimi-empty-icon-s: 36px;
  --mimi-empty-svg: 18px;
  --mimi-empty-title: 0.9375rem;
  --mimi-empty-text: 0.8125rem;
  --mimi-empty-gap-s: 0.375rem;
  --mimi-rating-s: 1rem;
  /* [data-size='lg'] */
  --mimi-empty-p: 3rem;
  --mimi-empty-icon-s: 52px;
  --mimi-empty-svg: 26px;
  --mimi-empty-title: 1.125rem;
  --mimi-empty-text: 0.9375rem;
  --mimi-empty-gap-s: 0.75rem;
  --mimi-rating-s: 1.5rem;
  ```

  Sin ellas, Empty y Rating usan sus valores de respaldo de `md` en los tres tamaños. Los demás componentes nuevos no necesitan nada en `theme-base.css`: sus variables tienen respaldo a tokens que ya existían.

### Componentes

**Añadido** (cada uno con `ng g mimi <nombre>`, su página en el sitio, en español e inglés, y sus variables `--mimi-<nombre>-*` en la tabla de tokens):

- **Empty** (`empty`): el estado vacío. `MimiEmpty` (variantes normal y con borde punteado, tamaños `sm`, `md`, `lg`), `MimiEmptyIcon`, `MimiEmptyTitle`, `MimiEmptyDescription`, `MimiEmptyActions`, `MimiEmptyImports`, `MimiEmptyVariant`; en el preset, `components.empty`.
- **Button Group** (`button-group`): `[mimiButtonGroup]` junta Buttons en una fila o columna (`orientation`), con los bordes pegados, `role="group"` y su `aria-label`; cada botón anima como Button. `MimiButtonGroup`, `MimiButtonGroupOrientation`. No cambia Button.
- **Radio Group** (`radio-group`): patrón Radio Group de la APG (una parada de Tab, flechas que mueven y eligen), variantes `list` y `card`, vertical u horizontal, deshabilitado por grupo o por ítem y error con `data-invalid`; `FormValueControl` (Signal Forms, Reactive Forms y `ngModel`). El punto entra con una escala y las tarjetas se hunden al presionar. `MimiRadioGroup`, `MimiRadioGroupItem`, `MimiRadioGroupIcon`, `MimiRadioGroupDescription`, `MimiRadioGroupImports`, `MimiRadioGroupVariant`, `MimiRadioGroupOrientation`; en el preset, `components.radioGroup`.
- **Scroll Area** (`scroll-area`): `[mimiScrollArea]`, la barra nativa con el aspecto de Mimi: fina, sin flechas (también en Chrome de Windows), pulgar redondeado; sombras en los bordes con `edges`; se enfoca solo si desborda. `MimiScrollArea`, `MimiScrollAreaOrientation`; variables `--mimi-scrollbar-*` y, en el preset, `components.scrollArea`.
- **Time Picker** (`time-picker`): de la familia de Date Picker (mismo disparador y panel, mismo `size`), 12 o 24 horas según `hourCycle` o el idioma, columnas anchas en la hoja del teléfono; `FormValueControl`. `MimiTimePicker`, `MimiTime`, `mimiIsTime`, `mimiTimeToMinutes`, `mimiTime`, `mimiFormatTime`, `mimiUses12Hours`, `mimiDayPeriods`; textos `MIMI_TIME_PICKER_TEXT`; en el preset, `components.timePicker`.
- **Rating** (`rating`): estrellas de solo lectura o editables (grupo de radios), medias estrellas, `sm`, `md`, `lg`; `FormValueControl`. `MimiRating`; textos `MIMI_RATING_TEXT`; en el preset, `components.rating`.
- **Timeline** (`timeline`): directivas sobre tu `ol`/`ul` y `li`, para el seguimiento de un pedido (`status`: hecho, actual, por venir; el actual con `aria-current="step"`) o la actividad (con un avatar o un ícono). `MimiTimeline`, `MimiTimelineItem`, `MimiTimelineMarker`, `MimiTimelineHeader`, `MimiTimelineTitle`, `MimiTimelineTime`, `MimiTimelineDescription`, `MimiTimelineImports`, `MimiTimelineStatus`; textos `MIMI_TIMELINE_TEXT`; en el preset, `components.timeline`.
- **Image Preview** (`image-preview`, instala también Dialog): una galería de miniaturas que abre un visor sobre Dialog, con acercar, girar, descargar, anterior y siguiente (también ← y →), la tira de miniaturas y el foco devuelto a la miniatura. `MimiImagePreview` (`open(i)`, `close()`), `MimiImage`, `MimiImagePreviewImports`; textos `MIMI_IMAGE_PREVIEW_TEXT`; en el preset, `components.imagePreview`.
- **Sidebar** (`sidebar`, instala también Button, Sheet y Tooltip): el menú lateral de una aplicación, con grupos con título, insignias y el ítem actual; se pliega a íconos con el nombre en un tooltip, y en el teléfono es una hoja. `MimiSidebar` (`[(collapsed)]`, `[(open)]`, `breakpoint`), `MimiSidebarCollapse`, `MimiSidebarTrigger`, `MimiSidebarHeader`, `MimiSidebarContent`, `MimiSidebarFooter`, `MimiSidebarGroup`, `MimiSidebarGroupLabel`, `MimiSidebarItem`, `MimiSidebarLabel`, `MimiSidebarBadge`, `MimiSidebarImports`; textos `MIMI_SIDEBAR_TEXT`; en el preset, `components.sidebar`.
- **Tema:** los tipos `MimiEmptyTokens`, `MimiRadioGroupTokens`, `MimiScrollAreaTokens`, `MimiTimePickerTokens`, `MimiRatingTokens`, `MimiTimelineTokens`, `MimiImagePreviewTokens` y `MimiSidebarTokens`, y las variables de la escala de Empty y Rating en `theme-base.css` (arriba). Cambian `theme/theme-base.css`, `theme/types.ts` y `theme/provider.ts`.

**Cambiado** (sin cambio de API):

- **dashboard-01:** solo un comentario (ya no cita una decisión interna). Al actualizar, el archivo cuenta como cambiado en la versión nueva.

### CLI

- **Arreglo:** con un Angular de prueba (`next`, `rc`), `ng g mimi` agrega `@angular/aria` y `@angular/cdk` en la versión exacta de `@angular/core`, en vez de con su rango, para que npm no elija versiones distintas de los dos. Con versiones estables, nada cambia.
- El README del paquete, en inglés y en español.

### Documentación

Solo el sitio; sin efecto en lo que copia la CLI:

- **Guía «Formularios»** (Signal Forms y Reactive Forms en cada ejemplo): inicio de sesión, registro con contraseña que coincide, dirección con campos que dependen de otros, una lista de ítems, Radio Group en tarjetas y **Fechas** (Date Picker entre una fecha fija y hoy, con la misma regla en el formulario, y un periodo con dos Date Picker y su validador entre campos).
- **El sitio en inglés** (`/en`), con el idioma en la cabecera, y **`llms.txt`**, `llms-full.txt` y un `.md` por página, en los dos idiomas.

## 0.9.3 (14/12/2026): variables de movimiento, `sheetClass` en los menús y `sm` coherente

Sin rupturas (spec 12): ningún nombre público, entrada, salida ni valor por defecto cambia ni se quita. Se añaden entradas y variables nuevas (Command, Dropdown Menu, Context Menu y los temas); cambian el aspecto de `sm` en algunos campos y dónde queda la opción elegida en la hoja de Select.

### Cómo actualizar desde la 0.9.2

Instala la 0.9.3 (`npm i -D @mimi-ng/cli@0.9.3`, o con tu gestor) y ejecuta `ng g mimi` con tus componentes (por ejemplo, `ng g mimi select dropdown-menu command input badge`); con `--dry-run` ves antes lo que haría. Cambia el tema (`theme-base.css`, tres variables internas de la escala, y `theme/types.ts`) y la utilidad de los campos (`utils/field-styles.ts`):

- **No modificaste nada:** se actualiza todo solo, también el tema, y la CLI lo dice («theme actualizado de 0.9.2 a 0.9.3», «select actualizado de 0.9.2 a 0.9.3»).
- **Modificaste un componente o el tema:** `ng g mimi` no cambia nada y muestra el aviso de siempre, con sus tres salidas (`--overwrite`, adaptar a mano o `--partial`; ver «Cómo actualizar desde la 0.9.0», en la 0.9.1). Con `--partial` y el tema de la 0.9.2, los componentes compilan y se ven como en la 0.9.2: las variables nuevas tienen su valor de respaldo en cada componente, así que solo falta el cambio de `sm` de abajo.

### Componentes

**Añadido:**

- **Command:** `current` en cada comando (`MimiCommandItem.current`: `true`, `'page'`, `'step'` o `'location'`) pone `aria-current` y una marca visible en ese comando. La salida nueva `(escape)` de `mimi-command` avisa de Escape con el buscador vacío, para cerrar la hoja o el panel que lo contenga. Cambian `command/command.ts` y `option-list/option-list.ts` (el campo opcional `current` en `MimiListOption`).
- **Dropdown Menu y Context Menu:** entrada nueva `sheetClass`, las clases de la hoja del teléfono, mezcladas con `cn()`. Con ella vuelve la hoja flotante de antes de la 0.9.2: `sheetClass="[--mimi-sheet-inset:0.5rem] rounded-b-[var(--mimi-radius-card)] border-x border-b pb-0"`. Cambian `dropdown-menu/dropdown-menu.ts` y `context-menu/context-menu.ts`.
- **Variables de movimiento para temas**, neutras por defecto: sin definirlas, nada cambia.
  - En todos los campos: `--mimi-input-focus-line` y `--mimi-input-focus-line-color` (una línea abajo con el foco: una sombra interior que aparece sin animación), `--mimi-input-focus-lift` (cuánto sube) y `--mimi-input-focus-shadow` (una sombra).
  - En Button: `--mimi-button-hover-lift`.
  - En el preset: `components.input.focusLine`, `focusLineColor`, `focusLift`, `focusShadow` y `components.button.hoverLift`.
  - Con movimiento reducido, nada sube.
  - Los campos no llevan ninguna clase de fondo salvo el color, así que un fondo propio (por ejemplo, una lupa con `bg-[url(…)] bg-no-repeat`) se ve como en la 0.9.2. `--mimi-transition` no cambia.
  - Cambian `utils/field-styles.ts`, `button/button.variants.ts` y `theme/types.ts`.

**Cambiado** (comportamiento y aspecto, sin cambio de API):

- **Select en la hoja del teléfono:** al abrir, la opción elegida queda en el centro de la lista (antes, en el borde de abajo). Cambia `select/select.ts`.
- **Tamaño `sm` coherente:** en `sm`, Textarea, Select, Combobox, Number Input, Input Mask, Tags Input, Date Picker, Date Range y Color Picker usan la letra de Input en `sm` (13 px en vez de 14); Badge baja a 11 px y Toggle Group a 12,5 px. `md` y `lg` no cambian, tampoco el alto de línea (20 px). Si tu tema define `--mimi-input-font-size` (Textarea), `--mimi-badge-font-size` o `--mimi-toggle-group-font-size`, se sigue usando en los tres tamaños, como en la 0.9.2. Cambian `theme-base.css` y los archivos de esos componentes.

**Aviso:** una sombra interior propia en un campo (`inset-shadow-*`) se sustituye mientras el campo tiene el foco: sin tema, por ninguna; con `--mimi-input-focus-line`, por la línea. En la 0.9.2 se mantenía. Si la usas, ponla en un elemento que envuelva el campo.

### Documentación

Solo el sitio; sin efecto en lo que copia la CLI:

- **Tema:** en el teléfono, una sombra en el borde de los colores avisa de que hay más (más marcada en oscuro).
- **Instalación:** con pnpm, `ng add` se ejecuta en tu máquina y el lockfile se sube; en CI, `frozen-lockfile` falla con `ERR_PNPM_OUTDATED_LOCKFILE` si no se hizo así.
- **«Uso»:** la frase de «Auto» solo con «Auto» elegido; en Password, `disabled` con Signal Forms explicado y la etiqueta «Medidor».
- **CI:** la CLI se prueba en proyectos limpios con cada versión de Angular soportada.

## 0.9.2 (09/12/2026): hojas del teléfono en Select y menús, y el sitio nuevo

Sin rupturas (spec 12): ningún nombre público, entrada, salida ni valor por defecto cambia. Cambia el aspecto de la hoja inferior de Select, Dropdown Menu y Context Menu en el teléfono, y se arregla `align="end"` de Dropdown Menu escrito como atributo. El sitio de documentación estrena diseño.

### Cómo actualizar desde la 0.9.1

Instala la 0.9.2 (`npm i -D @mimi-ng/cli@0.9.2`, o con tu gestor) y ejecuta `ng g mimi` con tus componentes (por ejemplo, `ng g mimi select dropdown-menu context-menu`); con `--dry-run` ves antes lo que haría. Si no modificaste nada, se actualizan solos y la CLI lo dice («select actualizado de 0.9.1 a 0.9.2»). Cambian `utils/sheet.ts` y `menu/menu.ts`: si modificaste alguno, `ng g mimi` no cambia nada y muestra el aviso de siempre, con sus tres salidas (`--overwrite`, adaptar a mano o `--partial`; ver «Cómo actualizar desde la 0.9.0», en la 0.9.1).

### Componentes

- **Select, Dropdown Menu y Context Menu en el teléfono:** la hoja inferior ocupa todo el ancho, pegada abajo, con el margen de la zona segura (`env(safe-area-inset-bottom)`). Los ítems de los menús se ven como las opciones de Select: 44 px, `text-sm`, texto a la izquierda y la marca de las casillas y los radios a la derecha; si ningún ítem lleva ícono, no queda la columna vacía. En Select, solo la lista se desplaza (el título y la búsqueda quedan arriba) y una sombra suave abajo avisa de que hay más opciones. Es un cambio de aspecto, no de API. En Select, `panelClass` gana a las clases nuevas de la hoja.
- **Dropdown Menu: `align="end"` escrito como atributo** ya no alinea a la derecha el texto del menú (el navegador lo convertía en `text-align`). `align` sigue siendo la misma entrada, con los mismos valores.
- **Archivos que cambian:** `utils/sheet.ts` (constantes nuevas, marcadas `@internal`), `menu/menu.ts` (atributos `data-slot` nuevos en el ícono y la marca), `select/select.ts`, `dropdown-menu/dropdown-menu.ts` y `context-menu/context-menu.ts`.

### Documentación

El sitio, con el diseño nuevo; sin efecto en lo que copia la CLI:

- **Cabecera nueva:** Docs, Componentes y Blocks; buscador con Ctrl K; idioma (English, pronto); menú «Tema» con el tamaño de los componentes (sm, md, lg). El sitio abre en oscuro y en `sm`.
- **Todas las páginas con la plantilla nueva** (componentes, Blocks y guías): menú lateral por grupos, índice «En esta página», «Copiar como Markdown» (un resumen), anterior y siguiente, y el código de los ejemplos plegado.
- **Controles en «Uso»:** variante, tono, tamaño («Auto» hereda el del contenedor), desactivado y los demás interruptores de cada componente, con la demo y el código en vivo.
- **Blocks con nombre en español** (login-01, «Inicio de sesión»…), que también encuentra el buscador.
- **En el teléfono**, un desplegable con filtro encima del título para saltar a otra página de la sección.

## 0.9.1 (08/12/2026): campos con más contraste

La primera 0.9.x, sin rupturas (spec 12): ningún nombre público cambia. Con el tema por defecto y con `MIMI_THEME_NEUTRAL`, solo cambia de aspecto el borde de los campos (abajo).

### Cómo actualizar desde la 0.9.0

Instala la 0.9.1 (`npm i -D @mimi-ng/cli@0.9.1`, o con tu gestor) y ejecuta `ng g mimi` con tus componentes (por ejemplo, `ng g mimi input select`); con `--dry-run` delante ves lo que haría sin cambiar nada. Lo que pase con el tema depende de si modificaste tu `theme-base.css`:

- **No lo modificaste:** se actualiza solo, entero (el borde nuevo y las tres variables nuevas de abajo), junto con los componentes y las utilidades; la CLI lo dice («theme actualizado de 0.9.0 a 0.9.1»). No hay nada que hacer a mano.
- **Lo modificaste:** `ng g mimi` **no cambia nada** (ni el tema ni los componentes) y explica por qué: «el tema se quedaría en la 0.9.0 (lo modificaste), pero input pasaría a la 0.9.1». Elige una de las salidas que propone:
  - **Para tener el tema nuevo:** el mismo comando con `--overwrite` (`ng g mimi input select --overwrite`). Reemplaza tu `theme-base.css` por el de la 0.9.1 y guarda el tuyo en `.mimi/base/theme/theme-base.css.modificado`; vuelve a aplicar tus cambios comparando los dos archivos. `--overwrite` reemplaza también los componentes de ese comando que hayas modificado (cada uno deja su `.modificado`). Después, el comando sin `--overwrite` responde «Nada que hacer».
  - **Para quedarte con tu tema:** el mismo comando con `--partial`. Actualiza los componentes y deja tu tema en la 0.9.0, con un aviso; el proyecto compila y los campos se ven como antes (los componentes traen un valor por defecto para las variables nuevas), con el borde viejo. Si quieres el borde nuevo, cambia a mano las dos líneas de `--mimi-input` de tu tema por los valores de abajo: `oklch(0.65 0.014 292)` en `:root` y `oklch(1 0.007 292 / 35%)` en `.dark`.
- **Si usas el preset `MIMI_THEME_NEUTRAL`:** su borde nuevo viene en `theme/neutral.ts`, que se actualiza junto con el tema, en los mismos dos casos. Con `--partial`, si quieres el borde nuevo, pon `input: 'oklch(0.65 0 0)'` en `colors` y `input: 'oklch(1 0 0 / 35%)'` en `darkColors` de tu preset.

**Para volver al borde de antes**, con cualquiera de los caminos: define `--mimi-input` en tu `styles.css` con los valores viejos, `oklch(0.88 0.014 292)` en `:root` y `oklch(1 0.007 292 / 15%)` en `.dark` (con `MIMI_THEME_NEUTRAL`, en `colors.input` y `darkColors.input` de tu preset, abajo).

### Tema

- **Cambio visual: el borde de los campos se ve mejor** (WCAG 1.4.11, contraste de 3:1 para los componentes de la interfaz). `--mimi-input` pasa de `oklch(0.88 0.014 292)` a `oklch(0.65 0.014 292)` en claro (1,38:1 → 3,10:1 frente al fondo) y de blanco al 15 % a blanco al 35 % en oscuro (1,57:1 → 3,22:1). Lo heredan el borde de Input, Textarea, Select y los demás campos, las casillas sin marcar de Checkbox y los bordes de File Upload, Input OTP y Pagination; el hover (`--mimi-input-hover`) sube con él y se sigue distinguiendo del reposo. No es una ruptura de API: ningún nombre cambia. **Para actualizar:** `ng g mimi` trae el `theme-base.css` nuevo si no lo modificaste (si lo modificaste, ver «Cómo actualizar desde la 0.9.0», arriba). Si prefieres el borde de antes, define `--mimi-input` en tu `styles.css` con los valores viejos. **El preset `MIMI_THEME_NEUTRAL` también cambia**, con sus grises puros: `oklch(0.88 0 0)` → `oklch(0.65 0 0)` en claro (1,44:1 → 3,23:1) y blanco al 15 % → al 35 % en oscuro (3,14:1 frente al fondo); para el de antes, pon esos valores viejos en `colors.input` y `darkColors.input` de tu preset.

- **Grosores y sombra de los campos por variables.** Tres variables nuevas en `theme-base.css` cambian todo el aspecto desde un archivo de tema: `--mimi-border-width` (1px, el grosor de todos los bordes; los de 2 px usan el doble), `--mimi-focus-ring-width` (3px, el anillo de foco y de clic; los contornos de foco, un píxel menos) y `--mimi-shadow-field` (sin sombra por defecto; la llevan Input, Textarea, Input OTP, las cajas de Number Input, Password, Combobox, Tags Input e Input Mask y los disparadores de Select, Date Picker, Date Range y Color Picker). Ningún componente ni Block fija ya un grosor de borde, una sombra o un anillo sin pasar por una variable `--mimi-*`. `--mimi-input-border-width`, `--mimi-button-border-width` y `--mimi-card-border-width` heredan de `--mimi-border-width`; `--mimi-input-focus-ring-width` y `--mimi-button-focus-ring-width`, de `--mimi-focus-ring-width`. Las sombras que estaban fijas tienen ahora su variable por componente, con el mismo valor por defecto (`--mimi-slider-thumb-hover-shadow`, `--mimi-stepper-current-shadow`, `--mimi-toolbar-active-shadow`…; la lista, en la página de cada componente, «Variables CSS»). **Para actualizar:** nada; si quieres usarlas, defínelas en tu `styles.css` (ver la guía Personalización). Para quitar la sombra de los campos escribe `0 0 transparent`, no `none`.

### Componentes

- **Comentarios sin referencias internas.** Los archivos que copia la CLI ya no citan rutas de este repositorio (`docs/design/…`, `docs/plan/…`) ni números de tarea internos; la explicación útil se queda. El comportamiento no cambia. Si no modificaste un componente, recibes el archivo nuevo al actualizar con `ng g mimi`; si lo modificaste, sigue como está (la diferencia es solo de comentarios y de las clases de grosor de arriba).

### CLI

- **README al día:** quita el anuncio de `mimi update` (no está planeado) y describe lo que existe para actualizar: `ng g mimi` con la actualización de todo o nada (`--overwrite`, `--partial`, `--dry-run`). El sitio (inicio, Introducción e Instalación) dice lo mismo.

### Documentación

Arreglos del sitio, sin efecto en lo que copia la CLI:

- **Tablas del sitio:** su región solo es una parada de tabulación cuando desborda de lado (antes, también vacía, sin nada que desplazar).
- **Botones «Copiar código»:** cada uno se describe con el encabezado de su sección, así que el lector de pantalla ya no oye una lista de botones iguales.
- **Tamaños en `rem`:** el título de cada página, los encabezados de tabla y el código crecen con el tamaño de letra del navegador.
- **Menú lateral:** los títulos de los grupos dejan de ser encabezados (el primer encabezado de cada página es su título).
- **Vista previa de los Blocks:** su hoja de estilos lleva la versión en la dirección, así que después de una versión nueva el navegador no usa la vieja de la caché.

## 0.9.0 (02/12/2026): la API que queda fija, CI, accesibilidad y actualización transaccional

**La última versión con rupturas libres.** Esta versión fija la API de la 1.0 (`docs/spec/api-1.0.md`): nombres coherentes, prefijos `Mimi`/`mimi`, variables CSS con el nombre completo del componente, y la CLI que no deja tu proyecto a medias al actualizar. Desde la 0.9.1, una ruptura solo si un problema de accesibilidad bloqueante lo exige; desde la 1.0.0, lo que se quite se marcará obsoleto y vivirá al menos una versión menor (spec 12). Llegan también la CI (build, pruebas y Playwright en Chromium, Firefox, WebKit y dos teléfonos emulados, con axe), y las guías Personalización, Iconos, Accesibilidad (declaración parcial), Compatibilidad y Migrar desde PrimeNG / NG-ZORRO.

**Para actualizar:** ejecuta `ng g mimi` con tus componentes. Si modificaste alguno, lee «CLI» (la actualización ya no aplica nada si quedaría a medias) y sigue el «Cómo actualizar» de cada ruptura de abajo; el compilador marca casi todas, y la CLI avisa de los nombres que no dan error (variables CSS y `(datePick)`).

### Rupturas (qué cambia en algo que ya tenías y qué hacer)

- **`aria-required` ya no va en los disparadores que son un `<button>`** (Date Picker, Date Range, `mimi-color-input` y File Upload, y Form Field con un control de esos): ARIA no lo permite en `role="button"` (lo encontró axe). En su lugar, «obligatorio» va en el `aria-describedby` del botón. Lo que rompe: una prueba tuya que buscara `aria-required="true"` en esos botones. **Cómo actualizar:** comprueba el `aria-describedby` (el texto «required» u «obligatorio»), o el `required` de tu formulario.
- **Texto nuevo `working` en `MimiConfirmText`** («Working…» / «Procesando…», se anuncia mientras corre `onConfirm`). Lo que rompe: un objeto tuyo con el tipo completo. **Cómo actualizar:** agrega `working`, o usa `provideMimiConfirmText({ … })`, que acepta una parte.
- **Textos nuevos `required`** en `MimiCalendarText` (antes `MimiDatePickerText`, ver abajo), `MimiColorPickerText` y `MimiFileUploadText` («required» / «obligatorio» en `_ES`). Lo que rompe: un objeto tuyo con el tipo completo (`const t: MimiCalendarText = { … }`) deja de compilar. **Cómo actualizar:** agrega `required` a ese objeto; con `provideMimi…Text({ … })` (que acepta una parte) no hace falta nada.
- **El nombre accesible de Date Picker, Date Range y `mimi-color-input` lleva el valor visible, y el de File Upload, la pista** (WCAG 2.5.3, «Etiqueta en el nombre»: quien usa el control por voz dice lo que ve). Con `aria-label` o `aria-labelledby`, el botón ya no lleva `aria-label`: lleva `aria-labelledby` con tu etiqueta (en un texto oculto, si diste `aria-label`) y el valor («Entrega 30 sept 2026»); el valor ya no se repite en `aria-describedby`. En File Upload, la pista pasa de `aria-describedby` al nombre. Con `<mimi-form-field label>`, nada cambia. Lo que rompe: una prueba tuya que buscara `aria-label` en el botón, o el nombre exacto («Entrega»). **Cómo actualizar:** busca por el nombre accesible y con el valor (`getByRole('button', { name: /Entrega/ })`, en Playwright o Testing Library).
- **Color Picker: el área son dos sliders, saturación y brillo** (M.14; antes, un solo slider que daba el brillo solo en su texto). El área pasa a `role="group"`; cada eje tiene su valor y sus flechas. En los textos, `areaValue` desaparece y llegan `saturation` y `brightness`. Lo que rompe: un objeto propio con el tipo `MimiColorPickerText` completo, y las pruebas que buscaban el área como `role="slider"`. **Cómo actualizar:** cambia `areaValue` por `saturation` y `brightness` en tus textos (o usa `provideMimiColorPickerText({ … })`, que acepta una parte); en tus pruebas, busca los sliders por su nombre («Saturación», «Brillo»).
- **Textos nuevos en `MimiDataTableText`** (`refine`, `sortBy`, `showResults`, `ascending`, `descending`, `active` y `results`, los de la hoja del teléfono). Lo que rompe: un objeto tuyo con el tipo completo deja de compilar. **Cómo actualizar:** agrégalos, o usa `provideMimiDataTableText({ … })`, que acepta una parte.
- **Data Table en el teléfono** (por debajo de 640 px) se ve distinta por defecto: cada fila es una tarjeta (`mobile="stack"`), y la búsqueda, los filtros y el orden van en una hoja. Lo que rompe: tus pruebas de Playwright o Cypress con una ventana angosta (no ven el campo de búsqueda ni los botones del encabezado). **Cómo actualizar:** `mobile="scroll"` en la tabla, o `provideMimiTable({ dataTable: 'scroll' })` para toda la app (la búsqueda sigue en la hoja en el teléfono). `ng g mimi data-table` agrega ahora `sheet`.
- **Data Table: `size` y `density` ya no se pisan** (P1 de `docs/spec/api-1.0.md`). `size` fija la base (texto 12 / 13 / 14 px, controles y alto de fila 34 / 42 / 50 px) y `density` solo suma o resta relleno vertical sobre ella: `compact` (por defecto) resta 4 px a la fila y 2 a la cabecera, y `comfortable` suma 8 y 4. Antes, `comfortable` fijaba 60 / 44 px y 14 px con cualquier `size`, y `compact` era la base tal cual. Se quitan `--mimi-table-row-height-comfortable`, `--mimi-table-head-height-comfortable` y `--mimi-table-font-size-comfortable` (y en el preset, `components.dataTable.rowHeightComfortable`, `headHeightComfortable` y `fontSizeComfortable`); llegan `--mimi-table-density-compact` y `--mimi-table-density-comfortable` (`densityCompact` y `densityComfortable`). Lo que rompe: un preset con las claves viejas deja de compilar, las variables viejas en tu CSS ya no hacen nada, y las filas por defecto miden 38 px (antes 42) y las cómodas 50 (antes 60). **Cómo actualizar:** quita las tres claves `*Comfortable` de tu preset; si quieres los altos de antes, `densityCompact: '0px'` y `densityComfortable: '18px'` (con `md`).
- **Las variables CSS abreviadas pasan al nombre completo del componente** (P5 de `docs/spec/api-1.0.md`): `--mimi-btn-*` → `--mimi-button-*`; `--mimi-cal-*` → `--mimi-calendar-*`; de `--mimi-date-*`, las del día y la banda → `--mimi-calendar-*` (`--mimi-date-cell-size` → `--mimi-calendar-cell-size`, `--mimi-date-range` → `--mimi-calendar-range`…), las del panel → `--mimi-date-picker-*` (`--mimi-date-padding`, `-menu-bg`, `-menu-shadow`) y `--mimi-date-presets-width` → `--mimi-date-range-presets-width`; `--mimi-upload-*` → `--mimi-file-upload-*` y `--mimi-dropzone*` → `--mimi-file-upload-dropzone*` (y sus clases de Tailwind, `bg-dropzone*` → `bg-file-upload-dropzone*`); `--mimi-number-*` → `--mimi-number-input-*`; `--mimi-tags-*` → `--mimi-tags-input-*` (`--mimi-tags-input-min-width` → `--mimi-tags-input-input-min-width`); `--mimi-toggle-h` y `--mimi-toggle-px` → `--mimi-toggle-group-h` y `-px`. El preset no cambia (`components.button.height` da ahora `--mimi-button-height`). Lo que rompe: **una variable vieja en tu CSS no da error, pero deja de aplicarse.** **Cómo actualizar:** `ng g mimi` te avisa al actualizar de cada nombre viejo en tu CSS y tus plantillas (archivo, línea y nombre nuevo; no cambia tus archivos); cámbialos por el nuevo. Si usabas el preset, nada.
- **Pagination y Progress heredan el tamaño como el resto** (P4 de `docs/spec/api-1.0.md`): `size` es el de `MimiSized`, así que sin `size` propio toman el de un `[mimiSize]` de arriba. **Pagination pasa de `sm` a `md` por defecto** (botones de 40 px en vez de 32); el pie de Data Table le sigue pasando `size="sm"`. Se quitan los tipos `MimiPaginationSize` y `MimiProgressSize` (los dos eran `'sm' | 'md' | 'lg'`), y Pagination y Progress ya no escriben `data-size` si no les das un `size`. Lo que rompe: un import de esos tipos deja de compilar; tus paginaciones sin `size` se ven más grandes; un CSS o una prueba sobre `mimi-pagination[data-size="sm"]` sin `size`. **Cómo actualizar:** `MimiPaginationSize` y `MimiProgressSize` → `MimiSize` (de `@/components/ui/utils/size`); `size="sm"` en las paginaciones que quieras pequeñas (por ejemplo, en el pie de una tabla).
- **Calendar: la salida `(datePick)` pasa a `(selected)`** (P3 de `docs/spec/api-1.0.md`: la regla del participio, como `selected` de Menu Item, sin excepciones). Emite lo mismo (la `MimiDate` elegida). Lo que rompe: `(datePick)` en tu plantilla **no da error** (Angular lo toma por un evento del DOM), pero deja de llamarse. **Cómo actualizar:** busca `(datePick)` en tus plantillas y cámbialo por `(selected)` (`ng g mimi` te avisa al actualizar si lo encuentra).
- **La API que queda fija en la 1.0** (revisión de la API, `docs/spec/api-1.0.md`): siete cambios de nombre. Ninguno cambia el comportamiento; el compilador marca cada uso viejo (salvo el selector, que marca Angular como elemento desconocido).
  - **Date Range: el selector `mimi-date-range` pasa a `mimi-date-range-picker`** (la clase sigue siendo `MimiDateRangePicker`, y el ítem de la CLI, `date-range`). **Cómo actualizar:** busca `<mimi-date-range` y `</mimi-date-range>` en tus plantillas y cámbialos por `mimi-date-range-picker`; también los selectores CSS o de pruebas (`mimi-date-range button`).
  - **Calendar y Date Picker: `min` y `max` pasan a `minDate` y `maxDate`**, como en Date Range. Ahora se pueden enlazar también junto a `[formField]` (con `[min]`, Signal Forms daba NG8022). **Cómo actualizar:** `[min]` → `[minDate]` y `[max]` → `[maxDate]` en `mimi-date-picker` y `mimi-calendar` (Number Input y Slider siguen con `min`/`max`).
  - **Los textos de la familia de fechas se llaman como su carpeta, `calendar`:** `MimiDatePickerText` → `MimiCalendarText`, `MIMI_DATE_PICKER_TEXT` (`_EN`, `_ES`) → `MIMI_CALENDAR_TEXT` (`_EN`, `_ES`) y `provideMimiDatePickerText` → `provideMimiCalendarText`. Las claves no cambian. **Cómo actualizar:** cambia los cuatro nombres en tus imports y providers (siguen viniendo de `@/components/ui/calendar`).
  - **Tipos con el prefijo `Mimi`:** `AvatarSize`, `AvatarStatus`, `BadgeVariant`, `BadgeTone`, `ButtonVariant`, `ButtonTone`, `ButtonSize`, `InputSize` y `SeparatorOrientation` pasan a `MimiAvatarSize`, `MimiAvatarStatus`, `MimiBadgeVariant`, `MimiBadgeTone`, `MimiButtonVariant`, `MimiButtonTone`, `MimiButtonSize`, `MimiInputSize` y `MimiSeparatorOrientation`. **Cómo actualizar:** agrega `Mimi` delante en tus imports de tipos.
  - **Funciones y constantes con el prefijo `mimi`:** `avatarVariants`, `badgeVariants`, `buttonVariants`, `inputVariants`, `textareaVariants` y `separatorVariants` pasan a `mimiAvatarVariants`, `mimiBadgeVariants`, `mimiButtonVariants`, `mimiInputVariants`, `mimiTextareaVariants` y `mimiSeparatorVariants`; `resolveButtonTone` y `resolveBadgeTone`, a `mimiResolveButtonTone` y `mimiResolveBadgeTone`. **Cómo actualizar:** cambia los nombres en tus imports y usos (por ejemplo, `[class]="mimiButtonVariants({ variant: 'ghost' })"` en un enlace).
  - **`MIMI_TOAST_DEFAULTS` pasa a `MIMI_TOAST_CONFIG_DEFAULT`**, como `MIMI_OVERLAY_CONFIG_DEFAULT` y `MIMI_TABLE_CONFIG_DEFAULT`. **Cómo actualizar:** cambia el nombre si lo importabas. Loading suma `MimiLoadingConfig` y `MIMI_LOADING_CONFIG_DEFAULT`, y `provideMimiLoading` acepta una parte (`Partial<MimiLoadingConfig>`), sin cambios para quien ya lo usaba.
  - **Piezas internas fuera de los índices:** `MIMI_CHECKBOX_BOX_STYLES` (`checkbox`), `injectMimiChipAnnouncer` (`chip`), `MIMI_FORM_FIELD_CONTEXT` y `MimiFormFieldContext` (`form-field`), y de `table`: `MIMI_TABLE_CELL`, `MIMI_TABLE_CELL_BG`, `MIMI_TABLE_HEAD`, `MIMI_TABLE_SCROLL_CELL`, `MIMI_TABLE_SORT_BUTTON`, `MIMI_TABLE_SORT_ICON`, `MIMI_TABLE_STACK`, `MimiThOutlet`, `mimiLabelCells`, `mimiClearStackRoles` y `MIMI_DEFAULT_ROW_ID`. Las usaban otros componentes de Mimi; siguen en su archivo. **Cómo actualizar:** si importabas alguna, impórtala del archivo (`@/components/ui/table/table`, `@/components/ui/checkbox/checkbox`…), sabiendo que no es API estable.

### CLI

- **RUPTURA de comportamiento: la actualización es transaccional** (decidido por el usuario el 02/12/2026). Hasta la 0.8.0, si modificaste un componente, ese y los que dependen de él se quedaban en su versión, pero lo compartido (el tema, las utilidades, otros componentes) se actualizaba igual, y el proyecto podía no compilar (por ejemplo: tu Button modificado deja Data Table en la 0.8.0 junto a la tabla de la 0.9.0, y `ng build` falla). Ahora, si eso pasaría, **`ng g mimi` no cambia nada** y muestra el plan: qué se quedaría viejo junto a qué, qué se actualizaría y tres salidas. También se detiene si el tema cambiaría con un componente tuyo modificado que no pediste en ese comando, o si tu tema modificado se quedaría viejo junto a un componente que se agrega. Un Block modificado no detiene nada (es tu pantalla). **Cómo actualizar:** si ves «No se cambió nada…», elige una salida: `ng g mimi <lo que modificaste> --overwrite` (tu versión queda en `.mimi/base/<archivo>.modificado` para comparar) y repite; o adapta tu copia a mano y repite; o añade `--partial` para el comportamiento de antes, con un aviso. En un script o en la CI que contaba con que siempre escribiera algo, añade `--partial`. Para ver los cambios sin escribir, `--dry-run` (con `--partial`, lo que haría el modo parcial).
- **`--overwrite` guarda tu versión:** cada archivo tuyo que reemplaza queda en `.mimi/base/<archivo>.modificado` (sin extensión de código: ni TypeScript ni Tailwind lo leen), y el resumen lo lista.
- **Aviso de nombres viejos al actualizar (P5):** cuando `ng g mimi` actualiza algo, busca en tu CSS y tus plantillas (también en tus copias de componentes que no se pudieron actualizar) las variables CSS que cambiaron de nombre, las clases `*-dropzone*` y `(datePick)`, que no dan error, y avisa con el archivo, la línea y el nombre nuevo. No cambia tus archivos.
- **Todo o nada también al agregar (M.8):** si un componente o un Block que pides no se puede escribir (por ejemplo, `ng g mimi dashboard-01` con tu Button de una versión anterior modificado), la CLI ya no copia a medias lo que solo él necesitaba (Avatar, Badge, Card, Sheet, Table…), ni sus paquetes de npm ni sus `@import`; avisa de cada uno. Lo que ya tenías se sigue actualizando, y lo que pides aparte se agrega. **Cómo actualizar:** nada; si contabas con que se copiaran, pídelos por su nombre (`ng g mimi dashboard-01 avatar`).

### Nuevo

- **Confirm con una acción asíncrona** (M.1): `onConfirm` en las opciones. Confirmar muestra «cargando», Cancelar se deshabilita, ni Escape ni `closeAll()` cierran y dos clics no la llaman dos veces; si termina bien, `confirm()` responde `true`; si falla, el error va al `ErrorHandler`, el diálogo sigue abierto y el foco vuelve a Confirmar. Para eso, **`MimiDialogRef.disableClose`**, una señal que bloquea Escape, el fondo y `closeAll()` mientras vale `true` (una navegación sigue cerrando).
- **Select: una letra con el panel cerrado elige la opción que empieza así**, sin abrir, como el `<select>` nativo (varias letras seguidas buscan ese comienzo; la misma letra repetida pasa a la siguiente).
- **`aria-describedby` en todos los controles de formulario** (M.16 y M.21): Checkbox, Switch, Select, Combobox, Date Picker, Date Range, `mimi-color-input`, File Upload, Number Input, Slider, Tags Input, Toggle Group y Tree (Input Mask e Input OTP ya lo tenían). Va en el elemento que se enfoca, sumado a la descripción propia y a la de `mimi-form-field`. `settings-01` lo usa en sus interruptores (antes, un rodeo que lo ponía a mano).
- **`sheetTitle` en Date Picker, Date Range y `mimi-color-input`:** el título de la hoja en el teléfono. Por defecto, el `aria-label` o, si no lo hay, el texto del `<label for>` (con `<mimi-form-field label>`, la hoja salía sin título).
- **Table y Data Table en el teléfono:** `mobile` (`'stack' | 'scroll'`) en `<table mimiTable>` (por defecto `scroll`: scroll lateral con la primera columna fija) y en `mimi-data-table` (por defecto `stack`: cada fila, una tarjeta con «etiqueta: valor», que sigue siendo una tabla para el lector); `provideMimiTable({ table, dataTable })` para toda la app; `label` en `mimiTd`. En Data Table, en el teléfono, «Buscar y filtrar» abre una hoja con la búsqueda, el orden y los filtros, y la paginación se compacta.

### Cambios visibles (sin cambio de API)

- **Con el dedo (teléfonos y tabletas, `pointer: coarse`), los controles `md` miden 44 px** en vez de 40 (`--mimi-control-height`), y los pequeños (Checkbox, Switch, Slider, Pagination, Tabs, Toolbar, Toggle Group, las X y los botones de los campos…) tienen un área táctil de 44 × 44 sin cambiar su aspecto (la utilidad nueva `mimi-touch` del tema). Con ratón, nada cambia. **Si no lo quieres:** define `--mimi-control-height: 2.5rem` dentro de `@media (pointer: coarse) { :root { … } }` en tu CSS. El tema copiado (`theme-base.css`) lo trae al actualizar con `ng g mimi`.
- **Table en el teléfono** (por debajo de 640 px), con `mobile="scroll"`, el de siempre: las celdas ya no cortan líneas y la primera columna queda fija. Una tabla que no esté dentro de un contenedor con `overflow-x-auto` puede ensanchar la página. **Cómo actualizar:** envuélvela en `<div class="overflow-x-auto" tabindex="0" role="region" aria-label="…">`, o usa `mobile="stack"`.
- **Date Range:** la ayuda dice «Elige un día para empezar un periodo nuevo.» («Choose a day…» en inglés) en vez de «Haz clic en un día…», que no valía con el dedo (`MIMI_DATE_PICKER_TEXT.pickStart`).
- **Date Range en el teléfono:** se abre en la hoja inferior, como Date Picker (antes, a pantalla completa), con los atajos en una fila que se desliza de lado y la ayuda encima del calendario. **Si prefieres lo de antes:** `presentation="fullscreen"`.
- **Calendar en modo rango** (el de Date Range): lleva el mismo pie que en una fecha («Hoy» e «Ir a hoy»).
- **Calendar:** los días de otro mes ya no llevan opacidad encima de `text-muted-foreground` (se pueden elegir, así que su texto cumple 4,5:1; en oscuro daban 3,2:1). Se ven un poco más marcados.

## 0.8.0 (23/11/2026): Sheet, Accordion, Stepper, `dashboard-01` y paneles en el teléfono

Lo que quedaba de la 0.1.x se quita en esta versión, sin obsoletos (política del 16/11/2026, [`docs/spec.md`](docs/spec.md), sección 12). La 0.9.0 será la última con rupturas libres (la revisión de la API antes de la 1.0.0); desde la 1.0.0, lo que se quite se marcará obsoleto y vivirá al menos una versión menor.

### Rupturas (qué cambia en algo que ya tenías y qué hacer)

- **Se quitan los atajos de `variant` de Button y Badge** (M.28): `variant="default"`, `"secondary"` y `"destructive"` dejan de compilar (y, en código sin tipos, ya no dan color). También se quitan los tipos `ButtonVariantShortcut`, `BadgeVariantShortcut`, `ButtonStyleVariant` y `BadgeStyleVariant` (`ButtonVariant` y `BadgeVariant` son ahora solo las variantes), las funciones `resolveButtonStyle` y `resolveBadgeStyle` (en su lugar, `resolveButtonTone` y `resolveBadgeTone`, que dan el tono) y el aviso «atajo con `tone`». **Cómo actualizar:** `variant="destructive"` → `tone="danger"`; `variant="secondary"` → `tone="secondary"`; `variant="default"` → bórralo; `ButtonStyleVariant` → `ButtonVariant` (igual en Badge); `resolveButtonStyle(variant, tone).tone` → `resolveButtonTone(variant, tone)` (devuelve solo el tono; la variante es la que pasaste; igual en Badge). Tu CSS sobre `[data-variant="destructive"]` → `[data-tone="danger"]`. Ahora `data-variant` es siempre la variante que pasaste.
- **`destructive-soft` es el fondo suave de destructive**, como `success-soft`, `info-soft` y `warning-soft`; **`destructive-soft-bg` se quita** (la variable `--mimi-destructive-soft-bg` y las clases `bg-destructive-soft-bg`…). Hasta la 0.7.0, `destructive-soft` era un alias del **anillo** (`destructive-ring`). **Ojo: `ring-destructive-soft` sigue compilando, pero ahora pinta el fondo suave**, sin error. **Cómo actualizar:** busca `destructive-soft` en tu proyecto; primero `destructive-soft` sin `-bg` ni `-foreground` ni `-hover` (por ejemplo, `ring-destructive-soft`) → `destructive-ring`; después `destructive-soft-bg` → `destructive-soft`. `destructive-soft-foreground` y `destructive-soft-hover` no cambian. Si modificaste un componente o un Block que use `bg-destructive-soft-bg` (Chip, Command, Confirm, File Upload, Menú, Toast, Button, Badge, `login-01`, `login-02`, `signup-01`, `settings-01`), la CLI no lo actualiza y ese fondo desaparece: cámbialo a mano o usa `--overwrite`.
- **Se quitan los nombres de tokens de la 0.1.0** en el tema y sus avisos de `provideMimiTheme`: `components.button.paddingX` y `components.input.paddingX` (y las variables `--mimi-btn-padding-x` e `--mimi-input-padding-x`), `components.input.placeholderColor` (y `--mimi-input-placeholder-color`) y `radii.badge`. Un preset que los use deja de compilar, y las variables viejas en tu CSS ya no hacen nada. **Cómo actualizar:** `paddingX` → `px` (`--mimi-btn-px`, `--mimi-input-px`); `placeholderColor` → `--mimi-input-placeholder` en tu CSS (es un color, va en claro y en oscuro); `radii.badge` → `components.badge.radius`.
- **`"style": "vivid"` en `mimi.json`** (lo que escribía la 0.1.0) deja de ser un sinónimo: `ng g mimi` lo cambia por `"mimi"` la próxima vez que reescribe `mimi.json`. **Cómo actualizar:** nada (o cámbialo tú).
- **Los tamaños de texto pasan de px a rem** en los componentes, los Blocks y el tema (13 px → `0.8125rem`, 12,5 px → `0.78125rem`…), para que crezcan con el tamaño de letra del navegador. Con la letra normal se ven igual. Lo que rompe: una prueba o un CSS tuyo que buscara una clase como `text-[13px]` o un valor en px de un token de texto (`--mimi-size-text: 13px`). **Cómo actualizar:** busca `text-[` y los tokens `--mimi-*-text` en tus pruebas y tu CSS y usa el valor en rem (px / 16); los valores de tu preset (`fontSize: '14px'`) siguen valiendo tal cual.
- **La opción activa con el teclado lleva un anillo** (Select, Combobox, Command, Dropdown Menu, Context Menu y sus submenús): además del fondo suave, una sombra interior de 2 px del color del foco (`--mimi-ring`, al menos 3:1 frente al panel), solo cuando se recorre con el teclado (la lista o el menú llevan `data-nav="keyboard" | "pointer"`). Lo que rompe: el aspecto de la opción activa con el teclado (una captura de pantalla de tus pruebas cambia) y, si habías puesto una sombra propia en las opciones en tu copia de un componente, el anillo la reemplaza mientras se usa el teclado. **Cómo actualizar:** si no lo quieres, el código es tuyo: deja vacía `MIMI_ACTIVE_RING_CLASSES` en `components/ui/option-list/option-list.ts` y quita la línea `in-data-[nav=keyboard]:focus-visible:shadow-[…]` de `MENU_ITEM_BASE` en `components/ui/menu/menu.ts` (`ng g mimi` ya no los actualizará: avisa de que los modificaste).

### Cambios visibles (sin cambio de API)

- **En el teléfono (menos de 640 px de ancho), los paneles ya no son popovers** (R.34): Select, Date Picker, Color Picker (`mimi-color-input`), Dropdown Menu y Context Menu se abren en una **hoja inferior**, y Combobox, Date Range y la paleta de Command (`mimi-command-dialog`) a **pantalla completa** (Select con su lista, y con buscador, el buscador arriba; Combobox con su propio campo de búsqueda arriba y los chips del múltiple debajo), con título, X, Escape, toque en el fondo y arrastre para cerrar, el foco dentro y el alto que sigue al teclado. Popover y Tooltip no cambian. **Si no lo quieres:** `presentation="popover"` en el componente, o `provideMimiOverlay({ mobileBreakpoint: 0 })` en `app.config.ts` para toda la app. Tus pruebas de Playwright o Cypress que abran estos paneles con una ventana de menos de 640 px verán la hoja (con `role="dialog"`), no el popover; las de jsdom no cambian.

### Nuevo

- **Block `dashboard-01`** (B.8, página): la pantalla de inicio de una aplicación, con menú lateral (en el teléfono, un Sheet desde la izquierda), saludo y «New customer», cuatro métricas en Card, los ingresos por mes, la actividad reciente y los clientes recientes en una Table. Tus datos por entradas (`stats`, `customers`, `activity`…) y el menú con `[(active)]`. `ng g mimi dashboard-01` (se genera en `src/app/pages/dashboard/`).
- **Stepper** (G4.3): un proceso en pasos (`<mimi-stepper [(value)]>` con `<mimi-step title="…">`), horizontal (vertical en el teléfono) o vertical, con los estados completado, actual, pendiente y error, y pasos opcionales. Con `linear`, no se avanza desde un paso con su formulario inválido (`[form]`: un `FormGroup` de Reactive Forms o un campo de Signal Forms): se marca y se ven sus errores. `[mimiStepperNext]` y `[mimiStepperPrev]` en tus botones, `(finish)`, `size`. Lista ordenada con `aria-current="step"` y anuncio del cambio de paso. Textos `provideMimiStepperText` (`MIMI_STEPPER_TEXT_ES`). Tokens `--mimi-stepper-*`. `ng g mimi stepper`.
- **Accordion** (G4.1): secciones que se abren y se cierran, una (por defecto) o varias a la vez (`multiple`), con `[(value)]`. Atajo `<mimi-accordion-item title="…">` y, para una cabecera propia, `mimiAccordionTitle`, `mimiAccordionStart` y `mimiAccordionEnd`. `size` (`sm`, `md`, `lg`), `indicator` (`chevron` o `plus`), `level`, `region` (`auto`: cada panel es una región solo con hasta 6 ítems; `true` o `false` lo fuerzan), `disabled` (en el acordeón o por ítem). Patrón de la WAI-ARIA (botón con `aria-expanded` y `aria-controls`, región con `aria-labelledby`, ↑/↓/Inicio/Fin) y animación sin movimiento con «reducir movimiento». Tokens `--mimi-accordion-*`. `ng g mimi accordion`.
- **`presentation`** (`'auto' | 'popover' | 'sheet' | 'fullscreen'`) en Popover, Select, Combobox, Date Picker, Date Range, Color Picker (`mimi-color-input`), Dropdown Menu, Context Menu y `mimi-command-dialog`, y `sheetTitle` para el título de la hoja. En la hoja, los submenús son un nivel aparte con «Atrás», el calendario ocupa el ancho y los atajos de Date Range van en una fila. Cada página tiene su ejemplo «En el teléfono».
- **Calendar: `fill`**, para que ocupe todo el ancho que tenga (las columnas de los días se reparten el espacio). **Popover: `presentationMode`** (solo lectura), cómo se abrió, y **`mobilePresentation`** (`'popover' | 'sheet' | 'fullscreen'`, por defecto `popover`), qué hace `presentation="auto"` en el teléfono.
- **Sheet** (G4.2): un panel modal pegado a un lado de la pantalla (`side="left" | "right" | "bottom"`), flotante, con el radio de las tarjetas y, abajo, una barra de agarre; `size` (`sm`, `md`, `lg`), `[(open)]`, `disableClose`, y las piezas `mimiSheetTrigger`, `mimiSheetContent`, `mimiSheetHeader`, `mimiSheetTitle`, `mimiSheetDescription`, `mimiSheetBody`, `mimiSheetFooter` y `mimiSheetClose`. Se cierra con Escape, con un toque en el fondo, con la X o arrastrando hacia el borde; el foco queda dentro y vuelve al botón; con el teclado del móvil abierto, se achica a la parte visible. Tokens `--mimi-sheet-*`. `ng g mimi sheet`.
- **La hoja común** (`utils/sheet`, R.34), la que usa Sheet y, en el teléfono, los paneles de los componentes; `provideMimiOverlay({ mobileBreakpoint, presentation })` y `provideMimiOverlayText` (`MIMI_OVERLAY_TEXT_ES`) en `utils/overlay-config`.

### Arreglos

- **Stepper: cada línea va del borde de un círculo al del siguiente**, en horizontal, en vertical y en RTL (antes salía desplazada y cortada).
- **Con un Sheet (o un panel en la hoja del teléfono) abierto, la página queda quieta y sin barra de scroll.** Antes la barra seguía a la vista y la hoja derecha quedaba separada del borde por su ancho. Ahora `html` pasa a `overflow: hidden` mientras la hoja está abierta y gana un `padding-right` del ancho de la barra, así el contenido no salta; ese ancho queda en `--mimi-scrollbar-gap` por si algo fijo de tu página quiere compensarlo (`padding-right: var(--mimi-scrollbar-gap, 0px)`). Bloquea el scroll del documento: si tu app desplaza un contenedor propio (`body` o un `div` con `overflow: auto` a toda la altura), ese contenedor sigue moviéndose.
- **Revisión de accesibilidad de los paneles en el teléfono (R.34), también en escritorio:** el botón de quitar de un Chip tiene un área de toque de 24 × 24 px (sin cambiar su aspecto); Select con buscador anuncia «N resultados» al buscar; Escape en el buscador a pantalla completa de Combobox la cierra.
- **En el teléfono, «Atrás» y la X de la hoja miden 40 px** (antes 30), en los paneles y en Sheet; en escritorio no cambian.
- **La página ya no salta hacia atrás al cerrar un panel con el scroll.** Con un panel abierto (Select, Combobox, Date Picker, Date Range, Color Picker, Popover, Dropdown Menu, Context Menu), al hacer scroll hasta que el campo sale de la vista, el panel se cierra y el foco vuelve al campo **sin mover la página** (`preventScroll`). Antes, en Popover, Date Picker, Date Range y Color Picker la página volvía hasta el campo, y en Select y los menús el foco se perdía en `<body>`. Con Escape, al elegir o con un clic fuera, nada cambia. `MimiOverlayFollow` gana `mimiOverlayReturnFocus` (adónde vuelve el foco; por defecto, el origen).

### Cómo actualizar desde la 0.7.0

```sh
npm i -D @mimi-ng/cli@0.8.0     # o: pnpm add -D @mimi-ng/cli@0.8.0
npx ng g mimi <los componentes y Blocks que usas>
```

Antes, revisa las rupturas de arriba: `variant="destructive"` / `"secondary"` / `"default"` dejan de compilar (`tone="danger"`…), `ring-destructive-soft` compila pero con otro color (busca `destructive-soft`), los nombres de tokens de la 0.1.0 de tu preset, y las pruebas o el CSS que busquen tamaños de texto en px. La CLI dice «actualizado de 0.7.0 a 0.8.0» en lo que no modificaste y **bloquea** lo que sí, con su aviso y la copia de `.mimi/base/` para comparar; una página tuya modificada (un Block) tampoco se toca. **Efecto en cadena:** con tu Button modificado, `dashboard-01` no se agrega («necesita button 0.8.0») y tu Button viejo convive con el tema nuevo (la CLI te avisa: si usa un atajo de `variant` que se quitó, deja de compilar). Si agregas Sheet, la CLI pone `@import '@angular/cdk/overlay-prebuilt.css'` en tu CSS global (con `source(none)`, también: los `@source` ya estaban). En el teléfono, los paneles se abren en una hoja: si no lo quieres, `provideMimiOverlay({ mobileBreakpoint: 0 })`.

## 0.7.0 (16/11/2026): Card, Table, tableros y carga

Antes de la 1.0, Mimi no mantiene obsoletos (política del 16/11/2026, [`docs/spec.md`](docs/spec.md), sección 12): lo que cambia, cambia en esta versión, y cada ruptura dice abajo cómo actualizar. Lo que sigue marcado «hasta la 1.0» desde la 0.2.0 (los atajos de `variant` de Button y Badge, `destructive-soft`, los nombres de tokens de la 0.1.0 y `"style": "vivid"`) **se quita en la 0.8.0**.

### Rupturas (qué cambia en algo que ya tenías y qué hacer)

- **Card pasa de componentes a directivas** (R.19). La forma nueva es una **superficie** en tu elemento, `<section mimiCard>`, con piezas opcionales también en tus elementos: `<header mimiCardHeader>`, `<h3 mimiCardTitle>`, `<p mimiCardDescription>`, `<div mimiCardContent>`, `<footer mimiCardFooter>`. **Los elementos de la 0.6.0 (`<mimi-card>`, `<mimi-card-header>`, `<mimi-card-title>`, `<mimi-card-description>`, `<mimi-card-content>`, `<mimi-card-footer>`) se quitan, sin alias:** tu plantilla deja de compilar («`mimi-card` is not a known element») hasta que los cambies. Un solo relleno: `--mimi-card-padding-header`, `-content` y `-footer` **se quitan**, y también sus claves del tema (`paddingHeader`, `paddingContent`, `paddingFooter` en `MimiCardTokens`: un preset que las use deja de compilar); usa `--mimi-card-padding` (`padding`) y el nuevo `--mimi-card-gap` (`gap`). Entre el contenido y el pie hay ahora 16 px (antes 20). **Cómo actualizar:** `<mimi-card>` → `<div mimiCard class="flex flex-col">`; `<mimi-card-title>` → `<h3 mimiCardTitle>` (el nivel es el de tu encabezado, sin `level`); el resto, cada elemento por su directiva. Las piezas deben ser **hermanas**: si un `<form>` envuelve el contenido y el pie, haz del `<form>` la tarjeta (`<form mimiCard>`).
- **Button cargando ya no tiene el `disabled` nativo** (R.33). Mientras carga, un `<button mimiBtn [loading]>` lleva `aria-disabled="true"` y `aria-busy="true"`, sigue en el orden de tabulación (el foco no cae a `<body>`) y Button cancela el clic, Enter, Espacio y el envío implícito del formulario. Muestra el cursor de progreso, y el hover y el clic no cambian su aspecto. **Cómo actualizar:** el CSS o las pruebas que miren `:disabled`, `[disabled]` o `button.disabled` para saber si carga deben mirar `[aria-busy="true"]` o `[data-loading]` (`[data-disabled]` sigue en los dos casos). Con `disabled` y `loading` a la vez no cambia nada.
- **Los hover de Button llevan `not-aria-busy:`** (para no cambiar el aspecto mientras carga). Si cambiabas un hover o el halo al pulsar con `class` (`hover:not-disabled:bg-…`, `active:ring-…`), ya no reemplaza el de Button. **Cómo actualizar:** escribe `hover:not-disabled:not-aria-busy:…` y `active:not-aria-busy:…`.
- **`size="default"` deja de compilar** (R.32, anunciado en la 0.6.0) en Button, Input, Avatar, Progress y Pagination; y **se quitan de `utils/size`** el tipo `MimiSizeInput`, la función `normalizeMimiSize` y el segundo argumento de `injectMimiSize`. **Si modificaste tu Button o tu Pagination**, la CLI no los actualiza pero sí `utils/size`, y tu copia de la 0.6.0 deja de compilar (usa esos tres): la CLI te avisa al actualizar, con el componente y las dos salidas. **Cómo actualizar:** `default` → `md`, o quita `size`. Para un Button o una Pagination modificados, una de dos: **adapta tu copia** (quita `MimiSizeInput` y `normalizeMimiSize`, usa `MimiSize` y llama a `injectMimiSize(this.size)` con un solo argumento; compara con `.mimi/base/` y la versión nueva) o **`ng g mimi button --overwrite`** y vuelve a aplicar tus cambios.
- **Data Table: `aria-sort` solo en la columna ordenada** (antes, `aria-sort="none"` en todas las demás que se podían ordenar; patrón «Sortable Table» de la APG), y el ícono de «se puede ordenar» sin opacidad (3:1 de contraste). **Cómo actualizar:** si tus pruebas buscaban `th[aria-sort="none"]`, busca que no tenga `aria-sort`.
- **Data Table se instala con `table`** (la capa base nueva, R.20): `ng g mimi data-table` trae también `components/ui/table/`. `MimiTableSort` y `MimiTableFilters` viven ahora en `table` y `data-table` los reexporta (tus importaciones siguen). **No hay columnas como directivas dentro de la Data Table** (lo que pedía la PD-2 con `@for` e `@if` se hace con Table). **Cómo migrar** si quieres tu propio HTML: `<table mimiTable>` con `mimiTableState(datos, { columns, pageSize })` y `@for (fila of tabla.rows(); …)` (ejemplos en la página de Table); `[data]` + `[columns]` + `mimiTableCell` siguen como el atajo, sin fecha de retiro.

- **`MimiSortableText` tiene cinco textos nuevos obligatorios** (R.21): `instructionsGroup`, `movedToList`, `droppedInList`, `empty` y `rejected`. Si escribes el objeto entero con su tipo (por ejemplo, `const textos: MimiSortableText = { … }` o `{ provide: MIMI_SORTABLE_TEXT, useValue: … }`), deja de compilar. **Cómo actualizar:** agrega los cinco (los de `MIMI_SORTABLE_TEXT_ES` sirven de modelo) o usa `provideMimiSortableText({ … })`, que acepta un objeto parcial y completa en inglés lo que falta.

### Cambios visibles (sin cambio de API)

- **Select:** «cargando» y «sin resultados» con el aspecto de la lista común (la de Combobox): la lupa sin el círculo gris y dos renglones de carga; «Cargando…» se anuncia por la región `status` (M.9).
- **Confirm** pasa de 380 a **360 px** de ancho (el `sm` de Dialog); `--mimi-confirm-width` sigue mandando si lo defines (R.27).
- **Card, Input OTP, File Upload y `mimi-color-input` siguen el tamaño de su contenedor** (R.19 y M.27): dentro de un `mimiSize="sm"` o `"lg"` (o de cualquier elemento con `data-size`), Card cambia su relleno (`sm` 16 px, `lg` 32 px; en `md`, 24 px, como antes) y los otros, sus medidas. Sin contenedor con tamaño, no cambian. **Si no lo quieres:** `size="md"` en el componente.
- **Blocks:** los botones principales de `login-01`, `login-02`, `signup-01`, `otp-01` y `pricing-01` siguen el tamaño (`sm` 36 px, `lg` 52 px); en `md`, como antes (R.28). Las tarjetas de `login-01`, `otp-01` y `settings-01` usan `mimiCard` (mismo aspecto).
- **Sortable List:** su anfitrión es `relative` (sus textos para lectores de pantalla no desbordan una columna con desplazamiento); su región de anuncios es `role="status"` sin `aria-live="assertive"` (ya no interrumpe en cada flecha) y las instrucciones quedan fuera del orden de lectura (`hidden`, siguen en `aria-describedby`). **Tocar el asa ahora agarra el elemento** (antes no hacía nada). El `cdkDropList` pasa del `ul` al propio `mimi-sortable-list` (la zona de soltar es la lista entera); si tu CSS apuntaba a `ul.cdk-drop-list`, apunta ahora a `mimi-sortable-list.cdk-drop-list`.

### Arreglos

- **Sortable List: el anuncio de cada paso ya no se ve** («… dropped in Done, position 2 of 2.», debajo de cada lista o columna de un tablero). Es solo para lectores de pantalla (oculto a la vista, como las demás regiones vivas de Mimi) y se sigue anunciando igual; la lista ya no reserva los 18 px de esa línea.

### Nuevo

- **Table** (R.20): directivas de estilo sobre la `<table>` nativa (`mimiTable`, `mimiCaption`, `mimiThead`, `mimiTbody`, `mimiTr`, `mimiTh` con `[sort]` y `aria-sort`, `mimiTd`, `button[mimiRowToggle]`) y **`mimiTableState()`**, el estado sin interfaz (búsqueda, filtros, orden, páginas, selección y filas expandidas en señales; cada fila con `toggle()`, `selected()` y `expanded()`). `ng g mimi table`.
- **Data Table:** `expandMode` (`single` / `multiple`) y, en `mimiTableDetail` y `mimiTableActions`, `toggle`, `expanded` y `detailId` para abrir el detalle con un botón propio; cerrar desde el detalle devuelve el foco al botón de la fila.
- **Card:** `variant` (`outline`, `elevated`, `flat`, `ghost`), `interactive` (para un `<a>` o un `<button>` entero) y `size`.
- **Sortable List con listas conectadas** (R.21): `<mimi-sortable-group>` alrededor de varias listas; pasa elementos con el puntero, el dedo y el teclado (con el elemento agarrado, ← → a la lista de al lado; Escape devuelve todo) y **sin arrastrar** (tocar el asa agarra; tocar otra asa o la zona vacía de una lista lo pone allí: WCAG 2.5.7, también en una lista sola), con anuncios (también el rechazo de `accepts`); `listId`, `accepts`, `orientation` y la salida `moved`; una lista vacía muestra «Suelta aquí». Textos nuevos en `MimiSortableText` (con `provideMimiSortableText` y un objeto parcial, los que faltan quedan en inglés; ver la ruptura de arriba si escribes el objeto entero). **La zona de soltar es la lista entera**, de arriba abajo, también su hueco y una lista vacía, con el indicador donde caerá; `[mimiSortableHeader]` y `[mimiSortableFooter]` meten tu título y tus botones dentro de esa zona (en un tablero, la columna entera acepta la tarjeta), y tocar el hueco con un elemento agarrado lo pone al final.
- **Block `kanban-01`** (R.22, página): un tablero con «To do», «In progress» (con tope) y «Done», `[(columns)]`, `moved`, `reordered` y `addCard`. `ng g mimi kanban-01` lo genera en `src/app/pages/kanban/`.
- **Loading** (R.23): `injectMimiLoading().show()` / `MimiLoadingService` para toda la vista (con contador, `delay` de 200 ms y `minDuration` de 400 ms) y `[mimiBlock]` para un contenedor; lo de debajo queda `inert` y con `aria-busy`, se anuncia y el foco vuelve. Textos `provideMimiLoadingText` (`_ES`). `ng g mimi loading`.
- **Tamaños** en Input OTP, File Upload (la zona) y `mimi-color-input` (M.27), y en Card y Table.
- **Confirm** con `size` (R.27).
- **CLI:** aviso cuando una copia tuya que no se actualiza usa una utilidad o el tema que sí se actualizó (con el componente, la utilidad y las dos salidas).

### Cómo actualizar desde la 0.6.0

```sh
npm i -D @mimi-ng/cli@0.7.0     # o: pnpm add -D @mimi-ng/cli@0.7.0
npx ng g mimi <los componentes y Blocks que usas>
```

La CLI dice «actualizado de 0.6.0 a 0.7.0» en lo que no modificaste y **bloquea** lo que sí (con su aviso y la copia de `.mimi/base/` para comparar). **Ojo con el efecto en cadena:** lo que depende de un componente bloqueado tampoco se actualiza ni se agrega (todo o nada). Por ejemplo, con tu Button modificado no se actualizan Pagination, Data Table ni `pricing-01`, y `kanban-01` no se agrega («necesita button 0.7.0»); la CLI lo dice ítem por ítem. **Y las utilidades sí se actualizan:** si tu copia vieja (modificada, o bloqueada por otra) usa una utilidad o el tema que cambió, la CLI te avisa con el componente, la utilidad y las dos salidas (adaptar tu copia o `--overwrite`): es el caso de `utils/size` con un Button o una Pagination de la 0.6.0 modificados. Actualiza primero ese componente (`--overwrite` y vuelve a aplicar tus cambios). Antes, cambia `size="default"` por `md` (deja de compilar) y revisa las rupturas de Card, Button y Data Table de arriba.

## 0.6.0 (13/11/2026): tema de marca, tamaños y formularios

Detalle y evidencia: `docs/auto/refinamiento-0.6.0-*.md` y `docs/auto/release-0.6.0-2026-11-13.md`.

### Rupturas (qué cambia en algo que ya tenías y qué hacer)

- **El tema por defecto es violeta.** El primario es `#793EEA` en claro y `#A88FFF` en oscuro, con una escala `--mimi-brand-50…950` en OKLCH, `--mimi-brand-text` (el violeta que se puede usar como texto) y `--mimi-brand-gradient`; el anillo de foco (`--mimi-ring`) es violeta; `info` se ajusta (más oscuro en claro, más claro en oscuro) para distinguirse del violeta; en oscuro, las superficies suben (fondo 0,205, tarjeta 0,235, popover 0,26). El neutro anterior sigue disponible: `provideMimiTheme(MIMI_THEME_NEUTRAL)` (archivo nuevo `theme/neutral.ts`). **Si ya tienes tu tema, no cambia nada; si usabas el predeterminado, verás el violeta.** La CLI actualiza `theme-base.css` solo si no lo modificaste; si lo modificaste, lo bloquea con su aviso y no lo toca (compáralo con el nuevo o usa `--overwrite`).
- **`size="default"` se llama ahora `md`** (Button, Input, Avatar, Progress, Pagination…). `default` se sigue aceptando con un aviso en desarrollo y **se quita en la 0.7.0**. También cambia `data-size="default"` → `data-size="md"` para quien lo use en CSS o en pruebas.
- **Sin `size`, un control no escribe `data-size`.** El `md` vive en el tema (`:root`) y cada control hereda el del contenedor `[data-size]` más cercano (un `mimiSize` o cualquier contenedor con el atributo). Si leías `data-size="md"` de un control sin `size`, ya no está.
- **Toast `outline` es de color** (por defecto): el borde y el ícono toman el tono. La tarjeta neutra de la 0.5.0 es `variant="neutral"`.
- **Los Blocks quedan inertes mientras cargan** (`[loading]`): el anfitrión lleva `inert` y `aria-busy`, el foco vuelve al control que lanzó la acción y se anuncia «Loading…» / «Done.» (en inglés, fijo). Instala `utils/busy` con ellos.
- **`separatorAfter` de Input OTP** pasa de `number` a `number | number[]` (varias separaciones). En plantilla, `separatorAfter="3"` sigue igual; cambia solo el tipo si lo lees por código.
- **Select instala también `option-list`** (para `<mimi-option>`): un archivo más en `components/ui/`. No cambia su API.
- **El texto `clear` del Combobox** (`MimiComboboxText`) es **opcional** (si falta, «Clear»); el Combobox gana `clearable`.
- **Las medidas de los componentes salen de la escala** (`--mimi-size-*` y derivadas por `[data-size]`): si sobrescribes un token de medida (`--mimi-btn-height`, `--mimi-input-height`…) **en un contenedor** y no en `:root`, el cambio ya no llega a los controles de dentro (las medidas vienen calculadas desde `:root`). **Cómo cambiarlo:** pon el token en `:root` (todo) o en un contenedor **con `data-size`** (o `mimiSize`), que vuelve a calcular las medidas con el valor de la zona: `<section data-size="md" style="--mimi-btn-height: 2.25rem">`. En `sm` y `lg`, el token con su sufijo (`--mimi-btn-height-sm`). Explicado en la página «Tamaños». Arreglarlo sin `data-size` exigiría declarar las ~60 variables derivadas en cada elemento (`*`): no se hizo.
- **Cambian los estados visuales de los controles** (hover, clic, solo lectura, error, deshabilitado), los grises del tema, la selección del Tree y los colores de selección (`info` → marca). La API no cambia; el aspecto sí. Detalle en «Estados de los controles», abajo.
- **Dialog:** `padding` es un solo valor lateral. **Data Table:** conserva `density` y gana `size` (alto de fila y de cabecera); `comfortable` mantiene su alto fijo.

### Tamaños `sm / md / lg` en todos los componentes (R.1, R.2, R.3, R.4, R.8)

- Una escala común en el tema (`[data-size]`), `size` en cada control y `mimiSize="sm"` en un contenedor (un formulario entero, sin repetirlo). Página nueva: **Tamaños**, con la escala y qué cambia en cada componente.
- Hechos: Button, Input, Avatar, Select, Combobox, Number Input, Password, Input Mask, Tags Input, Date Picker, Date Range, Color Picker, Textarea, Switch, Checkbox (con su página), Toast (`size` por aviso y `provideMimiToast({ size })`), Pagination, Progress, Tabs, Toggle Group, Badge, Dialog, Chip, Slider, Toolbar, Calendar, Dropdown y Context Menu, Command, Tree, Sortable List, Data Table, Tooltip y Popover. **Card** llega con `mimiCard` en la 0.7.0.
- Lo que se pinta en un panel flotante (menús, Popover, Tooltip, el Calendar de un Date Picker) toma el tamaño de su disparador.

### Formularios

- **`readonly`** en Checkbox, Switch, Select, Combobox, Date Picker, Date Range, Slider, Color Picker, File Upload, Toggle Group y Password: el valor se ve y se enfoca, no se cambia (`aria-readonly` donde el rol lo admite; File Upload usa `aria-disabled` porque su zona es un botón).
- **Select y Combobox: `<mimi-option>` es la forma normal.** Todos los ejemplos del sitio, los fragmentos «Con formularios» y el bloque «Uso» usan `<mimi-option>` / `<mimi-optgroup>` (con `@for` y `[value]` enlazado cuando los datos vienen de una señal); `[options]` queda como alternativa para listas generadas por código y sigue ganando si se da. Añadidos, sin rupturas, la misma API en los dos:
  - **`searchMode="client" | "server"`** (por defecto `client`): con `server` el componente muestra las opciones que llegan, sin volver a filtrar; ya no hace falta `[filterWith]="() => true"`. `filterWith` sigue para filtros propios en `client`.
  - **`compareWith="id"`**: además de una función, el nombre de un campo para comparar valores que son objetos (tipo `MimiCompareWith`). En desarrollo avisa si el valor no tiene ese campo.
  - **La X de limpiar** se ve solo con el ratón encima, con el foco dentro o con el panel abierto (en pantallas táctiles, siempre que haya valor); si no, el chevron. Con `clearable`, **Supr y Retroceso** quitan el valor con el foco en el campo.
- **Form Field:** `label`, `description`, `hint` y `required` como atajos (con sus ids en `aria-describedby` y el asterisco oculto a los lectores); `[errors]` en el campo y mensajes que viajan con el validador (`withMessage` en Reactive Forms, `message` en Signal Forms). Prioridad: `<mimi-form-error>` > `message` del validador > `[errors]` > `provideMimiErrorMessages` > predeterminado.
- **`<mimi-option>` y `<mimi-optgroup>`** en Select y Combobox (ver arriba); un solo icono al final (cargando, limpiar o chevron). Combobox con `clearable`.
- **Dialog como servicio:** `size`, `inputs` (validadas contra el componente antes de crear el diálogo), `padding`, `panelClass`, `ref.closed`, `ref.result` y `chrome: 'none'`.
- **Tabs:** atajo `<mimi-tab label>`; sin `value`, el valor sale del texto, del índice o con un sufijo, con un aviso en desarrollo.
- **Input OTP:** la cantidad de dígitos que quepa, `separatorAfter` en lista (grupos: `[3]`, `[4, 8]`) y **separador propio**: un carácter (`separator="·"`) o contenido (`<ng-template mimiInputOtpSeparator>`, con `MimiInputOtpImports`).

### Estados de los controles: un solo juego para todos

Los 18 controles de formulario (y Tree) dibujan igual el hover, el foco, el clic, el deshabilitado, la solo lectura y el error, con un archivo nuevo compartido. **Son cambios visibles: si tienes capturas o pruebas visuales, se moverán.**

- **Hover en Input y Textarea** (no tenían) y en Select; el borde se oscurece al pasar el ratón. **Number Input y Password** usan los mismos bordes y el mismo hover que Input (antes, Password pintaba su caja con clases propias y el borde de Number Input con hover quedaba casi blanco en oscuro); los − y + de Number Input tienen un hover suave.
- **Hover más suave en oscuro:** `--mimi-input-hover` mezcla el 14 % de `foreground` (antes, 30 %; el borde quedaba casi blanco). En claro no cambia.
- **Grises «malva medio»:** fondo, texto, tarjeta, popover, `secondary`, `muted`, `accent`, bordes y campos llevan el tono 292 de la marca con croma 0,014 (0,007 en los casi blancos y casi negros), con la misma luminosidad: el contraste no cambia (AA en claro y oscuro). `MIMI_THEME_NEUTRAL` vuelve al neutro puro.
- **Profundidad al hacer clic: todos se hunden** y les crece el halo (`ring-soft`), como a Button, también los de escribir (Input, Textarea, Combobox, Tags Input, Number Input, Password, Input Mask). En un campo compuesto se hunde la caja entera, también al hacer clic en el texto (Number Input, en la zona del número y no solo en − y +); los botones pequeños de dentro (− y +, el ojo de Password, la X del Combobox) ya no se hunden aparte. Con «reducir movimiento», nada se hunde.
- **Abiertos, con el borde y el anillo de la marca:** Select, Date Picker, Date Range y Color Picker los mantienen mientras su panel está abierto, aunque se haya abierto con el ratón, como Combobox. El botón que abre un Dropdown Menu muestra el contorno del foco mientras el menú está abierto.
- **La X de limpiar de Select y Combobox** ya no se queda visible después de elegir con el ratón: se ve con el ratón encima, con el foco que llegó por teclado o con el panel abierto (en pantallas táctiles, mientras haya valor).
- **Tags Input en solo lectura:** las etiquetas toman el fondo del campo y un borde con contraste de 3:1 o más (token nuevo `--mimi-tags-chip-readonly-border`); antes casi no se distinguían del fondo.
- **Hover en Checkbox, Switch y Toggle Group**, con el ratón sobre todo el control (también la etiqueta): el borde de la casilla se oscurece (marcada, el relleno se intensifica), la pista del interruptor se intensifica y la opción no elegida del grupo toma un fondo suave.
- **Solo lectura con aspecto propio y común:** fondo `--mimi-input-readonly` (nuevo; `inputReadonly` en el preset), sin hover ni clic, y la caja marcada con `data-readonly` o `aria-readonly`. File Upload en solo lectura se titula «Archivos (solo lectura)» (texto nuevo opcional `readonly` de `MimiFileUploadText`; en inglés, «Files (read-only)»).
- **Error unificado:** borde `--mimi-input-error` con el halo solo con el foco. **Switch gana el error** (un filo rojo de 1 px); Checkbox lo marca también cuando está marcada; Input OTP pone el halo solo en la casilla con el foco (antes, en todas).
- **Deshabilitado con el token** `--mimi-disabled-opacity` en todos (antes, `opacity-50` fijo en Button, Checkbox, Switch, Input, Textarea y las opciones de las listas). **Tree deshabilitado entero** ahora se atenúa (antes no se veía distinto).
- **Tree:** el nodo elegido es fondo `primary-subtle` con texto `primary` (antes, `primary` sólido con texto blanco); el anillo, solo con el teclado. `--mimi-tree-selected` y `--mimi-tree-selected-fg` cambian de valor por defecto.
- **Colores de selección con la marca, no con `info`:** el azul queda solo para los avisos. Toolbar (anillo de hover y de la herramienta activa: `--mimi-toolbar-ring` → `ring`; contador `primary`), File Upload con un archivo encima (borde `ring`, fondo `primary-subtle`, halo `ring-soft`; `--mimi-dropzone-active` y `--mimi-dropzone-active-border` cambian de valor), Data Table (fila elegida, filtro activo e insignia de selección), la fila «Crear» del Combobox, el contador de Tabs y **Sortable List** (el hueco donde se suelta y el anillo del elemento levantado: `--mimi-sortable-drop` → `ring`, `--mimi-sortable-drop-bg` → `primary-subtle`). Esos textos violeta usan `text-primary`: con el violeta de fábrica pasan AA (4,70 lo más bajo), pero **con un primario propio claro** (un amarillo, por ejemplo) pueden quedar por debajo de 4,5:1 sobre el fondo; en ese caso, usa en claro un primario más oscuro.
- **CLI:** ítem nuevo **`utils/field-styles`** (`utils/field-styles.ts`) en el registro; lo instalan con ellos Input, Textarea, Select, Combobox, Tags Input, Number Input, Password, Input Mask, Date Picker, Color Picker, Checkbox y Switch. Date Picker y File Upload ya no piden `utils/control-styles`. Los otros ítems internos nuevos están en «CLI», abajo.
- **Si personalizaste** `--mimi-tree-selected(-fg)`, `--mimi-toolbar-ring`, `--mimi-dropzone-active(-border)` o `--mimi-table-row-selected`, tu valor sigue ganando. Si copiaste a mano clases de estado de un componente, vuelve a generarlo con `ng g mimi <componente> --overwrite` o compáralo con el nuevo.

### CLI

- **Ítems internos nuevos** (la CLI los instala sola con quien los usa): **`utils/size`** (`MimiSize`, `mimiSize`, `MIMI_SIZE` e `injectMimiSize`; casi todos los componentes), **`utils/field-styles`** (los estados de los campos, arriba) y **`utils/busy`** (los Blocks con `[loading]`, con `@angular/cdk`). El ítem `theme` gana `theme/neutral.ts`. Select pide también `option-list`.
- Los siete Blocks (`login-01`, `login-02`, `signup-01`, `otp-01`, `settings-01`, `table-01` y `pricing-01`) instalan `utils/busy` con ellos.

### Arreglos

- **Select: el anillo de foco ya no se queda** después de elegir con el ratón (sigue con el teclado).
- **Paneles dentro de un contenedor con scroll propio** (un `overflow: auto` cualquiera): el panel de Select, Combobox, Date Picker, Date Range, Color Picker, Dropdown Menu, Context Menu (abierto con el teclado), Popover y Tooltip sigue a su campo con el scroll y se cierra si el campo sale de la vista. Antes se quedaba fijo mientras el contenido se movía. Lo hace `utils/overlay` (la directiva `MimiOverlayFollow`), que ya instalaban.
- Tabs y Toggle Group en oscuro, y Skeleton; efecto de clic uniforme (`--mimi-press-scale`).
- Los Blocks con `[loading]` devuelven el foco al terminar.
- Select: el chevron y el spinner abren el panel; Combobox `readonly` no deja quitar chips ni vaciar con Escape; Password vuelve a ser editable al quitar `readonly`; Form Field quita de `aria-describedby` lo que ya no existe; el Combobox múltiple mide lo mismo que los demás controles en `sm`.

### Documentación

- Páginas nuevas o ampliadas: **Tamaños**, **Estados** (Fundamentos: cada control de formulario en los siete estados, en claro y oscuro, con Password a la vista en una fila aparte y un ejemplo de paneles en un contenedor con scroll), **Checkbox** (separada de Switch), **Textarea** (separada de Input), pestañas «Con formularios» (Signal Forms, Reactive y plantilla) en 18 páginas, ejemplos de solo lectura y de `<mimi-option>`.
- **Requisito del sitio (no de la librería):** el sitio de documentación usa `@scope` de CSS (Chrome 118, Safari 17.4, Firefox 128). Los componentes que copia la CLI no lo usan.

### No incluido en esta versión

Pasa a la 0.7.0 (`docs/plan/refinamiento/R-0.7.0.md`): el logo y el favicon del sitio (R.25, a la espera de los archivos); la tabla de la escala de tamaños en la spec (R.26; la página «Tamaños» ya la muestra); Confirm con `size` (R.27); ejemplos de tamaño en la página de cada componente (R.28); ejemplos de solo lectura en las páginas que faltan (R.29; el aspecto de solo lectura ya está: ver «Estados de los controles»); más ejemplos de Form Field y su diagrama (R.30); la nota de contraste con un primario propio en la spec y en la página «Tema» (R.31; resumida arriba, en «Colores de selección»); quitar el alias `default` de `size` (R.32, la ruptura anunciada arriba); y M.9 completa (la lista de Select sobre `option-list`; no cambia la API).

### Cómo actualizar desde la 0.5.0

`npm i -D @mimi-ng/cli@0.6.0` y `ng g mimi <los componentes que usas>` (con pnpm, `pnpm add -D @mimi-ng/cli@0.6.0` y `pnpm ng g mimi …`). La CLI dice «actualizado de 0.5.0 a 0.6.0» en cada uno, instala los ítems internos nuevos (`utils/size`, `utils/field-styles`, `utils/busy`) y actualiza `theme-base.css`. Lo que modificaste no se sobrescribe: se bloquea con su aviso (con `--overwrite` sí). Revisa «Rupturas», arriba; en particular, cambia `size="default"` por `size="md"` antes de la 0.7.0.

## 0.5.0 (09/11/2026): datos y páginas

Cuatro componentes de datos nuevos, la pantalla de clientes (`table-01`) y un cambio en cómo `ng g mimi` genera las pantallas (**RUPTURA**, abajo: «Los Blocks de pantalla se generan como páginas tuyas»).

### Documentación

- **Si los componentes salen sin estilos** aunque `ng build` termina bien (README de la CLI y página de Instalación): si el CSS compilado pesa mucho menos de lo normal, puede que el sistema (por ejemplo, el Control de aplicaciones de Windows) bloquee el binario nativo de Tailwind, que entonces usa un respaldo que no escanea los archivos. Las dos páginas explican cómo comprobarlo y qué hacer (permitir el binario o fijar otra versión de Tailwind). No es un cambio de Mimi.

### Grupo 3: datos (cuatro componentes y la pantalla de clientes)

Cuatro componentes nuevos y un Block. Todo es aditivo: no cambia nada de lo publicado en la 0.4.0 (salvo lo que dice «Si ya los tienes», abajo). Se agregan con `ng g mimi <nombre>` y traen lo que necesitan (`@angular/cdk`, `@angular/aria`, otros componentes).

- **Tree** (`ng g mimi tree`): árbol por datos (`nodes`) con selección simple o múltiple (casillas con estado parcial) y carga diferida (`loadChildren`). Teclado de la APG; funciona con `[formField]`, `formControlName` y `ngModel`. Base propia (el `ngTree` de `@angular/aria` no tiene casillas ni carga diferida).
- **Sortable List** (`ng g mimi sortable-list`): lista que se reordena con el puntero o el dedo (`@angular/cdk/drag-drop`) y con el teclado desde el asa (Espacio, flechas, Escape), con anuncios para lectores de pantalla.
- **Command** (`ng g mimi command`): paleta de comandos. `mimi-command` en la página y `mimi-command-dialog` con ⌘K o Ctrl+K; búsqueda sin tildes (y por `keywords`), grupos, íconos con tono, atajos y «sin resultados» con una acción. Usa Dialog y la lista de Combobox.
- **Data Table** (`ng g mimi data-table`): tabla con búsqueda, filtros por columna (chips), orden, paginación (Pagination), selección (Checkbox, con barra de acciones), detalle expandible, acciones por fila, columnas fijas y dos densidades; en el cliente o, con `[total]`, en el servidor. Tabla nativa, no el `grid` de aria.
- **`table-01`** (`ng g mimi table-01`): la pantalla «Clientes» como **página** (se genera en `src/app/pages/table/`, clase `TablePage`, con su `table.routes.ts` y la línea para `app.routes.ts`, como las demás pantallas): resumen y Data Table en escritorio; lista de tarjetas, píldoras de estado y barra de acciones en móvil.
- **Tokens:** las variables `--mimi-tree-*`, `--mimi-sortable-*`, `--mimi-command-*` y `--mimi-table-*` (con su tipo en `provideMimiTheme`: `tree`, `sortable`, `command` y `dataTable`), en las páginas de cada componente.
- **Textos:** cada componente trae `provideMimi<Nombre>Text(MIMI_<NOMBRE>_TEXT_ES)`, como los demás.
- **Si ya los tienes:** `Checkbox` exporta ahora los estilos de su casilla (`MIMI_CHECKBOX_BOX_STYLES`) para el Tree; no cambia su aspecto ni su API. Solo importa si pides el Tree (lo usa): si modificaste `checkbox.ts`, `ng g mimi` no lo reemplaza (te avisa, como siempre) y el Tree no compilará hasta que agregues esa exportación a mano o uses `--overwrite` (que reemplaza tu Checkbox).
- **Arreglos de la revisión de la puerta del grupo** (los componentes son nuevos en esta versión, así que no cambian nada publicado):
  - **Data Table:** la selección se poda al buscar o filtrar (la barra de acciones no cuenta filas ocultas); en modo servidor la página se ajusta si el total baja y el rango nunca muestra «desde» mayor que «hasta»; el `id` del detalle sigue al id de la fila y no al índice de la página; sin `rowId` ni `id` en las filas se identifican por el objeto, sin el error NG0955, y avisa en desarrollo; la sombra de la columna fija va del lado correcto en RTL; la tabla usa propiedades lógicas para RTL (salvo el relleno de la barra y del pie y el margen del botón de orden, que siguen físicos: tarea M.24); las filas ya no llevan `aria-selected`.
  - **Tree:** el teclado no intercepta las teclas de un campo o botón dentro del nodo; `load()` no escribe señales después de destruirse el árbol.
  - **Sortable List:** Escape durante un agarre con teclado no sube al diálogo que la contenga; sin `trackBy` y con elementos repetidos se identifican por su lugar, sin NG0955, y avisa en desarrollo.
- **Cómo actualizar desde la 0.4.0:** `npm i -D @mimi-ng/cli@0.5.0` y `ng g mimi <los componentes que usas>`. Nada que migrar salvo lo de las pantallas (abajo); los componentes nuevos son opcionales.

### Los Blocks de pantalla se generan como páginas tuyas (B.11)

**Cambia lo que hace `ng g mimi` con `login-01`, `login-02`, `signup-01`, `otp-01` y `settings-01` en un proyecto que no los tiene** (RUPTURA respecto de la 0.4.0). Antes copiaba el Block tal cual a `src/app/blocks/login-01/` (clase `Login01`, selector `mimi-login-01`); ahora genera una página tuya:

```
src/app/pages/login/login.ts          ← clase LoginPage, selector app-login-page
src/app/pages/login/login.html
src/app/pages/login/login.routes.ts   ← LOGIN_ROUTES, con la página en carga diferida
```

Al terminar, `ng g mimi` te da la línea exacta para las rutas de `app.routes.ts` (no la edita):

```ts
{ path: 'login', loadChildren: () => import('./pages/login/login.routes').then((m) => m.LOGIN_ROUTES) },
```

- **Páginas y secciones:** el registro marca cada Block como página (`page`) o sección (`section`). Son páginas `login-01`, `login-02`, `signup-01`, `otp-01` y `settings-01`; es una sección `pricing-01`, que sigue copiándose tal cual a `aliases.blocks` para ponerla dentro de una de tus páginas.
- **La carpeta:** `aliases.pages` en `mimi.json` (nuevo; por defecto, la hermana de tu carpeta de componentes: `src/app/pages`). `ng add` lo escribe; en un proyecto anterior, `ng g mimi` lo agrega la primera vez que genera una página. Como los demás alias, tiene que ser una ruta relativa dentro del proyecto (si no, el error claro de siempre, sin cambiar nada).
- **El nombre:** el del Block sin el número (`login-01` y `login-02` → `login`, `signup-01` → `signup`, `otp-01` → `otp`, `settings-01` → `settings`), u otro con `--name` (`ng g mimi login-02 --name sign-in` → `sign-in/sign-in.ts`, `SignInPage`). La clase y el selector no llevan `mimi`; el selector usa el prefijo de tu proyecto (`angular.json`). Los tipos del Block se renombran igual (`Login01Value` → `LoginPageValue`).
- **Si la carpeta ya existe** (por ejemplo, `login-02` cuando ya tienes la página de `login-01` en `pages/login/`), `ng g mimi` no escribe nada y te pide otro nombre con `--name`, también con `--overwrite`.
- **Se actualiza como siempre:** Mimi sigue la página por su nombre del registro (`login-01`), aunque le pongas otro: `mimi.json → blocks.login-01` guarda su versión, su carpeta (`path`) y su nombre (`name`), y sus copias originales van a `.mimi/base/pages/login-01/`. Todo o nada, el aviso si la modificaste, `--overwrite` y el aviso de un componente actualizado que usa tu Block funcionan igual. Si mueves la carpeta, cambia `path` en `mimi.json`.
- **Con `source(none)`**, `ng add` y `ng g mimi` agregan también el `@source` de la carpeta de páginas.

- **El comentario de cabecera** de los cinco Blocks de página describe ahora lo que genera la CLI (la carpeta de `aliases.pages`, `<nombre>.routes.ts` y la línea para `app.routes.ts`), en vez de `{ path: 'login', component: Login01 }`. Solo cambia el comentario: una pantalla de la 0.4.0 sin modificar se actualiza por él («actualizado de 0.4.0 a …»).

- **`pricing-01` ya no ocupa el alto de la pantalla** (se quita `min-h-svh` del anfitrión): es una sección y va dentro de una página, junto a otras partes. Si la tienes sola en una ruta y quieres el alto de antes, pásale `class="min-h-svh"`. Una copia de la 0.4.0 sin modificar se actualiza con el cambio.

**Si ya instalaste una pantalla con la 0.4.0**, no cambia nada: sigue en `src/app/blocks/login-01/` (`Login01`), tus rutas siguen funcionando y `ng g mimi` la sigue actualizando ahí, con las mismas reglas. Para pasarla a página: guarda tus cambios (por ejemplo, en git), borra la carpeta `src/app/blocks/login-01/`, ejecuta `ng g mimi login-01`, pega la línea nueva en `app.routes.ts` y quita la ruta vieja.

## 0.4.0 (07/11/2026): pantallas

### Antes de actualizar

- **Excluye `.mimi/` del escaneo de Tailwind** (si usas Tailwind 4.1 o superior y tu `@import "tailwindcss"` no lleva `source(none)`). `.mimi/` va en git y tiene las copias originales de Mimi: sin excluirla, tu CSS lleva las clases de esas copias aunque ya las hayas cambiado en tus componentes. Agrega a tu CSS global, después de `@import "tailwindcss"` (con `src/styles.css`):

  ```css
  @source not "../.mimi";
  ```

  `ng add` la escribe desde esta versión; en un proyecto de la 0.3.0, `ng g mimi` te avisa con la línea exacta si falta (no toca esa parte de tu CSS). Con Tailwind 4.0 (no entiende `@source not`), actualiza Tailwind primero.

### Blocks: pantallas enteras

Seis pantallas hechas con los componentes de Mimi, que se instalan con el mismo comando y quedan en tu proyecto para que las cambies. **No son componentes:** el menú de `ng g mimi` los lista después de los 36 componentes.

- **login-01** (`ng g mimi login-01`): inicio de sesión centrado con correo, contraseña con mostrar u ocultar, «recordarme» y botones de Google y GitHub.
- **login-02** (`ng g mimi login-02`): inicio de sesión en dos columnas, con tu imagen (`imageSrc`) y un testimonio en vidrio (texto de relleno para que pongas el tuyo).
- **signup-01** (`ng g mimi signup-01`): registro con mensajes al salir de cada campo, el medidor de Password, confirmación y un botón que dice qué falta.
- **otp-01** (`ng g mimi otp-01`): verificación con un código de 6 dígitos (Input OTP), reenvío con cuenta regresiva y reintento del mismo código tras un error.
- **settings-01** (`ng g mimi settings-01`): ajustes de cuenta con navegación lateral (pestañas verticales; píldoras en móvil), perfil, notificaciones, seguridad, facturación y una barra de «cambios sin guardar».
- **pricing-01** (`ng g mimi pricing-01`): tres planes con mensual/anual (el ahorro se calcula con los precios), el destacado con un borde de color estático y los precios con `Intl.NumberFormat`.

**Cómo se instalan:** `ng g mimi login-01` copia la pantalla a `src/app/blocks/login-01/` y los componentes que usa a tu carpeta de componentes, con sus dependencias. La carpeta de los Blocks es `aliases.blocks` en `mimi.json`: `ng add` la escribe desde esta versión y, en un proyecto de la 0.3.0, `ng g mimi` la agrega la primera vez que copias un Block (por defecto, la hermana de `components/`: `src/app/blocks`). Cada Block es un componente de página standalone (`Login01`, selector `mimi-login-01`): ponlo en tus rutas (`{ path: 'login', component: Login01 }`) y conéctalo con sus salidas (`submitted`, `verify`, `saved`…). Textos en inglés, en la plantilla; formularios con Signal Forms; íconos en SVG en línea (sin dependencias). Ningún Block pone `<main>`: va en tu layout.

**Un Block es tuyo desde que se copia.** Es un componente Angular de tu proyecto, no una pieza de la biblioteca: los componentes de Mimi (Button, Input…) tienen una API estable que se cuida entre versiones; un Block es un punto de partida, y sus entradas y salidas pueden cambiar de una versión a otra. Lo normal es editarlo. **La carpeta la eliges tú:** cambia `aliases.blocks` en `mimi.json` (por ejemplo, a `src/app/pages`) antes de agregar el Block; tiene que ser una ruta relativa a la raíz del proyecto. **La CLI no toca tus rutas:** registra la pantalla tú en `app.routes.ts` (el resumen de `ng g mimi` te da la línea).

**Cómo se actualizan:** igual que un componente, todo o nada. Si modificaste tu pantalla (lo normal), `ng g mimi` no la toca y te lo dice sin alarma; `--overwrite` la reemplaza entera. Un Block tampoco se actualiza si se bloquea uno de sus componentes (no compilaría). Sus componentes sí se actualizan aunque el Block quede como estaba, y **`ng g mimi` te avisa** cuando actualiza un componente que usa uno de tus Blocks: «Tu Block login-01 usa button, que se actualizó a 0.4.0; revisa el CHANGELOG…».

**Con `@import "tailwindcss" source(none)`:** Tailwind solo escanea las carpetas que indicas. `ng add` escribe ahora también `@source` de la carpeta de los Blocks, y `ng g mimi <block>` lo agrega si falta (en un proyecto de la 0.3.0 con `source(none)`, sin él, la pantalla quedaba sin sus estilos).

### Cambios en componentes publicados

Sin rupturas. `ng g mimi` los actualiza si no modificaste sus archivos.

- **Tabs: `orientation="horizontal | vertical"`** (por defecto `horizontal`, como antes). En vertical, las pestañas a un lado y el panel al otro, ↑/↓ para moverse, y puede cambiar en vivo (por ejemplo, con el ancho). **Un detalle:** el anfitrión `mimi-tabs` pone ahora su `flex-direction` con un binding (`column` en horizontal, `row` en vertical), así que **un `style="flex-direction: …"` estático que pusieras en `<mimi-tabs>` ya no gana**; usa `orientation`, o una clase con `!` si de verdad necesitas otra dirección.

### CLI

- **Ítems de tipo `block`** en el registro, con su carpeta (`aliases.blocks`), sus bases en `.mimi/base/blocks/` y su clave `blocks` en `mimi.json`. Un Block nuevo agrega al resumen cómo enrutarlo.
- **`ng add` excluye `.mimi/` del escaneo de Tailwind** 4.1+ (`@source not "../.mimi";`) y `ng g mimi` avisa si falta (ver «Antes de actualizar»).
- **Con `source(none)`, el `@source` de la carpeta de los Blocks** (ver arriba).
- **Aviso cuando un componente que se actualiza lo usa uno de tus Blocks** (no bloquea nada).
- **Error claro si `aliases.components` o `aliases.blocks` es una ruta absoluta, tiene `..` o sale del proyecto** (antes, `C:\…` creaba una carpeta «C:» dentro del proyecto). No se escribe nada.
- El error de un nombre desconocido dice ahora «no es un componente ni un Block de Mimi».

### Cómo actualizar desde la 0.3.0

1. Instala la CLI nueva: `npm i -D @mimi-ng/cli@0.4.0` (con pnpm, `pnpm add -D @mimi-ng/cli@0.4.0`).
2. Agrega `@source not "../.mimi";` a tu CSS global (ver «Antes de actualizar»), o sigue el aviso de `ng g mimi`.
3. Vuelve a ejecutar `ng g mimi` con los componentes que usas (por ejemplo, `ng g mimi tabs button`): actualiza lo que no modificaste y lo dice («tabs actualizado de 0.3.0 a 0.4.0»).
4. Para los Blocks, `ng g mimi <nombre>` (por ejemplo, `ng g mimi login-01`). La primera vez escribe `aliases.blocks` en tu `mimi.json` y, con `source(none)`, el `@source` de su carpeta.

### Limitaciones conocidas

- **Diseños pendientes:** el error de credenciales de los inicios de sesión, la imagen de `login-02` (sin `imageSrc`, un degradado neutro provisional) y el estado «válido» de un campo (lo escribe `signup-01`) no tienen diseño todavía.
- **`otp-01`:** si tu app responde a dos envíos seguidos con el mismo `status` sin pasar por `loading`, el segundo no se muestra; pon `loading` mientras compruebas el código.
- Documentación solo en español; los Blocks, en inglés.

## 0.3.0 (06/11/2026): entradas avanzadas

### Antes de actualizar

- **Actualiza `@angular/cdk` y `@angular/aria` a la 22.2.4 o superior.** Los componentes que los usan piden ahora `^22.2.4` (antes `^22.2.0`): con la 22.2.3, Combobox y Select lanzan `NG0950: Input "combobox" is required but no value is available yet` cuando se crean y se destruyen antes de la primera detección de cambios. `ng g mimi` no cambia un cdk o un aria que ya tengas instalados (solo te avisa, ver «CLI»), así que actualízalos tú:

  ```sh
  ng update @angular/cdk @angular/aria
  ```

- **Si modificaste tu tema (`components/ui/theme/theme-base.css`)**, `ng g mimi` no lo actualiza (solo avisa) y te faltarán dos cosas de esta versión:
  1. **La regla de `.cdk-visually-hidden`** (es una corrección, ver «Correcciones»). Copia del `theme-base.css` nuevo, que está en `node_modules/@mimi-ng/cli/dist/templates/theme/theme-base.css` después de instalar la CLI (en `.mimi/base/theme/` queda la versión anterior, la que modificaste, para comparar), el bloque `.cdk-visually-hidden { … }` y el de `[dir='rtl'] .cdk-visually-hidden { … }`, fuera de cualquier `@layer`; **o** agrega a tu CSS global, después del tema:

     ```css
     @import '@angular/cdk/a11y-prebuilt.css';
     ```

  2. **Los tokens globales del Grupo 2** (abajo, «Tema»). No es obligatorio: los componentes nuevos funcionan sin ellos, porque cada uno trae su valor de respaldo; cópialos si quieres cambiarlos desde el tema o usar sus clases (`bg-track`, `bg-chip`…).

### Componentes nuevos

Catorce nuevos en el menú de `ng g mimi` (de 22 a 36): los trece de la lista (Date Picker y Date Range son dos) y el calendario suelto (`calendar`). Todos aceptan `class`, exponen su estado con atributos `data-*` y tienen tokens propios (`--mimi-<componente>-*` y su grupo en `provideMimiTheme({ components })`; Date Picker, Date Range y el calendario comparten `date`). Cada uno tiene su página con la tabla «Variables CSS», salvo el calendario, que se documenta en la del Date Picker. Los que tienen textos propios los traen en inglés, con su versión `_ES` (Toggle Group, Input Mask, Input OTP y Progress no tienen). Los controles de formulario funcionan sin adaptadores con Signal Forms (`[formField]`), Reactive Forms y `ngModel` (`FormValueControl`); dentro de `mimi-form-field` reciben la etiqueta y el error todos salvo Toggle Group, que se nombra con `aria-label` (Password, a través de su `input[mimiInput]`).

- **Toggle Group** (`ng g mimi toggle-group`): control segmentado. Simple (como un grupo de radio, con un indicador que se desliza) o `multiple` (botones que se activan); un solo `[(value)]`, `variant="solid"` y teclado con flechas. Usa el `FocusKeyManager` de `@angular/cdk`.
- **Number Input** (`ng g mimi number-input`): campo numérico con − y +, `min`, `max`, `step` y `format` (las opciones de `Intl.NumberFormat`: moneda, decimales, unidad, porcentaje) en el idioma de la app. Lee «1.250,5» en `es-ES`; vacío es `null`.
- **Password** (`ng g mimi password`): envuelve tu `<input mimiInput type="password">` (el valor y el formulario siguen siendo del input) y le agrega el botón de mostrar u ocultar y, con `meter`, el medidor con reglas configurables (`rules`) o tu propia función (`strength`). Usa `@angular/cdk` (anuncia el nivel).
- **Input Mask** (`ng g mimi input-mask`): da formato mientras se escribe (`mask="(000) 000-0000"`); el valor guarda **solo los dígitos**. Con marcador de lo que falta (`ghost`), prefijo fijo e ícono.
- **Input OTP** (`ng g mimi input-otp`): código de un solo uso en casillas, con un solo input real (pegar y el autocompletado del SMS funcionan), `length`, `separatorAfter`, `alphanumeric` y `success`.
- **Tags Input** (`ng g mimi tags-input`): etiquetas como chips, con separadores, pegado de varias, duplicados, `limit`, `normalize` y `validate`. Instala también el chip (ver «Ítems internos»).
- **Slider** (`ng g mimi slider`): un valor o, con `range`, un rango `[desde, hasta]` con dos pulgares que no se cruzan; marcas, burbuja con el valor (`showValue`), `format` y RTL. Usa `@angular/cdk`.
- **Combobox** (`ng g mimi combobox`): campo donde se escribe para filtrar y elegir, simple o `multiple` con chips; crear opciones nuevas (`creatable` y `(create)`), búsqueda en el servidor (`loading` y `(searchChange)`), filtro propio (`filterWith`) y plantilla por opción. Usa `@angular/aria` y `@angular/cdk`, como Select.
- **Date Picker** (`ng g mimi date-picker`) y **Date Range** (`ng g mimi date-range`): fecha o periodo en un calendario dentro de un Popover, con `min`/`max` (en Date Range, `minDate`/`maxDate`), días deshabilitados, atajos en el rango e idioma con `Intl.DateTimeFormat` (`LOCALE_ID` o `locale`, sin registrar datos). **La fecha es una cadena ISO** (`'2026-09-30'`, tipo `MimiDate`), sin problemas de zona horaria; `toMimiDate()` y `fromMimiDate()` convierten de y a `Date`. El calendario también se instala suelto: **`ng g mimi calendar`** (`mimi-calendar`).
- **Progress** (`ng g mimi progress`): barra o círculo (`shape`), determinado o indeterminado (`value` sin definir), con `tone`. Sin dependencias.
- **File Upload** (`ng g mimi file-upload`): zona para elegir o soltar archivos (`accept`, `maxSize`, `maxFiles`; los rechazados salen por `(rejected)`) y una lista de filas (`mimi-file-list`, `mimi-file-item`) para mostrar el estado de la subida que hace tu app. Mimi no sube nada. Usa `@angular/cdk`.
- **Color Picker** (`ng g mimi color-picker`): panel con área de saturación y brillo, tono, paleta (`swatches`), recientes y campo en HEX u OKLCH (`mimi-color-picker`), y el mismo panel en un disparador con Popover (`mimi-color-input`). El valor es siempre hex en minúsculas.

### Ítems internos nuevos

No salen en el menú de `ng g mimi`; los instalan los componentes que los usan:

- **`chip`** (`components/ui/chip/`): el chip de Tags Input y del Combobox múltiple (`mimi-chip`), con sus anuncios (`injectMimiChipAnnouncer`). Usa `@angular/cdk`.
- **`option-list`** (`components/ui/option-list/`): las utilidades de lista del Combobox (filtro sin tildes ni mayúsculas, resaltado `mimi-highlight` y los tipos `MimiListOption` y `MimiListOptionGroup`). Usa `@angular/aria`. **Select no cambia en esta versión:** sigue con su propia lógica de lista (pasarlo a estas utilidades queda para más adelante).

### Tema

- **Tokens globales nuevos** (claro y oscuro, y con su clase de Tailwind): `--mimi-range` (banda del rango de fechas), `--mimi-track`, `--mimi-track-fill` y `--mimi-thumb` (pistas y pulgares), `--mimi-chip` y `--mimi-chip-foreground`, `--mimi-dropzone`, `--mimi-dropzone-active` y `--mimi-dropzone-active-border`, `--mimi-strength-weak`, `--mimi-strength-medium` y `--mimi-strength-strong` (medidor de Password) y `--mimi-selection`.
- **Animaciones nuevas:** `mimi-caret` (cursor de Input OTP), `mimi-bob` (File Upload al arrastrar), `mimi-shake` (Input OTP con error) y `mimi-indet` (Progress indeterminado). Con movimiento reducido, los componentes no las usan (Progress indeterminado late en su lugar).
- **La regla de `.cdk-visually-hidden`** (ver «Correcciones»).
- **Preset:** grupos nuevos en `components` (`toggleGroup`, `progress`, `numberInput`, `password`, `inputMask`, `inputOtp`, `chip`, `tagsInput`, `slider`, `combobox`, `date`, `fileUpload` y `colorPicker`). Date Picker, Date Range y el calendario comparten el grupo `date` (`--mimi-date-*`).
- **Los componentes nuevos funcionan con un tema de la 0.2.0:** todos los tokens globales nuevos se usan con un valor de respaldo, así que no se rompe nada si tu tema no los tiene.

### Rupturas

Mientras Mimi sea `0.x`, una versión menor puede cambiar algo publicado (spec 12). En esta versión, una:

- **Dependencias: `@angular/cdk` y `@angular/aria` pasan de `^22.2.0` a `^22.2.4`** en todos los ítems que los usan, también los publicados en la 0.2.0 (Popover, Tooltip, Dropdown Menu, Context Menu, Select, Dialog, Toast, Tabs, Toolbar y Pagination, los ítems de menú y `utils/overlay`; Confirm, a través de Dialog). **Por qué:** con la 22.2.3, Combobox y Select lanzan `NG0950` al destruirse antes de su primera detección de cambios (arreglado en aria 22.2.4). **Qué hacer:** `ng update @angular/cdk @angular/aria` (ver «Antes de actualizar»). Si ya tienes la 22.2.4 o posterior, no cambia nada.

### Cambios en componentes de la 0.2.0

Sin cambios de API. `ng g mimi` los actualiza si no modificaste sus archivos.

- **Paneles dentro de la pantalla en móvil** (`utils/overlay`, lo usan Popover, Tooltip, Dropdown Menu, Context Menu y Select). En una pantalla de 360px, algunos menús se salían por un costado. Ahora, si la alineación pedida no cabe, el panel prueba las otras dos alineaciones del mismo lado antes de cambiar de lado, y queda a 8px del borde. Select prueba también las tres alineaciones arriba y abajo (antes, dos posiciones).
- **Popover: al abrir, el foco va al elemento con `autofocus` del panel** si lo hay (así el calendario enfoca el día elegido); si no, al primer elemento enfocable, como antes. Si tu contenido tiene un `autofocus`, ahora el foco empieza ahí.

### CLI

- **`ng g mimi` avisa si tu `@angular/cdk` o tu `@angular/aria` son anteriores a la 22.2.4** (instalados o declarados en un rango que no puede llegar a ella) y te da el `ng update`. Solo avisa: no cambia las versiones de tu proyecto.
- **`--overwrite` reemplaza también con la misma versión.** Antes, con la misma versión de la CLI, un archivo distinto de la plantilla se tomaba como «al día» y no se reemplazaba.

### Correcciones

- **El texto del anuncio para lectores de pantalla se veía al final de la página** (afecta a la 0.2.0). Pagination («Página 4 de 12») y Toast (su texto) anuncian con el `LiveAnnouncer` del CDK, que crea un elemento con la clase `cdk-visually-hidden` pero no carga el CSS que lo oculta (el CDK solo lo carga al abrir un Dialog o una trampa de foco). Sin haber abierto antes un Dialog, el texto quedaba a la vista al final del `body`. El tema trae ahora esa regla, así que lo arregla cualquier `ng g mimi` si no modificaste el tema; **si lo modificaste**, copia la regla o importa `@angular/cdk/a11y-prebuilt.css` (ver «Antes de actualizar»). Los componentes nuevos que anuncian (Password, File Upload, Tags Input y Combobox múltiple) ya lo usan.

### Cómo actualizar desde la 0.2.0

1. Actualiza cdk y aria: `ng update @angular/cdk @angular/aria` (si tienes una versión anterior a la 22.2.4).
2. Instala la CLI nueva: `npm i -D @mimi-ng/cli@0.3.0` (con pnpm, `pnpm add -D @mimi-ng/cli@0.3.0`).
3. Vuelve a ejecutar `ng g mimi` con los componentes que usas (por ejemplo, `ng g mimi button select pagination toast`). Actualiza esos componentes, sus utilidades y el tema, y lo dice: «pagination actualizado de 0.2.0 a 0.3.0». Lo que modificaste no se toca (todo o nada por componente, como en la 0.2.0): el aviso dice qué no se actualizó, y `--overwrite` lo reemplaza (guarda antes tus cambios para aplicarlos de nuevo; `.mimi/base/` tiene la versión que modificaste, para comparar).
4. Si modificaste el tema, copia a mano lo de «Antes de actualizar».
5. Para los componentes nuevos, `ng g mimi <nombre>` (por ejemplo, `ng g mimi combobox date-picker`).

### Limitaciones conocidas

- **Paneles altos en pantallas chicas:** el calendario, el Date Range con atajos y el Color Picker en su disparador miden unos 360–372px; con el disparador en el medio de una pantalla de 360 × 780, no caben ni arriba ni abajo y pueden quedar unos píxeles fuera del margen. En móvil se usan los mismos paneles que en escritorio (sin hoja inferior ni panel modal en esta versión).
- **Date Picker y Date Range:** la fecha se elige en el calendario; todavía no se puede escribir a mano.
- Documentación solo en español.

## 0.2.0 (21/10/2026): overlays y navegación

### Componentes nuevos

- **Popover** (`ng g mimi popover`): panel flotante junto a un botón, con flecha, flip si no cabe, `[(open)]`, Escape y clic fuera, y el foco de vuelta al botón. El panel se nombra con su título (`mimiPopoverTitle`) o con `aria-label` en `<mimi-popover>`. Usa `@angular/cdk` por dentro: si tu proyecto no lo tiene, `ng g mimi popover` lo instala en la versión de tu `@angular/core` y agrega `@import "@angular/cdk/overlay-prebuilt.css";` a tu CSS global.
- **Tooltip** (`ng g mimi tooltip`): `mimiTooltip="Texto"` en cualquier elemento. Se abre con el puntero o con el teclado después de un retraso (`--mimi-tooltip-delay`, 300 ms), se cierra con Escape sin mover el foco, y en una fila de botones los siguientes abren sin esperar. Si su texto ya está en el nombre del elemento (`aria-label` o `aria-labelledby`), el lector no lo repite. En pantallas táctiles no se muestra. Usa `@angular/cdk`, igual que Popover.
- **Dropdown Menu** (`ng g mimi dropdown-menu`): menú desplegable desde un botón, con ítems con ícono y atajo, acciones destructivas (`tone="danger"`; sin `tone`, el color normal), checkbox (`[(checked)]`), grupo radio (`[(value)]`), etiquetas, separadores y submenús. Se maneja con el teclado como pide el patrón de menú: flechas, Inicio y Fin, búsqueda por letra, Enter, Espacio, → y ←, y Escape. Usa `@angular/aria` y `@angular/cdk` por dentro: `ng g mimi dropdown-menu` instala `@angular/aria` en la versión exacta de tu `@angular/cdk` (o los dos en la de tu `@angular/core`) y agrega los estilos del CDK a tu CSS global.
- **Context Menu** (`ng g mimi context-menu`): menú con el clic derecho, en el punto del puntero, con los mismos ítems que el Dropdown Menu. Un solo menú sirve para todas las filas de una lista o una tabla (`[mimiContextMenuTriggerData]` llega al contenido como `let-fila`). Se abre también con Shift+F10 o la tecla de menú, y con la pulsación larga en Android. Con `disabled`, el clic derecho muestra el menú del navegador. Necesita un nombre: `aria-label` en `<mimi-context-menu>`. Los ítems de los dos menús se instalan en `components/ui/menu/`; `ng g mimi context-menu` no instala el Dropdown Menu.
- **Select** (`ng g mimi select`): lista desplegable de una opción, con el alto de Input y Button. Las opciones son datos (`[options]`, con grupos, opciones deshabilitadas y un texto de ayuda), y trae buscador dentro del panel (`search`, sin tildes ni mayúsculas, con contador y resaltado), botón de limpiar (`clearable`), estado de carga (`loading`, con `(searchChange)` para buscar en el servidor) y plantilla propia para cada opción. Funciona sin adaptadores con Signal Forms, Reactive Forms y `ngModel`, y dentro de `mimi-form-field` muestra la etiqueta y el error solo. Se maneja con el teclado como pide el patrón combobox: flechas, Inicio y Fin, búsqueda por letra, Enter, Espacio, Alt+↓, Alt+↑ y Escape. `class` va al disparador y `panelClass` al panel; `side` y `align` (como en Popover) eligen dónde abre el panel, y `matchWidth` si mide lo mismo que el disparador. Los textos propios están en inglés; `provideMimiSelectText(MIMI_SELECT_TEXT_ES)` los pone en español. Usa `@angular/aria` y `@angular/cdk` por dentro, como los menús.
- **Dialog** (`ng g mimi dialog`): ventana modal centrada, con X siempre visible. Se usa en la plantilla (`<mimi-dialog [(open)]>` con un botón y un `ng-template`) o desde el código (`MimiDialogService.open(Componente, { data })`, que devuelve una referencia con `close(resultado)` y `afterClosed()`). Trae encabezado, título, descripción, cuerpo, pie y `mimiDialogClose`. El foco queda dentro y vuelve al botón al cerrar (también si se abrió desde un ítem de menú: vuelve al botón del menú), la página de detrás no se desplaza ni se lee (con dos diálogos, tampoco el de abajo), y el contenido largo tiene scroll interno. Escape y el clic en el fondo se desactivan por separado (`closeOnEscape`, `closeOnBackdropClick`) o juntos (`disableClose`). Textos (la X) con `provideMimiDialogText(MIMI_DIALOG_TEXT_ES)`. Usa `@angular/cdk` por dentro.
- **Confirm** (`ng g mimi confirm`): pide confirmación desde el código. `injectMimiConfirm()` (al declarar la propiedad) devuelve `confirm({ title, description, confirmText, cancelText, tone, icon })`, una promesa con `true` o `false`. `tone`: `primary` o `danger` (el foco empieza en Cancelar con `danger` y en Confirmar con `primary`). Se abre como `alertdialog` sin X; Escape responde `false` y el clic en el fondo no cierra. Usa Dialog por dentro; los textos, con `provideMimiConfirmText(MIMI_CONFIRM_TEXT_ES)`.
- **Toast** (`ng g mimi toast`): avisos desde el código con `injectMimiToast()`: `toast()` (sin tono), `success`, `info`, `warning`, `error` (tono `danger`), `promise` (cargando y después el resultado) y `dismiss`. Variantes `outline` y `solid`, con acción opcional. No hay que poner ningún `<Toaster>`: la pila se crea sola. `provideMimiToast({ position, duration, hotkey })` para la posición (seis) y la duración. Accesible: los lee el lector de pantalla (los de error, con prioridad), F8 lleva el foco a la pila y Escape lo devuelve, el tiempo se detiene con el puntero, el foco o la pestaña oculta, y los que tienen acción no se cierran solos. Textos con `provideMimiToastText(MIMI_TOAST_TEXT_ES)`. Usa `@angular/cdk`.
- **Tabs** (`ng g mimi tabs`): pestañas subrayadas o en píldora (`variant`), con un indicador que se desliza a la elegida. `<mimi-tabs [(value)]>` con cada pestaña en `<ng-template mimiTab="valor" label>`, contador (`[count]`), deshabilitadas (se enfocan pero no se eligen) y etiquetas con ícono (`mimiTabLabel`). El panel se crea al elegirse (`preserveContent` lo conserva). `class` va a la fila de pestañas y `panelClass` a los paneles. Flechas, Inicio y Fin. Usa `@angular/aria` por dentro (la CLI agrega también `@angular/cdk`).
- **Toolbar** (`ng g mimi toolbar`): píldora translúcida con botones de herramienta, horizontal o vertical. Los botones son tuyos: `<button mimiToolbarItem="valor" kind="tool | toggle | action">`, con `[(value)]` para la herramienta activa (el disco), `[(pressed)]` para los interruptores y `(activate)` para todos; separadores (`mimi-toolbar-separator`) y contador (`mimiToolbarCount`). Una sola parada de Tab y flechas según la orientación; un `mimiTooltip` puede ir en el mismo botón. Usa el `FocusKeyManager` de `@angular/cdk` (no `@angular/aria`).
- **Pagination** (`ng g mimi pagination`): píldora compacta `← página / total →`, con el número de página que se puede escribir y, opcional, los registros por página (`pageSizeOptions`). `[(page)]` desde 1, `[(pageSize)]`, `total` (registros) y `(paginate)` una vez por acción. Anuncia «Página 3 de 12» y, en la primera y la última página, ← y → siguen enfocables. El selector de registros (un Select) se carga con `@defer` solo si lo usas. Tamaños `sm` (por defecto) y `default`; `variant="floating"` para la sombra flotante. Textos con `provideMimiPaginationText(MIMI_PAGINATION_TEXT_ES)`.

### Cambios

- **Cómo actualizar desde la 0.1.x:** instala la CLI nueva (`npm i -D @mimi-ng/cli@0.2.0` o `pnpm add -D @mimi-ng/cli@0.2.0`) y vuelve a ejecutar `ng g mimi` con los componentes que usas (por ejemplo, `ng g mimi button input card`).
  - **`ng g mimi` actualiza también el tema** (`components/ui/theme/`) y las utilidades que copió `ng add`, si no los modificaste: los componentes de la 0.2.0 usan tokens nuevos, y con el tema de la 0.1.x algunos estilos no se generaban. Si modificaste el tema, no se toca y un aviso te explica cómo combinarlo.
  - **Todo o nada por componente:** si modificaste un archivo de un componente de la 0.1.x, no se actualiza ninguno de sus archivos ni los componentes que lo necesitan (Confirm usa Button), para no mezclar versiones. El aviso dice cuál no se actualizó y por qué, y ofrece `--overwrite` o combinarlo a mano con `.mimi/base/`. «actualizado» solo aparece cuando se actualizó el componente entero.
- `init` escribe `"style": "mimi"` en `mimi.json`; `"vivid"` se sigue aceptando.
- **`@angular/cdk` y `@angular/aria` desde la 22.2.** Los componentes que los usan piden `^22.2.0`. Si tu proyecto ya tiene `@angular/cdk` 22.0 o 22.1, `ng g mimi` no lo cambia: actualízalo con `ng update @angular/cdk` (y `@angular/aria`, en la misma versión).
- **Avisos en modo desarrollo** con un solo formato: «[Mimi] Componente: …». El único de la 0.1.x cambia de «[mimi] Se ignora --mimi-…» a «[Mimi] Theme: se ignora --mimi-…»; si lo filtrabas en la consola, ajusta el filtro.
- `ng g mimi` agrega al CSS global los `@import` que necesita un componente (por ahora, los estilos del overlay del CDK para Popover, Tooltip, los menús, Select, Dialog, Confirm y Pagination), una sola vez y después del tema.
- **Button y Badge: variante y tono separados.** `variant` es cómo se ve (Button: `solid`, `soft`, `outline`, `ghost`, `link`; Badge: `solid`, `soft`, `outline`) y `tone` de qué color (`primary`, `secondary`, `success`, `warning`, `info`, `danger`). Sin `tone`, `outline` y `ghost` son neutros, como en la 0.1.0. Los atajos de la 0.1.0 siguen funcionando hasta la 1.0: `variant="default"`, `"secondary"` y `"destructive"` (= `solid` + `danger`). Los tipos `ButtonVariant` y `BadgeVariant` también los siguen aceptando (marcados `@deprecated`), así que tu código tipado con `'destructive'` compila; `ButtonStyleVariant` y `BadgeStyleVariant` son las variantes sin los atajos.
- **`data-variant` y `data-tone` muestran los valores resueltos** (puede afectar tu CSS): `variant="destructive"` produce `data-variant="solid" data-tone="danger"`. Si tienes estilos sobre `[data-variant="destructive"]`, cámbialos a `[data-tone="danger"]`; sobre `[data-variant="default"]`, a `[data-variant="solid"][data-tone="primary"]`.
- **Tema: tonos y tokens nuevos.** Tonos `success`, `warning` e `info` (con fondo suave, hover, anillo y sombra de color), `--mimi-glow`, superficies para los componentes nuevos (`tooltip`, `glass`, `overlay-blur`, `shadow-popover`) y tokens compartidos (foco, deshabilitado, íconos). `--mimi-destructive-ring` es ahora el anillo de destructive; **`--mimi-destructive-soft` (y `ring-destructive-soft`) sigue como alias hasta la 1.0**, cuando pasará a ser el fondo suave: cambia `ring-destructive-soft` por `ring-destructive-ring` en tu código. **Si cambiaste el valor de `--mimi-destructive-soft`** en tu CSS, cámbialo en `--mimi-destructive-ring`: el alias sirve para leerlo, pero los componentes ya usan `--mimi-destructive-ring` y no verán tu valor. Variable nueva `--mimi-input-hover` (y la clase `border-input-hover`). Grupo nuevo `effects` en el preset (`overlayBlur`, `glassBlur`). **Valores que cambian** (para seguir el diseño): `--mimi-overlay` pasa de `oklch(0 0 0 / 50%)` a `oklch(0.145 0 0 / 0.38)` en claro y `oklch(0 0 0 / 0.6)` en oscuro, y `--mimi-popover` en oscuro de `oklch(0.175 0 0)` a `oklch(0.205 0 0)`; si usas `bg-overlay` o `bg-popover` en tu código, se verá un poco distinto.
- **Tokens propios** en Avatar, Switch, Checkbox, FormField, Separator, Skeleton, Badge y Textarea (que antes usaba los de Input; los nuevos caen en los de Input, así que no cambia nada si ya personalizaste Input). Tokens nuevos también en los que ya los tenían: Button (`gap`, `pressScale`), Card (`padding`, uno para las tres zonas) e Input (`px`), y los colores de Card, Input y Button (`--mimi-card-bg`, `--mimi-input-border`…) en el CSS. Cada página tiene su tabla «Variables CSS». Nombres de la 0.1.0 que siguen funcionando hasta la 1.0, con un aviso en modo desarrollo: `components.button.paddingX` y `components.input.paddingX` → `px`; `components.input.placeholderColor` → `--mimi-input-placeholder` en el CSS; `radii.badge` → `components.badge.radius`.

### Correcciones

- **`ng g mimi` actualizaba a medias un componente modificado.** Con un archivo cambiado por ti (por ejemplo, `button.ts`), actualizaba los demás archivos del componente, omitía el tuyo y decía «actualizado»: el proyecto podía dejar de compilar. Ahora es todo o nada (ver «Cambios»).
- **Button borraba el `aria-disabled`, el `tabindex` y el `aria-busy` del usuario.** En `<button mimiBtn aria-disabled="true">` (un botón deshabilitado que sigue enfocable) o con `[attr.tabindex]`, Button quitaba el atributo, porque lo manejaba siempre aunque no lo necesitara. Ahora solo los escribe cuando hacen falta (`aria-disabled` y `tabindex="-1"` en un `<a mimiBtn>` deshabilitado, `aria-busy` mientras carga) y después devuelve el valor que había. `disabled` y `<a mimiBtn>` siguen igual. Si no modificaste `button.ts`, `ng g mimi button` lo actualiza (sin `--overwrite`, que reemplazaría también los archivos que sí cambiaste).
- **Accesibilidad: contraste del hover de los botones sólidos en modo claro.** En `success`, `info` y `danger` (`destructive`) el texto es blanco y el hover aclaraba el fondo hasta unos 3,8:1, por debajo de AA (4,5:1). Ahora el hover se aleja del color del texto: oscurece el fondo un 12 % (5,8:1). Cambia `--mimi-destructive-hover`, que ya fallaba en la 0.1.0 (`variant="destructive"` de Button), y los nuevos `--mimi-success-hover` e `--mimi-info-hover`. En modo oscuro no cambia nada.

### Preguntas frecuentes

- **¿Por qué ahora se instalan `@angular/aria` y `@angular/cdk`?** Los componentes nuevos necesitan teclado, foco y posición de paneles que son muy difíciles de hacer bien a mano. Mimi usa por dentro estos dos paquetes oficiales del equipo de Angular: `@angular/cdk` en Popover, Tooltip, Dialog, Confirm, Toast y Toolbar, y además `@angular/aria` en Select, Dropdown Menu, Context Menu, Tabs y Pagination (por su selector de registros, que es un Select). Solo llegan con los componentes que los usan, `ng g mimi` los instala en la versión correcta (aria en la exacta de tu cdk), nunca aparecen en la API de Mimi y sus correcciones te llegan con `ng update`. Los componentes de la 0.1.0 no los usan. Más en [Fundamentos](https://ng.mimiworks.dev/docs/foundations).

## 0.1.1: corrección

### Correcciones

- **`ng add @mimi-ng/cli --icons=false` fallaba** con "Data path "/icons" must be boolean". Antes de instalar el paquete, `ng add` no conoce su esquema y pasa `--icons=false` (y `--icons=true`) como texto. El esquema de `ng-add` ahora acepta también `"true"` y `"false"`, y los convierte antes de configurar el proyecto. `--icons`, `--no-icons` y la pregunta interactiva siguen igual.

## 0.1.0 (30/09/2026): vista previa

Primera versión publicada en npm.

### Componentes

Once componentes para Angular 22 o superior y Tailwind CSS 4, standalone, `OnPush` y sin Zone.js. Todos aceptan `class` (se mezcla con `cn()`) y exponen su estado con atributos `data-*`.

- **Avatar**: imagen con un respaldo (por ejemplo, iniciales) que se ve mientras carga o si falla.
- **Badge**: etiquetas con variantes.
- **Button**: `button[mimiBtn]` y `a[mimiBtn]`, con variantes y tamaños.
- **Card**: tarjeta con encabezado, título, descripción, contenido y pie.
- **Checkbox** y **Switch**: controles propios con `FormCheckboxControl` (Signal Forms, Reactive Forms y `ngModel`).
- **FormField**: etiqueta y errores automáticos a partir de los validadores (`MimiFormError`), con mensajes en inglés por defecto y en español con `provideMimiErrorMessages(MIMI_ERROR_MESSAGES_ES)`.
- **Input** y **Textarea**: directivas sobre los elementos nativos (`input[mimiInput]`, `textarea[mimiTextarea]`), compatibles con `[formField]`, `formControlName` y `[(ngModel)]`.
- **Separator** y **Skeleton**.

Tema: variables CSS `--mimi-*` expuestas a Tailwind 4 con `@theme inline` (`theme-base.css`), modo claro y oscuro, estilo Vivid, y preset tipado opcional con `provideMimiTheme()`. Íconos internos en SVG con los trazos de Lucide, sin dependencias.

### CLI (`@mimi-ng/cli`)

- **`ng add @mimi-ng/cli`**: verifica Angular 22+ y Tailwind 4 sin tocar nada si falta algo; después importa el tema en el CSS global, agrega el alias `@/components/ui/*` al tsconfig (conserva comentarios), registra la colección en `schematicCollections`, instala `clsx`, `tailwind-merge` y `class-variance-authority` con el gestor de paquetes del proyecto, y crea `mimi.json` y `.mimi/`. Opciones: `--icons` (instala `@lucide/angular`), `--project` y `--overwrite`.
- **`ng g mimi <nombre>`**: copia uno o varios componentes con sus dependencias (`ng g mimi button input card`); sin nombres muestra un menú. Sugiere el nombre parecido si hay un error de tipeo. Forma larga: `ng g @mimi-ng/cli:ui <nombre>`, para cuando Mimi no está en `schematicCollections`.
- **Tus cambios se respetan:** `.mimi/base/` guarda la copia original de cada archivo y `.mimi/manifest.json` su versión. Los componentes que modificaste se omiten con un aviso (`--overwrite` los reemplaza); los que no tocaste se actualizan con una versión nueva de la CLI. El formato que les dé tu Prettier no cuenta como modificación.

### Limitaciones conocidas

- Una sola configuración de Mimi por workspace (`mimi.json` y `.mimi/` en la raíz).
- `ng add @mimi-ng/cli --icons=false` falla ("Data path "/icons" must be boolean"): `ng add` pasa el valor como texto. Sin `--icons` el resultado es el mismo (no instala íconos; en una terminal interactiva, lo pregunta).
- Con pnpm 10 o superior, los scripts de instalación de las dependencias de Angular pueden quedar bloqueados (`ERR_PNPM_IGNORED_BUILDS`); se aprueban con `pnpm approve-builds`. Con pnpm 12, en las primeras horas tras publicar una versión, pnpm puede agregar una excepción `minimumReleaseAgeExclude` en un `pnpm-workspace.yaml` del proyecto.
- `mimi update` (combinar tus cambios con la versión nueva) todavía no existe: llegará en una versión futura.
- Documentación solo en español.
- Select y Dialog llegarán en una versión próxima.
