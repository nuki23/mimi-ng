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
