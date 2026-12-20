import type { CodeLang } from '../../../code/highlighter.service';
import type { PieceGuide } from '../../../doc-page/piece-guide';
import type { BlockState } from './block-frame';

/**
 * La página de un Block es una configuración, como `DocPage` en los componentes (1.0-20, segunda
 * parte; D-6: el script de `llms.txt` de la 1.0-18 la lee igual). La pinta `<app-block-doc>`.
 * En los textos (`usage.note`, `accessibility`), lo que va entre comillas invertidas se pinta
 * como código, como en `DocPage`.
 */
export interface BlockPage extends PieceGuide {
  /** El id del Block en el registro de la CLI (`login-01`). El título es su nombre del menú (D-4). */
  name: string;
  /** `page`: la CLI genera una página del usuario (B.11); `section`: lo copia tal cual. */
  kind: 'page' | 'section';
  /** La frase de cabecera: qué es. */
  description: string;
  /** «Uso»: una nota y el código. */
  usage: { note: string; code: string };
  /** Las viñetas de «Accesibilidad». */
  accessibility: readonly string[];
  /** Los componentes que usa, con su nombre en el registro (`password`). */
  components: readonly string[];
  /** Los archivos como los deja la CLI. */
  files: readonly BlockFile[];
  inputs: readonly BlockApiRow[];
  outputs: readonly BlockApiRow[];
  /** Los estados del selector de la vista previa. */
  states: readonly BlockState[];
}

export interface BlockFile {
  /** Ruta dentro de la carpeta del Block en el proyecto, p. ej. `login-01/login-01.ts`. */
  name: string;
  code: string;
  lang: CodeLang;
}

export interface BlockApiRow {
  name: string;
  type: string;
  default: string;
  description: string;
}
