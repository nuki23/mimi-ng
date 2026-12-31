import { copyable } from './copyable';

describe('copyable: el código de la documentación, con sus imports de Angular (0.13.0, F 7.9)', () => {
  it('antepone solo lo que se usa y falta', () => {
    const code = "import { MimiX } from '@/components/ui/x';\n\n@Component({})\nexport class A {}";
    expect(copyable(code)).toBe(`import { Component } from '@angular/core';\n${code}`);
  });

  it('no repite lo que ya se importa', () => {
    const code = "import { Component, signal } from '@angular/core';\n\n@Component({})\nclass A {}";
    expect(copyable(code)).toBe(code);
  });

  it('un nombre en un comentario, en un texto o como propiedad no cuenta', () => {
    const code = "// signal y Component\nconst a = { input: 'computed', b: this.inject };";
    expect(copyable(code)).toBe(code);
  });

  it('lo que solo es un tipo se importa como tipo', () => {
    expect(copyable('export const routes: Routes = [];')).toBe(
      "import type { Routes } from '@angular/router';\n\nexport const routes: Routes = [];",
    );
  });

  it('el comentario con el nombre del archivo se queda arriba', () => {
    expect(copyable('// app.config.ts\nexport const appConfig: ApplicationConfig = {};')).toBe(
      "// app.config.ts\nimport type { ApplicationConfig } from '@angular/core';\n\nexport const appConfig: ApplicationConfig = {};",
    );
  });

  it('el código sin nada de Angular se queda igual', () => {
    expect(copyable('<button mimiButton>Guardar</button>')).toBe(
      '<button mimiButton>Guardar</button>',
    );
  });
});
