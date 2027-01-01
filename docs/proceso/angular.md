# Subir Angular

Los pasos para subir Angular en el repo, dentro de la misma mayor. Escritos con lo que pasó al subir a la 22.3 (0.13.0, tanda 1). Pasar a otra mayor es una tarea aparte: qué mayores se admiten lo decide el usuario.

El workflow «Última versión de Angular» (`angular-latest.yml`, los lunes) avisa si la versión nueva rompe una prueba. Míralo antes de empezar.

## Los tres grupos

No van juntos (spec 2, «Versiones de Angular fijas»):

| Grupo        | Paquetes                                                                                                                      | Dónde se cambia                                        |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| Framework    | `core`, `common`, `compiler`, `compiler-cli`, `forms`, `platform-browser`, `platform-server`, `router`                        | `package.json`                                         |
| cdk y aria   | `@angular/cdk` y `@angular/aria`, los dos en la misma                                                                         | `package.json`                                         |
| Herramientas | `@angular/build`, `@angular/cli`, `@angular/ssr`, `@angular-devkit/core`, `@angular-devkit/schematics`, `@schematics/angular` | `package.json` y `overrides`, en `pnpm-workspace.yaml` |

Todas las versiones son exactas, sin `^`.

## Los pasos

1. **La última de cada grupo:** `npm view @angular/core@22 version`, y lo mismo con `cdk`, `aria` y `build`.
2. **Cambia los números** en los sitios de la tabla.
3. **Si subes las herramientas**, quita de `overrides` lo que no sean los tres paquetes de schematics (si hay algo, es por un aviso de seguridad de la versión anterior) y comprueba con `pnpm audit` que ya no hace falta.
4. **`pnpm install` y después `pnpm dedupe`.** Sin el segundo quedan dos copias de Angular y las pruebas no compilan (`Types have separate declarations of a private property`).
5. **Una sola copia de cada uno:** `pnpm why @angular/core`, y lo mismo con `cdk` y `aria`. Tiene que decir «Found 1 version».
6. **`pnpm test:ui-core`.** Si falla una prueba que se llama «alarma», no la cambies todavía: fija un defecto de Angular que Mimi rodea. Que falle quiere decir que Angular ya lo arregló. Quita el rodeo del componente y deja la prueba al revés, para que avise si el defecto vuelve. Así se hizo con Tabs en la 22.3.
7. **`pnpm build`.** Mira los presupuestos. Las herramientas cambian cómo se reparte el JS: desde la 22.3 sale todo en `main`, así que el límite es el del JS inicial completo (325 kB, `check-initial-js.mjs`). Con la 22.3.2 creció 2,89 kB en crudo sin un solo módulo nuevo. Un presupuesto no se sube sin el usuario: si pasa, deja las herramientas donde estaban, sube solo los otros dos grupos y dilo en el informe.
8. **`pnpm test`, `pnpm format:check`, `pnpm ssr` y Playwright.**
9. **¿Cambia el mínimo que se pide a quien usa Mimi?** Solo si algo que Mimi necesita aparece en una versión posterior. El mínimo está en la CLI (`init` y el aviso de `ng g mimi`), en el registro (`cdk` y `aria`), en los `peerDependencies` de `packages/ui-core` y en Instalación, Compatibilidad y el README de la CLI. Subirlo es una ruptura: lo decide el usuario.
10. **Escribe las versiones** en la tabla de la spec 2.

## Si algo sale mal

- **Las pruebas no compilan** con tipos «distintos» que se llaman igual: hay dos copias. Vuelve al paso 4.
- **`pnpm add` no cambia nada:** si la versión del repo ya cumple el rango, no instala otra. Cambia el número en `package.json`.
- **No encuentra una versión recién publicada:** pnpm deja fuera lo publicado hace menos de un día. Espera, o quédate en la anterior.
