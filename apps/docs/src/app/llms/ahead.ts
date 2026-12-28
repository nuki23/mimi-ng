/**
 * Lo que dicen `mimi.json` y `llms.txt` mientras el sitio va por delante de npm (`NEXT_VERSION`;
 * decidido por el usuario el 28/12/2026): así un asistente no usa opciones que todavía no se
 * instalan. Solo en los archivos del sitio: los del paquete describen lo que trae el paquete.
 */
export function aheadNotice(lang: string, published: string, next: string): string {
  return lang === 'en'
    ? `This site describes the next version of Mimi, ${next}, which is not on npm yet. The published version is ${published}: some options described here cannot be installed yet. The catalog of what a project has installed is \`node_modules/@mimi-ng/cli/dist/catalog.en.json\`; if it does not match this file, follow that catalog.`
    : `Este sitio describe la próxima versión de Mimi, la ${next}, que todavía no está en npm. La publicada es la ${published}: algunas opciones de aquí aún no se pueden instalar. El catálogo de lo que un proyecto tiene instalado es \`node_modules/@mimi-ng/cli/dist/catalog.es.json\`; si no coincide con este archivo, vale ese catálogo.`;
}
