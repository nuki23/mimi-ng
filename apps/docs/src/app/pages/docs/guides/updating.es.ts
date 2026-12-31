import type { GuidePage } from '../../../guide-page/guide-page.types';

/**
 * La guía «Actualizar» (0.13.0): `ng g mimi --all`, qué pasa con lo que cambiaste y qué hacer en
 * Windows. Las reglas, en la spec («Actualizar sin sorpresas»); lo que dice se prueba con la CLI de
 * verdad en `.github/scripts/cli-actualiza.mjs`.
 */
export const UPDATING_ES: GuidePage = {
  group: 'Guías',
  name: 'Actualizar',
  lead: 'Cómo pasar un proyecto a la versión nueva de Mimi: un comando actualiza todo lo que tienes y nunca pisa lo que cambiaste.',
  sections: [
    {
      id: 'steps',
      title: 'Paso a paso',
      blocks: [
        {
          kind: 'text',
          text: 'Empieza con tus cambios guardados en git, para poder comparar y volver atrás. Después, instala la versión nueva de la CLI y actualiza todo:',
        },
        {
          kind: 'code',
          code: ['npm install -D @mimi-ng/cli@latest', 'ng g mimi --all'].join('\n'),
          lang: 'bash',
          label: 'Actualizar Mimi',
        },
        {
          kind: 'text',
          text: '`--all` pone al día los componentes, los Blocks, sus utilidades y los temas que ya tienes; no agrega nada que no uses, salvo lo que la versión nueva necesite. El resumen dice qué pasó de qué versión a cuál. Para ver el plan sin cambiar nada:',
        },
        {
          kind: 'code',
          code: 'ng g mimi --all --dry-run',
          lang: 'bash',
          label: 'Ver el plan sin cambiar nada',
        },
        {
          kind: 'text',
          text: 'Al terminar, corre `ng build` y mira en el [CHANGELOG](https://github.com/nuki23/mimi-ng/blob/main/CHANGELOG.md) lo que cambió. Con un nombre (`ng g mimi button`) se actualiza solo ese componente y lo que necesita; si quedan otros atrás, la CLI te dice cuáles.',
        },
      ],
    },
    {
      id: 'your-changes',
      title: 'Lo que cambiaste',
      blocks: [
        {
          kind: 'text',
          text: 'Lo que modificaste no se pisa. Si puede quedarse como está, se omite con un aviso y lo demás se actualiza. Si dejaría piezas que no encajan (tu Button de antes con el tema nuevo), no se cambia nada, y tú eliges:',
        },
        {
          kind: 'table',
          table: {
            label: 'Qué hacer con lo que modificaste',
            columns: ['Quieres', 'Comando', 'Qué pasa'],
            rows: [
              [
                'La versión nueva',
                '`ng g mimi button --overwrite`',
                'Reemplaza tu copia. La tuya queda en `.mimi/base/`, como `<archivo>.modificado`, para volver a aplicar tus cambios.',
              ],
              [
                'Conservar la tuya, ya adaptada',
                '`ng g mimi button --adapted`',
                'Tu copia no se toca, y Mimi la da por puesta al día. Antes, pásale a mano lo que cambió. Solo vale para lo que nombras; el tema se llama `theme`.',
              ],
              [
                'Avanzar con lo demás',
                '`ng g mimi --all --partial`',
                'Aplica lo posible. El proyecto puede no compilar hasta que adaptes lo tuyo.',
              ],
            ],
          },
        },
        {
          kind: 'text',
          text: 'Después de `--overwrite` o `--adapted`, vuelve a correr `ng g mimi --all`. Un Block que modificaste no detiene nada: es tu pantalla, y se queda como la dejaste.',
        },
        {
          kind: 'text',
          text: 'Cambiar solo el formato (con Prettier) o los finales de línea no cuenta como modificar. Un comentario tuyo, sí.',
        },
        {
          kind: 'note',
          text: 'Guarda la carpeta .mimi/ en git. Tiene la copia original de cada archivo: sin ella, Mimi no puede saber qué cambiaste, y lo que sea distinto se queda como está.',
        },
      ],
    },
    {
      id: 'windows',
      title: 'En Windows',
      blocks: [
        {
          kind: 'list',
          items: [
            'Los finales de línea de Windows (CRLF, los que pone git con `core.autocrlf`) no cuentan como un cambio, y cada archivo conserva los suyos.',
            'Un archivo guardado con otra codificación (no UTF-8) no se reescribe: guárdalo como UTF-8 en tu editor si quieres que Mimi lo actualice.',
            'Si un archivo es de solo lectura, la CLI lo dice antes de escribir nada. Quítale ese atributo y repite.',
            'Si después los componentes salen sin estilos, puede que Windows bloquee el binario de Tailwind: cómo comprobarlo está en [Instalación](/docs/installation).',
          ],
        },
      ],
    },
    {
      id: 'messages',
      title: 'Si la CLI se detiene',
      blocks: [
        {
          kind: 'table',
          table: {
            label: 'Por qué se detiene o avisa la CLI',
            columns: ['Qué dice', 'Qué hacer'],
            rows: [
              [
                'Hay otro comando de Mimi escribiendo',
                'Espera a que termine: dos a la vez dejarían el registro a medias.',
              ],
              [
                'Tu proyecto tiene Mimi de una versión posterior a la CLI',
                'Alguien del equipo ya actualizó. Instala esa versión de la CLI, o una más nueva.',
              ],
              [
                '`.mimi/manifest.json` está dañado',
                'Suele ser un conflicto de git sin resolver. Resuélvelo y repite.',
              ],
              [
                '`@angular/cdk` o `@angular/aria` es anterior a la 22.3.2',
                'Actualízalos con `ng update @angular/cdk @angular/aria`. Mimi avisa, pero no los cambia por ti.',
              ],
            ],
          },
        },
      ],
    },
    {
      id: 'remove',
      title: 'Quitar un componente',
      blocks: [
        {
          kind: 'text',
          text: 'Borra su carpeta (`src/app/components/ui/<nombre>`). La siguiente vez que uses `ng g mimi`, Mimi lo quita de `mimi.json` y de `.mimi/`, y te lo dice.',
        },
      ],
    },
  ],
};
