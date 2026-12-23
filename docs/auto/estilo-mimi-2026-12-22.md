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
- El hover de los botones sólidos aclara un 2 % y no el 8 % del diseño: con el 8 % el texto blanco baja de 4,5:1. Lo que se nota es la luz.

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
