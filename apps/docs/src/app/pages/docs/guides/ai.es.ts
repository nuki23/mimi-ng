import type { GuidePage } from '../../../guide-page/guide-page.types';
import { AiCommands } from './ai/ai-commands';
import { AiCheck, AiFiles, AiFlow, AiInstall, AiLevels, AiTools } from './ai/ai-live';
import { aiMarkdown } from './ai/ai-markdown';

const live = aiMarkdown('es');

/**
 * Para IA (1.0-25; diseño `ParaIA`, aprobado por el usuario el 14/12/2026): lo que ya se puede usar
 * y lo que llega, con «Pronto». Cuando salga una parte, se cambia aquí su `status` y su texto.
 * Los textos de las piezas vivas, en `ai/ai-text.es.ts`.
 */
export const AI_ES: GuidePage = {
  name: 'Para IA',
  group: 'Para IA',
  lead: 'Cómo tu asistente de IA usa Mimi sin equivocarse: lee la documentación, escribe con los componentes de Mimi y revisa su propio trabajo.',
  intro: [
    {
      kind: 'live',
      component: AiFlow,
      label: 'Los pasos de tu asistente',
      markdown: live.flow,
    },
    { kind: 'live', component: AiLevels, label: 'Los dos niveles', markdown: live.levels },
    {
      kind: 'note',
      text: 'Hoy ya puedes usar `llms.txt`, `mimi.json`, el Markdown de cada página y «Copiar como Markdown», en español y en inglés. Lo que lleva «Pronto» todavía no existe: aquí ves cómo será. Todo es opcional.',
    },
  ],
  sections: [
    {
      id: 'llms',
      title: 'llms.txt',
      status: 'available',
      blocks: [
        {
          kind: 'text',
          text: 'Toda la documentación de Mimi en texto simple, para que una IA la lea sin menús ni estilos. Se genera al compilar el sitio desde estas mismas páginas, así que siempre coincide con la versión publicada.',
        },
        {
          kind: 'live',
          component: AiFiles,
          label: 'Los archivos y el texto para tu asistente',
          markdown: live.files,
        },
        {
          kind: 'note',
          text: '¿Hay que decírselo cada vez? Hoy, sí: en cada conversación nueva. Cuando exista `ng g mimi-ai`, ya no.',
        },
      ],
    },
    {
      id: 'manifest',
      title: 'mimi.json',
      status: 'available',
      blocks: [
        {
          kind: 'text',
          text: 'El manifiesto: cada componente y cada Block, como datos. Dice para qué sirve cada uno, cuándo usarlo y cuándo no, y en ese caso cuál conviene. También trae sus entradas, un ejemplo mínimo y su accesibilidad.',
        },
        {
          kind: 'text',
          text: 'Está en este sitio, en español y en inglés, y dentro del paquete de la CLI. No se copia a tu proyecto. Dónde está y qué trae: [mimi.json](/docs/ai/manifest).',
        },
      ],
    },
    {
      id: 'install',
      title: 'ng g mimi-ai',
      status: 'soon',
      blocks: [
        {
          kind: 'text',
          text: 'Un comando que te preguntará qué asistente usas y agregará solo lo que pidas. No tocará tu código, y con `--remove` se quitará todo.',
        },
        {
          kind: 'live',
          component: AiInstall,
          label: 'Los archivos que agregará y el bloque de AGENTS.md',
          markdown: live.install,
        },
      ],
    },
    {
      id: 'commands',
      title: 'Comandos /mimi',
      status: 'soon',
      blocks: [
        {
          kind: 'text',
          text: 'Cinco comandos para tu asistente. Todos buscarán primero en Mimi y terminarán con `mimi:check`.',
        },
        {
          kind: 'live',
          component: AiCommands,
          label: 'Los cinco comandos',
          markdown: live.commands,
        },
      ],
    },
    {
      id: 'check',
      title: 'mimi:check',
      status: 'soon',
      blocks: [
        {
          kind: 'text',
          text: 'La revisión que usarán todos los comandos. También la podrás correr tú, con o sin IA. Buscará colores fijos, entradas que no existen, la sintaxis vieja de Angular, imports y accesibilidad básica; la salida también saldrá en JSON para los agentes.',
        },
        {
          kind: 'live',
          component: AiCheck,
          label: 'Un ejemplo de la salida',
          markdown: live.check,
        },
      ],
    },
    {
      id: 'mcp',
      title: 'MCP',
      status: 'soon',
      blocks: [
        {
          kind: 'text',
          text: '`llms.txt` es el manual que la IA lee si se lo pides. El MCP serán herramientas que la IA usará sola cuando las necesite, con la API de la versión que tienes instalada. Lo configurará `ng g mimi-ai`.',
        },
        {
          kind: 'live',
          component: AiTools,
          label: 'Las cuatro herramientas',
          markdown: live.tools,
        },
      ],
    },
    {
      id: 'without-ai',
      title: 'Y si no usas IA',
      blocks: [
        {
          kind: 'text',
          text: 'Mimi funciona completa sin nada de esto. Ningún archivo de IA llega a tu app ni a lo que copia la CLI: `llms.txt` vive en este sitio, `mimi.json` también (y dentro del paquete de la CLI), y lo demás solo se agregará si tú corres `ng g mimi-ai`.',
        },
      ],
    },
  ],
};
