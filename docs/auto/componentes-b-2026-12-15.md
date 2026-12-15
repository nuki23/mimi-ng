# Arreglos de la tanda A, tanda B de componentes y preparación de la 0.9.4 — 15/12/2026

Rama `auto/componentes-b-2026-12-15`, desde `main` en `1799be1` (la fusión del PR #42, la tanda A). Modo autónomo. Un commit por tarea y **un solo push al terminar** (A5). **No se abrió ningún PR, no se publicó nada y no se etiquetó nada.**

## Resumen

(Se completa al terminar la tanda.)

## 0. Diseño y plan (solo documentos)

- **Diseño aprobado** por el usuario el 14/12/2026 (`ComponentesNuevos.dc.html` y la sección «Componentes nuevos» de su `DISENO.md`, fuera del repo): entra como [`docs/diseno/componentes-nuevos.md`](../diseno/componentes-nuevos.md), como dice CLAUDE.md («Diseños nuevos») y como se hizo con `sitio-nuevo.md` (D8: las vistas no entran al repo; entra el documento con lo que hace falta para programar). El correo de ejemplo del pie del Sidebar no se copió (regla de privacidad: ningún correo en el repo).
- **Plan:** las M.39 a M.42 (los arreglos de la tanda A que pidió el usuario) en `docs/plan/mantenimiento.md` y en el índice; G5.1, G5.5 y G5.4 en `[~]` con su diseño en `docs/plan/grupo-5.md` y en el índice; la fila de «En curso».
- **Bundle de partida** (`main` en `1799be1`): ver «Resumen».

## 1. M.39 Button Group y Radio Group animan como los demás

**Plan breve.** Mirar qué hacen Button, Checkbox, Switch y Toggle Group (`mimi-transition`, `active:scale-(--mimi-press-scale)` en los botones, `choicePressStyles` con `--mimi-press-scale-sm` y el halo `ring-soft` en Checkbox y Switch; con movimiento reducido, los tokens pasan a 1 y la transición pierde `scale`) y aplicarlo con los mismos tokens, sin curvas ni duraciones nuevas.

**Lo que encontré.** Button Group apagaba a propósito la escala de sus botones (`[--mimi-button-press-scale:1] [--mimi-button-hover-lift:0px]`, decisión de la tanda A: «los botones pegados se moverían por separado»). Radio Group ya tenía `mimi-transition` en el círculo y la tarjeta, pero no se hundía al presionar, y el punto aparecía de golpe (`@if`). Checkbox tampoco tiene una animación propia del check: lo que se anima es el relleno de la caja (color, 0,2 s) y la escala al presionar.

**Cambios.**

- **Button Group** (`button-group.ts`): fuera las dos variables; cada botón se hunde como Button (0,975) y sube si el tema define `--mimi-button-hover-lift`. El presionado va por encima (`[&>:active]:z-10`), para que su halo no quede tapado por el vecino.
- **Radio Group, lista:** el punto está siempre y entra con escala (`scale-0` → `scale-100`, con `mimi-transition`, 0,15 s con la curva de `--mimi-transition`); presionar la opción hunde el círculo con `--mimi-press-scale-sm` (0,9) y le crece el halo `ring-soft`, como Checkbox (`group-active/radio:`). El borde y el fondo ya tenían transición.
- **Radio Group, tarjetas:** se hunden con `--mimi-press-scale` (0,975), como Button; el hover y el paso a elegida (borde y anillo) ya iban con `mimi-transition`. La marca de la tarjeta usa el mismo punto con escala.
- Ni deshabilitadas ni en solo lectura. Con movimiento reducido, nada se escala (los tokens).
- **Spec:** los párrafos de Button Group y Radio Group, y la fila de dependencias de Button Group (ya no usa las variables de Button).

**Pruebas (rojo → verde).**

- Rojo: `button-group.spec.ts` («movimiento (M.39)…»: `expected '…' not to contain '--mimi-button-press-scale'`) y dos de `radio-group.spec.ts` (el punto con escala y el círculo que se hunde; la tarjeta con `active:scale-(--mimi-press-scale)`): **3 fallan**, 21 pasan.
- Verde: las mismas y `press-scale.spec.ts`, 26 de 26.
- La primera corrida completa falló en `internal-refs.spec.ts`: los comentarios citaban «M.39» y lo que copia la CLI no puede citar números de tarea. Quitado de los comentarios.

**Capturas** (`C:\t\capturas\2026-12-15\componentes-b\`, `antes-*` y `despues-*`, claro y oscuro: con el ratón encima, presionado y la tarjeta elegida). La escala calculada en Chromium al presionar: Button Group 1 → **0,975**; círculo de la lista `none` → **0,9**; tarjeta `none` → **0,975**.

**Bundle:** sin cambios en el CSS global (179.44 kB, 25.57 kB gzip) ni en el JS inicial (312.57 kB, 100.02 kB gzip): las clases van a `components.css`.

**Para el CHANGELOG** (componentes de la 0.9.4, sin publicar: no es una ruptura): Button Group y Radio Group se hunden al presionar como Button y Checkbox.

**Archivos:** `button-group.ts` y su prueba, `radio-group.ts` y su prueba, `docs/spec.md`, el plan y este informe.
