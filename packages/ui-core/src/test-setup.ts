/**
 * Preparación común de las pruebas de ui-core (0.13.0): un error en la consola hace fallar la prueba
 * en la que sale. Antes la suite terminaba en verde con 51 errores escritos. Una prueba que espera un
 * error lo dice con `vi.spyOn(console, 'error').mockImplementation(…)`, y ese no cuenta.
 */

// jsdom no lo tiene, y lo llaman las listas de @angular/aria al mover la opción activa.
Element.prototype.scrollIntoView ??= () => undefined;

const errors: string[] = [];
const write = console.error;
console.error = (...args: unknown[]) => {
  errors.push(args.map((arg) => (arg instanceof Error ? arg.message : String(arg))).join(' '));
  write(...args);
};

afterEach(() => {
  // Una prueba con el reloj falso que falla a la mitad no se lo deja puesto a la siguiente.
  vi.useRealTimers();
  const found = errors.splice(0);
  if (found.length) throw new Error(`Errores en la consola:\n${found.join('\n')}`);
});
