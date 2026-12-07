# CI: Playwright en contenedor (rama `auto/ci-playwright-2026-12-06`)

Modo autónomo, 06/12/2026 (hora local; 07/12 en UTC). Desde `main` en `3e7ecc7` (la fusión del PR #32), con Node 24.18.0. Sin cambios en los componentes ni en el sitio: solo `ci.yml` y documentación.

## Plan breve (A2: no se esperó aprobación)

1. Los trabajos de Playwright, en el contenedor oficial `mcr.microsoft.com/playwright` con la versión de `@playwright/test` del lockfile, sin `--with-deps` ni descarga de navegadores.
2. El artefacto `sitio`, de 3 a 14 días; documentar «Re-run all jobs» si caducó.
3. Documentar qué hacer si un trabajo de Playwright falla por la máquina.

## 1. Contenedor (`17f1f3c`)

- **Imagen:** `mcr.microsoft.com/playwright:v${{ needs.build.outputs.playwright }}-noble`. La versión **se fija en un solo sitio**, `package.json` (exacta) con `pnpm-lock.yaml`: «Formato y build», después de `pnpm install --frozen-lockfile`, lee `@playwright/test/package.json` (exportado por el paquete), comprueba que es `X.Y.Z` y la pasa como salida del trabajo. `container.image` no admite el contexto `env`, pero sí `needs`; así no hay una segunda copia de la versión que se olvide al subir Playwright. Hoy: 1.65.1 (la etiqueta `v1.65.1-noble` existe en MCR, comprobado en `tags/list`).
- **Lo que exige el contenedor:** `options: --user 1001 --ipc=host`. 1001 es el usuario del runner: el espacio de trabajo y `HOME=/github/home` son suyos (checkout, pnpm, la caché de pnpm de `setup-node` y `tmp/e2e` se escriben sin errores de permisos) y Firefox arranca (se niega si `HOME` es de otro usuario). `--ipc=host`, lo que recomienda Playwright para Chromium en Docker. pnpm y Node siguen saliendo de `pnpm/action-setup` y `setup-node` (Node de `.node-version`, no el de la imagen); los navegadores, de `/ms-playwright` (`PLAYWRIGHT_BROWSERS_PATH` de la imagen).
- **Matriz:** `project: [chromium, firefox, webkit, android, iphone]` (ya no hace falta `browser`). Los nombres de los trabajos y de los 7 checks no cambian; los `timeout-minutes` tampoco (20).
- **Cómo se mantiene al subir Playwright:** `docs/proceso/e2e.md`, «Subir Playwright» (cambiar `package.json`, `pnpm install`, comprobar que la imagen existe; nada en `ci.yml`). Spec 10 al día.
- **Android e iPhone:** el contenedor sirve para los dos (verdes en la corrida del paso 1, ver «CI»); no hizo falta el plan B (caché de `~/.cache/ms-playwright`).

## 2. Artefacto `sitio`, 14 días (`9ef343a`)

- **Valor: 14 días.** Cubre un «Re-run failed jobs» una o dos semanas después (el del PR #32 falló a los pocos días con 3). Más de 14 no aporta: tras dos semanas conviene recompilar con «Re-run all jobs».
- **Coste:** el sitio son 4,4 MB sin comprimir (170 archivos); el artefacto comprimido, 1,1 MB (1 113 945 bytes, medido en la corrida del paso 1). Con unas 40 corridas en dos semanas (el ritmo de los últimos días), unos 45 MB como máximo a la vez (con 3 días eran unos 10 MB). El repo es público: GitHub no cobra ni cuenta el almacenamiento de artefactos de repos públicos. Si fuera privado, contaría contra la cuota de Actions (500 MB en el plan gratuito).
- **Documentado:** `docs/proceso/e2e.md`, «Volver a correr la CI» (Re-run failed jobs mientras exista el artefacto; Re-run all jobs si caducó, «Artifact not found»).

## 3. Fallos de la máquina (`f482693`)

`docs/proceso/e2e.md`, «Si un trabajo de Playwright falla por la máquina»: cómo distinguir máquina de código (mensajes típicos de cada caso), qué hacer (Re-run failed jobs; si se repite, githubstatus y MCR, esperar; si persiste días, tarea de CI con el plan B: caché de `~/.cache/ms-playwright` y límite propio en la instalación), sin subir límites, quitar el check ni fusionar saltándolo. `docs/proceso/release.md`, «Antes de publicar», punto 4: la CI del commit de la versión en verde con los siete checks, con el enlace a esa sección.

## Comprobaciones locales

| Comprobación        | Resultado                                                                |
| ------------------- | ------------------------------------------------------------------------ |
| `pnpm format:check` | verde (código 0), en cada paso                                           |
| `pnpm build`        | verde (código 0)                                                         |
| `pnpm test`         | no se corrió: ningún archivo de código cambió (lo corre la CI)           |
| Playwright local    | **NO COMPROBADO en local**: el cambio es del contenedor de la CI (Linux) |

**Bundle** (`check-initial-js.mjs`), igual que en `main`: JS inicial 295.51 kB / 94.05 kB gzip; CSS global 157.26 kB / 22.48 kB gzip. Diferencia 0.

## Alertas para el revisor

- `node_modules` local tenía los enlaces de pnpm apuntando a una ruta antigua del repo (`C:\Users\Nuki\Dev\mimi-ng`); se rehízo con `pnpm install --frozen-lockfile` (sin cambios en archivos del repo).
- `angular.json` tenía un cambio local que no es de esta tarea (`"analytics": false`): no se tocó ni entró en ningún commit.
- La API pública de GitHub sin credenciales (60 consultas por hora) se agotó a mitad de la tarea; el usuario inició sesión en `gh` y la CI se consultó con `gh` (ruta completa, `C:\Program Files\GitHub CLI\gh.exe`), solo lectura.
- «Playwright (iphone)» tardó 8,3 min con el contenedor frente a 5,7 en `main` (las pruebas, 7,6 frente a 5,0 min). La descarga de la imagen es de 20 a 30 s; la diferencia está en las pruebas, no en el contenedor. Se repitió en la corrida final (8,2 min), así que no es variación del runner; queda margen hasta los 20 min (ver «CI»).
- Este informe también corrige en `docs/proceso/e2e.md` el coste del artefacto con el tamaño medido (paso 2 lo había estimado).

## Archivos

- Paso 1: `.github/workflows/ci.yml`, `docs/proceso/e2e.md`, `docs/spec.md`.
- Paso 2: `.github/workflows/ci.yml`, `docs/proceso/e2e.md` (también mueve «Subir Playwright» al final de «La CI», para que no quedara en medio de la sección).
- Paso 3: `docs/proceso/e2e.md`, `docs/proceso/release.md`.
- Este informe.

## CI

**Corrida del paso 1** (`17f1f3c`, push sin PR, run 47746120219): **verde** en 9 min 33 s. Los cinco Playwright, en el contenedor `v1.65.1-noble`.

Duración de cada trabajo de Playwright, antes (`main`, `3e7ecc7`, run 47744573486, con `playwright install --with-deps`) y después (contenedor):

| Trabajo               | Antes: total | Antes: instalación | Después: total | Después: contenedor | Pruebas antes → después |
| --------------------- | -----------: | -----------------: | -------------: | ------------------: | ----------------------: |
| Playwright (chromium) |      3,3 min |            0,3 min |        3,7 min |                28 s |           2,7 → 2,9 min |
| Playwright (firefox)  |      3,0 min |            0,9 min |        2,9 min |                31 s |           1,7 → 2,0 min |
| Playwright (webkit)   |      5,5 min |            0,4 min |        5,4 min |                29 s |           4,8 → 4,6 min |
| Playwright (android)  |      6,0 min |            0,3 min |        5,6 min |                19 s |           5,3 → 4,9 min |
| Playwright (iphone)   |      5,7 min |            0,4 min |        8,3 min |                22 s |           5,0 → 7,6 min |

Con un espejo de Ubuntu sano, el contenedor cuesta lo mismo que la instalación (20 a 30 s frente a 0,3 a 0,9 min). Lo que gana es que ya no depende de `apt`: en el PR #32, «Playwright (iphone)» se canceló dos veces a los 20 min en `playwright install --with-deps webkit`.

**Corrida final** (`a1bcec8`, el commit del informe, con los tres pasos; run 47748222292, esperada con `gh` y tope de 10 min, sin procesos de fondo): **verde** en 9 min 17 s, los siete trabajos en `success`. Playwright: chromium 4,4 min, firefox 3,3, webkit 4,3, android 4,4 e iphone 8,2. El iPhone repite unos 8 min con el contenedor (antes, 5,7): no es variación de una corrida. Sigue lejos del límite de 20 min; si se quiere investigar, es una tarea aparte (por ejemplo, comparar WebKit con y sin `--ipc=host`, o el número de workers).

Firefox, WebKit, Android e iPhone, NO COMPROBADOS en local, quedan comprobados en la CI.
