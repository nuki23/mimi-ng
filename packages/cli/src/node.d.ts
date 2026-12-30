/**
 * Lo poco de Node que usa la CLI, declarado aquí para no agregar `@types/node`: el resto trabaja
 * sobre el árbol del schematic, que no toca el disco.
 */
declare module 'node:crypto' {
  export function createHash(name: 'sha1'): {
    update(text: string): { digest(encoding: 'hex'): string };
  };
}
declare module 'node:fs' {
  export const constants: { W_OK: number };
  export function accessSync(path: string, mode: number): void;
  export function existsSync(path: string): boolean;
  export function readFileSync(path: string, encoding: 'utf8'): string;
  export function unlinkSync(path: string): void;
  export function writeFileSync(path: string, data: string, options?: { flag: string }): void;
}
declare module 'node:module' {
  export function createRequire(path: string): (id: string) => unknown;
}
declare module 'node:os' {
  export function tmpdir(): string;
}
declare module 'node:path' {
  export function dirname(path: string): string;
  export function join(...parts: string[]): string;
}
declare const require: { resolve(id: string): string };
declare const process: {
  readonly pid: number;
  cwd(): string;
  kill(pid: number, signal: 0): void;
  once(event: 'exit', listener: () => void): void;
};
