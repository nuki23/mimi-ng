// La última versión estable de una mayor, a partir de lo que escribe `pnpm view <paquete>@^22 version`
// (lo usa angular-latest.yml). Con un rango, esa orden escribe solo la última («22.3.4») o una línea
// por versión publicada («@angular/core@22.3.4 '22.3.4'»), según el sistema. Aquí valen las dos, en
// cualquier orden: se queda con la mayor por número (22.3.10 va después de 22.3.9) y salta las
// de prueba (22.4.0-next.2). Si no hay ninguna, falla: el trabajo no puede pasar sin comparar.
// Lo prueba apps/docs/src/app/ci-filters.spec.ts.
//
// Uso: pnpm view "@angular/core@^22" version | node .github/scripts/ultima-estable.mjs 22
import { readFileSync } from 'node:fs';

const major = Number(process.argv[2]);
const [latest] = [
  ...readFileSync(0, 'utf8').matchAll(/(?<![\w.+-])(\d+)\.(\d+)\.(\d+)(?![\w.+-])/g),
]
  .map((match) => match.slice(1).map(Number))
  .filter((version) => version[0] === major)
  .sort((a, b) => b[1] - a[1] || b[2] - a[2]);

if (!latest) {
  console.error(`ultima-estable: ninguna versión estable de la ${process.argv[2]} en la entrada`);
  process.exit(1);
}
console.log(latest.join('.'));
