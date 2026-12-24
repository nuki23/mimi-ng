# Ajustes de la 0.10.1 — 24/12/2026

Rama `auto/ajustes-0.10.1-2026-12-24`, desde `main` en `322bd766` (la 0.10.0). Modo autónomo, un commit por tarea y **un solo push al terminar** (A5). El diseño es la sección «Ajustes 0.10.1» de `docs/diseno/estilo-mimi/DISENO.md`. No se publica nada.

**Bundle de partida (0.10.0):** JS inicial 307,77 kB crudo / 99,50 kB gzip; CSS global 179,29 kB crudo / 25,95 kB gzip.

**Capturas:** `C:\t\capturas\2026-12-24\ajustes\`.

## T0. Espacio en el CSS global

**Plan breve:** medir qué pesa, y pasar a `components.css` lo que la primera pantalla no usa.

| Criterio                             | Estado | Evidencia                                                                                                                                                                                                                                                           |
| ------------------------------------ | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| CSS global por debajo de 170 kB      | Hecho  | 149,76 kB crudo / 23,17 kB gzip (−29,5 / −2,8)                                                                                                                                                                                                                      |
| Nada cambia de aspecto               | Hecho  | El sitio de la 0.10.0 frente al nuevo, en claro y oscuro: 92 vistas de portada, estados, tamaños, guías y páginas de campos, 0 distintas. Los 9 Blocks a 1280 y 390 px: como mucho 50 píxeles con 4 niveles de diferencia, menos que el sitio viejo contra sí mismo |
| La red lenta no deja ver sin estilos | Hecho  | `header-styles.spec.ts`; las dos tarjetas de la portada esperan a la hoja (`injectComponentsStyled`) en su hueco de siempre                                                                                                                                         |

- **Salen del CSS global:** Input, Select, Form Field, Option List, Toggle Group, `utils/field-styles.ts`, el panel de «Uso» y la tarjeta de los ejemplos. Las páginas de los Blocks piden ahora `components.css` (su vista previa usa Toggle Group).
- **Toast se queda.** Lo saqué y el aviso salió con ancho 0: se monta en el `body`, y una regla de `@scope` no alcanza a la raíz de su ámbito. Lo cubre una prueba nueva en `home.spec.ts`.
- **Bundle:** JS inicial 307,79 / 99,50 kB (+0,02 / 0); CSS global 149,76 / 23,17 kB. `components.css` pasa de 246,00 a 265,17 kB y `blocks.css` de 247,63 a 265,35 kB (las dos son diferidas).
- **Alerta:** con todos los procesos en paralelo, 9 pruebas de Playwright agotaron el tiempo al cargar la página; con `--workers=2` pasan las 9. Desde aquí se corren con dos.

## T1. La luz se ve moverse

**Plan breve:** el tamaño del foco, en variables de `mimi-light` que cada pieza cambia; los porcentajes del diseño; y una prueba que mide el color de los dos bordes.

| Criterio                                    | Estado | Evidencia                                                                                                                                                                                                                                                    |
| ------------------------------------------- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Botones 70 y 62 px; campos 100 y 90         | Hecho  | `mimi-light` (`theme-base.css`): `--mimi-light-spot` y `--mimi-light-spot-edge`, con el color al 15 % y al 60 % y el final en el 90 % del radio                                                                                                              |
| Tarjetas, 150 y 120 como antes              | Hecho  | `card.ts`, sin exportación nueva (la API está congelada). El final del borde pasa del 72 al 70 % (una sola variable para los dos)                                                                                                                            |
| No se copia la utilidad                     | Hecho  | `shared-effects.spec.ts`, sin cambios                                                                                                                                                                                                                        |
| El borde lejano conserva su color de reposo | Hecho  | `mimi-style.spec.ts`, «se mueve», en un botón de contorno, uno suave, un campo y un Select: el lado del puntero cambia más de 40 niveles y el otro menos de 20; al mover el puntero, al revés. **Falla con la 0.10.0** (137, 141, 78 y 35 en el lado lejano) |

- **La causa de fondo era otra:** además del foco grande, el borde de hover (`--mimi-rim-hover`) pintaba la pieza entera de violeta. Mientras la luz está encendida, el borde se queda en su color de reposo; sin luz (movimiento reducido o fuerza 0), el hover sigue como antes.
- **Efecto para quien cambió `--mimi-rim-hover` o `--mimi-input-hover`:** con la luz encendida no se ve ese color. Va en el CHANGELOG.
- **Corregido de paso:** en un `<input>` encendido, el borde se pintaba dos veces (la clase de hover le ganaba a `transparent`).
- **Los grupos** (Toggle Group, Tabs y Pagination) llevan el foco de los campos.
- **Bundle:** JS inicial 307,79 / 99,49 kB; CSS global 151,43 / 23,46 kB (+1,67 / +0,29).

## T2. El brillo de los botones sólidos

**Plan breve:** una utilidad del tema, `mimi-light-solid`, con la banda blanca y su máscara; el borde un 10 % más claro que el botón; y el contraste medido en el navegador, no calculado.

| Criterio                                          | Estado | Evidencia                                                                                                                                                                |
| ------------------------------------------------- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Banda pegada al borde que sigue al puntero        | Hecho  | `inset 0 0 8px 1px` blanca al 68 %, con máscara de 64 px (transparente en el 92 %). `mimi-style.spec.ts`: se ve junto al puntero y no en el otro lado                    |
| Luz encima del borde, sin contorno más oscuro     | Hecho  | 1 px blanco al 75 %, foco de 64 px. En reposo, el color del botón con un 10 % de blanco y sin raya arriba. `contrast.spec.ts`: el borde nunca es más oscuro que el fondo |
| Texto ≥ 4,5:1 en 3 tamaños, 5 colores y dos modos | Hecho  | `mimi-style.spec.ts`, con el puntero arriba, abajo, al centro y a los lados. **Mínimo, 4,53:1.** En `sm` la banda no toca el texto: no hizo falta estrecharla            |
| Botones de solo ícono ≥ 3:1                       | Hecho  | La misma prueba. Mínimo, 4,59:1                                                                                                                                          |

**Contraste mínimo del texto, con la luz encendida (claro / oscuro):**

| Color     | sm          | md          | lg          | Solo ícono  |
| --------- | ----------- | ----------- | ----------- | ----------- |
| `primary` | 4,94 / 4,66 | 5,08 / 4,80 | 5,08 / 4,80 | 5,08 / 4,80 |
| `success` | 4,53 / 4,73 | 4,66 / 4,87 | 4,66 / 4,87 | 4,66 / 4,87 |
| `warning` | 4,55 / 4,55 | 4,68 / 4,68 | 4,68 / 4,68 | 4,68 / 4,68 |
| `info`    | 4,72 / 4,72 | 4,83 / 4,83 | 4,83 / 4,83 | 4,83 / 4,83 |
| `danger`  | 4,73 / 4,53 | 4,80 / 4,59 | 4,80 / 4,59 | 4,80 / 4,59 |

- **Capturas:** `t2-boton-solid-*` y `t2-boton-outline-*` (0, en reposo; 1 y 2, con el puntero a la izquierda y a la derecha).
- **También cambia:** la píldora del Toggle Group sólido, que usa la misma sombra, pierde la raya de luz de arriba.
- **Corregido en T3:** al pasar a píldora, en `sm` la banda sí llegaba al texto (4,45:1). Ahí mide 6 px en vez de 8 (`--mimi-glow-band`) y vuelve a pasar de 4,5:1.

## T3. Píldora y simetría

**Plan breve:** los dos números del radio en el tema; una utilidad para los paneles con filas; el relleno de los lados por tamaño; y una prueba que mide las dos curvas en el navegador.

| Criterio                                             | Estado | Evidencia                                                                                                                                                                                                                                                                         |
| ---------------------------------------------------- | ------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Botones y campos, la mitad del alto (17 / 22 / 25)   | Hecho  | `--mimi-button-radius-ratio: 0.5` y `-max: 1.6` en `theme-base.css`; `mimi-style.spec.ts`, «el mismo alto y el mismo radio»                                                                                                                                                       |
| Lo de varias líneas conserva el radio de una         | Hecho  | El radio sale del alto del tamaño, no del real. La misma prueba estira un Textarea a 200 px y sigue en 17 / 22 / 25                                                                                                                                                               |
| Fuera = dentro + relleno + borde, con 1 px de margen | Hecho  | `symmetry.spec.ts`, en tres medidas: Toggle Group, Tabs, Pagination, Input Group, Number Input, Password, Select, Combobox, Dropdown Menu, Command y Tree. **Con el código anterior fallan 8 de las 11**                                                                          |
| Las opciones de las listas, también píldora          | Hecho  | 17 / 20 / 23. Para que cuadre en `lg`, el alto de las opciones de Select y Combobox ya sigue aquí al tamaño (el resto de las listas, en T4)                                                                                                                                       |
| Tarjetas, diálogos y paneles sin filas, 26 px        | Hecho  | `--mimi-radius-card` = 1,625 × el radio; Popover usa `--mimi-radius-table`, que vale lo mismo                                                                                                                                                                                     |
| Relleno lateral de 14 / 18 / 22 en campos y listas   | Hecho  | `--mimi-input-px-s`, `--mimi-input-pe-s` y `--mimi-list-px`, por tamaño. Quien cambió `--mimi-input-px` conserva su valor en los tres                                                                                                                                             |
| «Simple» no cambia                                   | Hecho  | Los dos números siguen en `initial` y los rellenos nuevos, en su valor de la 0.10.0 (`simple.ts`). Capturas de la 0.10.0 frente a las de ahora: 155 vistas de 25 páginas y `/docs/states`, 0 distintas; 33 con las listas y los paneles abiertos en los tres tamaños, 0 distintas |

**Radios medidos en el navegador, en px (caja / pieza / separación):**

| Pieza                                                              | `sm`        | `md`        | `lg`        |
| ------------------------------------------------------------------ | ----------- | ----------- | ----------- |
| Button, Input, Select, Textarea y los demás campos                 | 17          | 22          | 25          |
| Toggle Group, Tabs en píldora, Pagination                          | 17 / 12 / 5 | 22 / 17 / 5 | 25 / 20 / 5 |
| Input Group, Number Input, Password                                | 17 / 12 / 5 | 22 / 17 / 5 | 25 / 20 / 5 |
| Paneles de Select, Combobox, menús y Command                       | 24 / 17 / 7 | 27 / 20 / 7 | 30 / 23 / 7 |
| Tree                                                               | 21 / 14 / 7 | 23 / 16 / 7 | 25 / 18 / 7 |
| Card, Dialog, Popover sin filas, caja de Data Table y de Accordion | 26          | 26          | 26          |

- **Con un `--mimi-radius` más pequeño** queda menos redondo: con 12 px, `md` y `lg` se quedan en 19,2 px; con 8 px, en 12,8; con 0, esquinas rectas. Va en el CHANGELOG con la forma de volver a lo anterior.
- **Command y Tree** no tienen diseño nuevo; solo reciben la regla general (filas en píldora y su caja en paralelo).
- **Piezas pequeñas revisadas, sin cambiar** (propuesta para el usuario): Badge ya es píldora. Checkbox (8 px en 22) está bien: más redonda parece un Radio. **Chip** (10 px en 26) se ve más cuadrado que un botón: propongo píldora. **Tooltip** (8 px): propongo 12. **Las teclas** de Command (5 px en 20): propongo 7.
- **Un umbral de una prueba baja:** en «se mueve», el borde junto al puntero cambia ahora 40 niveles en un Select (antes, más de 40), porque a 8 px del lado empieza la curva y el punto medido queda más lejos de la luz. El mínimo pasa de 40 a 35; el del lado lejano sigue en menos de 20.
- **Portada:** el texto «unas 350 variables más» pasa a 380, que es lo que tiene ahora el tema (lo comprueba su prueba).
- **Bundle:** JS inicial 307,94 / 99,38 kB (+0,15 / −0,11: la ruta de la página interna de medidas); CSS global 153,06 / 23,70 kB (+1,64 / +0,24).

**Edición por script** (excepción de `CLAUDE.md`: el mismo cambio en diez archivos). Cambia `var(--mimi-input-px,0.75rem)` por `var(--mimi-input-px-s,var(--mimi-input-px,0.75rem))` en `color-picker/color-picker.ts`, `combobox/combobox.ts`, `date-picker/date-picker.ts`, `input/input.variants.ts`, `input-group/input-group.ts`, `input-mask/input-mask.ts`, `password/password.ts`, `select/select.ts`, `textarea/textarea.variants.ts` y `time-picker/time-picker.ts`. `git diff --stat` antes de Prettier: 10 archivos, 19 inserciones y 16 eliminaciones; después: 10 archivos, 16 y 16 (Combobox y Select, 8 líneas cada uno porque ya tenían ediciones a mano; los demás, 2). El texto completo:

```js
// El mismo cambio en los diez campos: el relleno lateral sale de la escala por tamaño.
import { readFileSync, writeFileSync } from 'node:fs';
const base = 'C:/Dev/mimi-ng/packages/ui-core/src/lib/components/';
const files = [
  'color-picker/color-picker.ts',
  'combobox/combobox.ts',
  'date-picker/date-picker.ts',
  'input/input.variants.ts',
  'input-group/input-group.ts',
  'input-mask/input-mask.ts',
  'password/password.ts',
  'select/select.ts',
  'textarea/textarea.variants.ts',
  'time-picker/time-picker.ts',
];
const from = 'var(--mimi-input-px,0.75rem)';
const to = 'var(--mimi-input-px-s,var(--mimi-input-px,0.75rem))';
const next = files.map((file) => {
  const text = readFileSync(base + file, 'utf8');
  const count = text.split(from).length - 1;
  if (count !== 1) throw new Error(`${file}: ${count} coincidencias, se esperaba 1`);
  return [file, text.replace(from, () => to)];
});
for (const [file, text] of next) writeFileSync(base + file, text);
console.log(`${next.length} archivos`);
```

## T3b. El mismo alto, uno al lado del otro

**Plan breve:** medir todo en una página interna (`/preview/sizes`); que los grupos saquen su alto del de un campo, con tres variables internas; y una prueba que compare alto, arriba y centro del texto.

| Criterio                                                 | Estado | Evidencia                                                                                                                                                                                                                 |
| -------------------------------------------------------- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 34 / 44 / 50 px por fuera en las 23 piezas de la fila    | Hecho  | `same-height.spec.ts`: alto y parte de arriba con 0,5 px de margen; el texto, a menos de 1 px del centro                                                                                                                  |
| Con `size` propio, con el del contenedor y con el global | Hecho  | La misma prueba, en los tres modos y los tres tamaños (9 casos)                                                                                                                                                           |
| Falla con la 0.10.0                                      | Hecho  | Los 9 fallan con el código anterior                                                                                                                                                                                       |
| En el teléfono, el alto táctil es igual para todos       | Hecho  | La prueba pasa en Android y en Firefox. En WebKit y iPhone no se corrió aquí (no están instalados): la CI. `md` ya mide 44 px; `sm` conserva 34 px a la vista y crece solo el área que se toca (`mimi-touch`), como antes |
| «Simple» no cambia                                       | Hecho  | Los altos salen de `--mimi-group-inset` y `--mimi-rim-width`, que ahí no valen: cada pieza usa el suyo. 168 vistas de 9 páginas en `sm`, `md` y `lg` frente a la 0.10.0, 0 distintas                                      |

**Altos que cambian, en px (antes → ahora).** El resto (Button, Button Group, Input, Input Mask, Password, Number Input, Input Group, Select, Combobox, Textarea, Date Picker, Date Range, Time Picker y Color Picker) ya medía 34 / 44 / 50.

| Pieza                 | `sm`    | `md`    | `lg`    |
| --------------------- | ------- | ------- | ------- |
| Toggle Group          | 38 → 34 | 44      | 50      |
| Tabs en píldora       | 40 → 34 | 44      | 50      |
| Tabs con línea        | 37 → 34 | 45 → 44 | 53 → 50 |
| Pagination            | 32 → 34 | 44      | 52 → 50 |
| Toolbar               | 46 → 34 | 54 → 44 | 62 → 50 |
| Input OTP (alto)      | 46 → 34 | 48 → 44 | 62 → 50 |
| Tags Input (una fila) | 40 → 34 | 44      | 50      |

- **Input OTP** pasa a casillas cuadradas, con el texto en 16 / 18 / 20 px (antes 18 / 18 / 26). El radio se queda en el 36 %: con la mitad serían círculos.
- **Toolbar:** sus botones miden 24 / 34 / 40 (antes 32 / 40 / 48). Con el dedo, el área sigue siendo de 44 px.
- **`--mimi-tabs-height`, `--mimi-toggle-group-item-height`, `--mimi-group-item-height`, `--mimi-toolbar-item-size`, `--mimi-otp-width`, `--mimi-otp-height`, `--mimi-code-width` y `--mimi-code-height`** siguen ganando si el usuario las puso (en `md`, como antes).
- **Bundle:** JS inicial 307,94 / 99,38 kB (igual); CSS global 154,12 / 24,13 kB (+1,06 / +0,43).
- **Capturas:** `t3b-altos-light.png` y `t3b-altos-dark.png`.

## T4. Las listas siguen el tamaño del campo

**Plan breve:** una escala interna por tamaño (alto, relleno, letra e ícono) que se lee dentro del panel, y que cada panel lleve el tamaño de su campo.

| Criterio                                                     | Estado | Evidencia                                                                                                                                         |
| ------------------------------------------------------------ | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Opción y buscador 34 / 40 / 46 px; letra 13,5 / 14,5 / 16 px | Hecho  | `list-sizes.spec.ts` abre siete listas en los tres tamaños y las mide                                                                             |
| Falla con la 0.10.0                                          | Hecho  | Con el código anterior fallan las siete (la de los atajos, porque la página de prueba de entonces no los tenía)                                   |
| En la hoja del teléfono, 44 px como mínimo                   | Hecho  | La misma prueba en Android, en `sm`, `md` y `lg`                                                                                                  |
| El panel toma el tamaño del campo aunque viva en un overlay  | Hecho  | `size-inherit.spec.ts` y `list-sizes.spec.ts`. **Había un error:** un Date Range `sm` dentro de un contenedor `lg` abría un panel `lg`; arreglado |
| «Simple» no cambia                                           | Hecho  | Con los paneles abiertos: 33 vistas en escritorio y 12 en el teléfono frente a la 0.10.0, 0 distintas                                             |

**Qué seguía cada lista al campo y qué sigue ahora** (`sm` / `md` / `lg`, en px):

| Pieza                            | Antes                                                | Ahora                                                              |
| -------------------------------- | ---------------------------------------------------- | ------------------------------------------------------------------ |
| Select                           | Nada: opción 40 y letra 14 en los tres               | Opción 34 / 40 / 46, letra 13,5 / 14,5 / 16, ícono, radio, relleno |
| Buscador de Select               | Nada: 40 en los tres                                 | 34 / 40 / 46, con la lupa donde empieza el texto de las opciones   |
| Combobox (y Option List)         | Nada: opción 40 y letra 14                           | Como Select                                                        |
| Dropdown Menu y Context Menu     | El alto (34 / 40 / 46); letra 13 / 14 / 15, ícono 16 | También la letra (13,5 / 14,5 / 16) y el ícono (14 / 16 / 18)      |
| Time Picker                      | Solo la letra; opción 32 en los tres                 | Opción 34 / 40 / 46 y su radio; el panel, paralelo a la opción     |
| Date Range, atajos               | Nada: 32 y letra 13                                  | 34 / 40 / 46 y la letra del campo                                  |
| Date Picker, calendario          | Todo (celda 32 / 36 / 40)                            | Igual                                                              |
| Color Picker, formato y valor    | Nada: 32 en los tres                                 | 34 / 40 / 46; panel de radio 26, como los demás sin filas          |
| Pagination, registros por página | Nada: opción 34                                      | 34 / 40 / 46                                                       |

- **Bundle:** JS inicial 307,94 / 99,38 kB (igual); CSS global 155,10 / 24,29 kB (+0,98 / +0,16).
- **Efecto a anotar en el CHANGELOG:** `--mimi-list-item-height` puesta sola cambia solo `md`; para los otros están `-sm` y `-lg`. `--mimi-select-option-height`, `--mimi-combobox-option-height`, `--mimi-menu-item-height` y `--mimi-time-picker-option-height` siguen ganando.
- **Desviaciones:** el panel de Date Range se queda en 26 px de radio (es casi todo calendario); la columna de atajos crece con el tamaño para que quepa el texto (143 / 168 / 193 px, antes 130).
- **Capturas:** `t4-listas-light.png` y `t4-listas-dark.png`.

## T5. El menú de temas del sitio

**Plan breve:** filas con solo el nombre; la píldora compartida, que también entienda un grupo de radios; el segmentado con el radio de `mimi-shape`; y las descripciones, en la página «Tema».

| Criterio                                                                             | Estado | Evidencia                                                                                                                     |
| ------------------------------------------------------------------------------------ | ------ | ----------------------------------------------------------------------------------------------------------------------------- |
| Dos filas de 40 px con 4 entre ellas, dos círculos de 18 px y solo el nombre         | Hecho  | `site-header.spec.ts` (Chromium, Firefox y Android)                                                                           |
| Las descripciones y cómo activar «Simple», en `/docs/theme` y `/en/docs/theme`       | Hecho  | Sección nueva «Los temas de Mimi»; `guide-pages.spec.ts` comprueba los límites y que no falte nada en inglés                  |
| Una sola píldora: gris sobre lo no elegido, violeta en lo elegido, y vuelve al salir | Hecho  | `site-header.spec.ts` sigue la píldora y comprueba que ninguna fila pinta otro fondo; `list-pill.spec.ts`, el grupo de radios |
| Segmentado de 38 px con las esquinas que encajan                                     | Hecho  | 38 px por fuera, piezas de 28; el radio de fuera es el de dentro más 5 px (4 de relleno y 1 de borde), medido                 |
| Hoja del teléfono, filas de 44 px o más                                              | Hecho  | Filas y piezas de 44 px, medidas en Android                                                                                   |

- **Encontrado al revisar:** con el teclado, la fila elegida no mostraba el anillo del foco (su borde violeta lo tapaba; ya pasaba en la 0.10.0). Arreglado y con prueba. Select, Combobox y Time Picker no lo tenían.
- **«Crea el tuyo · Próximamente»** se queda: la vista no lo dibuja, pero el prompt no pide quitarlo.
- **Cambio en `ui-core`:** `utils/list-pill.ts` reconoce `aria-checked` en `menuitemradio`. Los menús de la librería usan el modo que se desvanece, así que no cambian.
- **Bundle:** JS inicial 307,68 / 99,26 kB (−0,25 / −0,12, por los textos que salieron de la cabecera); CSS global 158,18 / 24,66 kB (+3,1 / +0,4 frente a T4): las clases del menú, que solo usa el sitio.
- **Captura:** `t5-menu-temas.png` (claro y oscuro, «Mimi» y «Simple»: abierto, con el mouse, con el teclado y en el teléfono).

## T6. La regla de rupturas

| Dónde                                                                                  | Estado                                                                                                                 |
| -------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `CLAUDE.md`, `docs/plan/version-1.0.md` y la spec 12                                   | Ya decían «hasta la 1.0, ninguna versión trae rupturas sin la aprobación del usuario»                                  |
| `docs/plan/decisiones.md` (dos líneas) y `docs/plan.md` (D2 y el resumen)              | Corregido: hablaban solo de las 0.9.x y daban la 0.10.0 como salida                                                    |
| `.claude/agents/revisor.md`                                                            | Corregido: las rupturas las pasa al CHANGELOG la preparación de la versión, y el revisor comprueba que estén aprobadas |
| `CHANGELOG.md` (la cabecera), `packages/cli/README.md` y la guía Fundamentos (es y en) | Corregido: decían «la API puede cambiar entre versiones menores», la regla de antes                                    |
| `docs/plan/version-1.0.md`, tabla y las tareas 1.0-12 y 1.0-14, D9                     | Sin cambio: dicen «sin rupturas (D2)», que sigue siendo cierto                                                         |
