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
