# Estilo Mimi nuevo (0.10.0) — 22/12/2026

Rama `auto/estilo-mimi-2026-12-22`, desde `main` en `985b831` (la 0.9.9). Modo autónomo, un commit por tarea y **un solo push al terminar** (A5). El diseño aprobado está en `docs/diseno/estilo-mimi/`. No se publica nada y `package.json` no cambia de versión.

**Bundle de partida (0.9.9):** JS inicial 306,49 kB crudo / 98,95 kB gzip; CSS global 166,37 kB crudo / 23,77 kB gzip.

## T0. Registro de la 0.9.9

- **Hecho:** la fecha del CHANGELOG es 22/12/2026 y la publicación está en `docs/plan/version-1.0.md`. El sitio no muestra la fecha (enlaza al CHANGELOG).
- **NO COMPROBADO:** si el release de GitHub quedó como borrador (`gh release` está denegado).
- **Archivos:** `CHANGELOG.md`, `docs/plan/version-1.0.md`.

## T1. Variables y tema «Simple»

**Plan breve:** las variables del diseño en `theme-base.css`; los componentes las leen con el valor de la 0.9.8 de respaldo; «Simple» es un preset tipado (`MIMI_THEME_SIMPLE`) que las pone en `initial` y vuelve a los valores de antes.

| Criterio                             | Estado | Evidencia                                                                                                                                                                |
| ------------------------------------ | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Variables nuevas, con cascada        | Hecho  | `theme-base.css`, bloque «Estilo Mimi». Un nombre cambia: `--mimi-glow-color` en vez de `--mimi-glow`, que ya existe (la sombra de la opción `glow`)                     |
| Radios nuevos                        | Hecho  | Todos salen de `--mimi-radius` (16): 22, 16, 14, 26/20 y 8. Con un tope para un radio «total» (9999 px)                                                                  |
| `effects` tipado                     | Hecho  | `types.ts`, `provider.ts`; `provider.spec.ts`: apagado, con valor y con «Reducir movimiento», que va siempre al final                                                    |
| «Simple» se ve como la 0.9.8         | Hecho  | Playwright, el sitio de la 0.9.9 frente al nuevo con «Simple», siete páginas en claro y oscuro: 0,001 % de píxeles distintos como máximo. Se repite al final de la tanda |
| Mezclas en srgb                      | Hecho  | `contrast.spec.ts`, «las mezclas nuevas van en srgb»                                                                                                                     |
| Contraste de los pares nuevos        | Hecho  | `contrast.spec.ts`: sólidos (reposo y hover), suave, elegido, resaltado y banda, ≥ 4,5:1 en claro y oscuro                                                               |
| `pnpm build`, `test`, `format:check` | Hecho  | Los tres en 0: 1108 pruebas de `docs`, 1456 de `ui-core` y 245 de la CLI                                                                                                 |

**Bundle:** JS inicial 306,49 / 98,95 kB (igual); CSS global 173,99 / 24,73 kB (+7,6 / +1,0: las variables).

**Capturas:** `C:\t\capturas\2026-12-22\estilo-mimi\t1-simple`.

**Alertas:**

- Un preset que cambia el color de un tono (`primary`) y no el de su botón (`primarySolid`) hace que el botón lo siga: los temas propios con `provideMimiTheme` conservan su color. Quien sobrescribe `--mimi-primary` a mano en su CSS, en oscuro, tiene que poner también `--mimi-primary-solid` (va en el CHANGELOG).
- La página del tema del sitio decía «de fábrica» 12 px y 40 px: ahora 16 y 44 (densidades 40, 44 y 48). Es lo mínimo para que no mienta.
- El hover de los botones sólidos aclara un 4 % (2 % en success, 1 % en danger) y no el 8 % del diseño: con el 8 % el texto blanco baja de 4,5:1. Lo que se nota es la luz.

## T2. Piezas compartidas

**Plan breve:** la luz en `utils/light.ts` (directiva `MimiLight` y sus clases) y `mimi-light` en el tema; la píldora en `utils/pill.ts` (sus clases de posición y movimiento), que ya usan Tabs y Toggle Group; una prueba que impide copiarlas.

| Criterio                                       | Estado | Evidencia                                                                                                                                                           |
| ---------------------------------------------- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Pone las coordenadas y enciende la luz         | Hecho  | `light.spec.ts`: entra, sigue, sale y se destruye                                                                                                                   |
| No escucha con fuerza 0 ni movimiento reducido | Hecho  | `light.spec.ts`: ningún `pointermove`. En reposo queda un solo `pointerenter`, que es lo que permite leer la fuerza al momento (un tema puede cambiar sin recargar) |
| Fuera de la detección de cambios               | Hecho  | `NgZone.runOutsideAngular` y sin estado de Angular: con la app zoneless no hay repintado                                                                            |
| Rojo en error                                  | Hecho  | `mimi-light` en `theme-base.css`, con `data-invalid` o `aria-invalid`                                                                                               |
| Una sola implementación                        | Hecho  | `shared-effects.spec.ts`: recorre componentes y Blocks; otra prueba comprueba que detecta una copia                                                                 |
| `pnpm build`, `test`, `format:check`           | Hecho  | Los tres en 0: 1108, 1465 y 245 pruebas                                                                                                                             |

**Bundle:** JS inicial 306,49 / 98,95 kB (igual); CSS global 176,72 / 25,29 kB (+2,7 / +0,6: `mimi-light`).

**Alertas:**

- Las coordenadas se llaman `--mimi-mx` y `--mimi-my` (regla del prefijo), no `--mx` y `--my`.
- Un `<input>` y un `<textarea>` no admiten `::before`: su luz es un fondo. El borde que se ilumina junto al puntero necesita `background-clip: border-area` (Chrome y Safari); en Firefox queda el brillo de dentro y el borde de hover. Un campo con un fondo propio (una lupa) lo conserva y no lleva luz (decisión del usuario del 10/12/2026).
- El CSS global queda a 3,3 kB del aviso de 180 kB: la T3 quita variables derivadas que se pueden ahorrar.

## T3. Acciones y campos

**Plan breve:** los botones, los campos y los controles de elegir leen las variables nuevas con el valor de la 0.9.8 de respaldo; doce campos y Button llevan la directiva de luz; los altos salen de `--mimi-control-height`.

| Criterio                           | Estado | Evidencia                                                                                                                                                                                                 |
| ---------------------------------- | ------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Altos 34, 44 y 50, alineados       | Hecho  | `e2e/mimi-style.spec.ts`: Button e Input, mismo alto y misma posición en `/docs/sizes`                                                                                                                    |
| Checkbox, Radio y Switch de 22 px  | Hecho  | La misma prueba mide Checkbox y Switch; Radio comparte `control-styles.ts` y se miró en las capturas                                                                                                      |
| La luz sigue al puntero y se apaga | Hecho  | La misma prueba: coordenadas en un campo, blanca en un sólido, y nada con fuerza 0 ni con movimiento reducido                                                                                             |
| Contraste de sólidos y bordes      | Hecho  | `contrast.spec.ts` y axe en claro y oscuro                                                                                                                                                                |
| Campos y botones se hunden         | Hecho  | `field-depth.spec.ts`; con movimiento reducido, no                                                                                                                                                        |
| Error con luz roja                 | Hecho  | La regla `data-invalid` / `aria-invalid` de `mimi-light` (`theme-base.css`). Sin prueba automática propia                                                                                                 |
| «Simple» sigue como la 0.9.8       | Hecho  | Siete páginas en claro y oscuro frente a la 0.9.9: 0,031 % de píxeles distintos como máximo (Select) y 0,000 % en las demás. Button, comparado hasta los 3600 px: más abajo, su tabla de variables creció |
| Cero rupturas de API               | Hecho  | `api-1.0.spec.ts`: dos exportaciones nuevas en `utils` (`buttonFocusOutsideStyles`, `lightOffStyles`) y ninguna quitada                                                                                   |

**Bundle:** JS inicial 306,60 / 99,00 kB (+0,11 / +0,05); CSS global 166,84 / 24,25 kB (−9,9 / −1,0 frente a T2). El CSS llegó a 186,91 kB, por encima del aviso de 180: seis componentes (Avatar, Checkbox, Confirm, Dialog, Popover y Switch) y las páginas de estados y tema pasaron a `components.css`, que se pide aparte. El presupuesto no se tocó.

**e2e (Chromium de escritorio):** la batería completa dio 780 en verde y 22 en rojo.

- **Medidas que cambian por diseño** (11): las pruebas esperaban los altos y la letra de la 0.9.8, o un campo sin ninguna sombra (ahora lleva la línea de luz por dentro). Se actualizaron.
- **Dos defectos del sitio, arreglados:** a 320 px con el tamaño `md`, los botones junto al título desbordaban la página, y ahora pasan a otra línea; y «Ver código», 2 px más alto, tapaba parte de la segunda línea.
- **Nueve por tiempo de espera** con seis procesos a la vez (portada, `motion-vars`, hojas y la medida de los controles de elegir): en verde al repetirlos con tres.
- Se repitieron los diez archivos con fallos, 167 pruebas en verde. La batería entera no se volvió a pasar después de los arreglos: se pasa al final de la tanda.

**Capturas:** `C:\t\capturas\2026-12-22\estilo-mimi\t3` y `…\t3-simple`.

**Alertas:**

- El brillo blanco sobre un sólido baja un momento el contraste del texto a cerca de 4:1 junto al puntero.
- En `sm`, un campo de 34 px con radio 16 queda casi en píldora, y el botón, con 13. Así lo dice el diseño.
- Los botones de la cabecera del sitio no llevan luz: meterla ahí llevaría la directiva al JS inicial.
- Badge en oscuro sigue en el `primary` claro.

**NO COMPROBADO:** Safari (WebKit no está instalado aquí) y Firefox, donde el borde de luz de los `<input>` no se pinta.

**Archivos:** en `ui-core`, `theme-base.css`, `simple.ts`, `cn.ts`, `control-styles.ts`, `field-styles.ts`, `light.ts`, Button, Checkbox, Radio Group, Switch, los doce campos (Input, Textarea, Select, Combobox, Date Picker, Date Range, Time Picker, Number Input, Input Mask, Password, Tags Input y Color Picker), Slider, Stepper, Image Preview y sus pruebas; en `docs`, `components-styles`, `icon-button`, `component-tokens`, `sections-text`, `styles.css`, `components.css`, `install-map.json` y `e2e/mimi-style.spec.ts` (nuevo); en la CLI, `registry.json` y sus pruebas; `docs/spec/api-1.0.md`.
