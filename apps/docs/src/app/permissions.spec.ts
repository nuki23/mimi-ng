/**
 * Los permisos de Claude Code del repo (`.claude/settings.json`) para `gh` (decisión del usuario
 * del 07/12/2026): lo que borra o cambia el repo, los secretos, los workflows, la cuenta, las
 * extensiones y alias, los PR e issues, y todo `gh api` que escribe, prohibido en las dos formas
 * (`Bash(...)` y `PowerShell(...)`). `gh api` de solo lectura pide permiso; nada de `gh` en «allow».
 *
 * Se lee con fs sin importarlo, con nombres propios (todas las pruebas se compilan juntas, ver
 * agents.spec.ts).
 */
const permsNode = (
  globalThis as unknown as {
    process: { cwd(): string; getBuiltinModule(id: string): unknown };
  }
).process;
const permsFs = permsNode.getBuiltinModule('node:fs') as {
  readFileSync(p: string, e: 'utf8'): string;
};

interface Permissions {
  allow?: string[];
  ask?: string[];
  deny?: string[];
}

const settings = JSON.parse(
  permsFs.readFileSync(`${permsNode.cwd()}/.claude/settings.json`, 'utf8'),
) as { permissions: Permissions };
const perms = settings.permissions;

const GH_DENY = [
  // Repo
  'gh repo delete*',
  'gh repo edit*',
  'gh repo rename*',
  'gh repo archive*',
  'gh repo unarchive*',
  'gh repo set-default*',
  // Secretos y variables
  'gh secret*',
  'gh variable*',
  // Workflows y Actions
  'gh workflow enable*',
  'gh workflow disable*',
  'gh cache delete*',
  // Cuenta
  'gh auth token*',
  'gh auth logout*',
  'gh auth refresh*',
  'gh auth setup-git*',
  'gh ssh-key*',
  'gh gpg-key*',
  // Extensiones y alias
  'gh extension*',
  'gh alias*',
  // PR, issues y etiquetas
  'gh pr close*',
  'gh pr reopen*',
  'gh pr ready*',
  'gh pr edit*',
  'gh issue delete*',
  'gh issue transfer*',
  'gh label delete*',
  // gh api que escribe, con la opción en cualquier posición
  'gh api *-X*',
  'gh api *--method*',
  'gh api *-f*',
  'gh api *-F*',
  'gh api *--field*',
  'gh api *--raw-field*',
  'gh api *--input*',
  // Las que ya estaban
  'gh release *',
  'gh pr merge*',
];

const forms = (rule: string) => [`Bash(${rule})`, `PowerShell(${rule})`];

describe('permisos de gh en .claude/settings.json', () => {
  for (const rule of GH_DENY) {
    it(`prohíbe «${rule}» en las dos formas`, () => {
      for (const form of forms(rule)) expect(perms.deny).toContain(form);
    });
  }

  it('gh api de solo lectura pide permiso en las dos formas', () => {
    for (const form of forms('gh api *')) expect(perms.ask).toContain(form);
  });

  it('nada de gh en «allow»', () => {
    const gh = (perms.allow ?? []).filter((r) => /^(Bash|PowerShell)\(gh\b/.test(r));
    expect(gh).toEqual([]);
  });

  it('cada regla de gh está en las dos formas', () => {
    for (const list of [perms.deny ?? [], perms.ask ?? []]) {
      const gh = list.filter((r) => /^(Bash|PowerShell)\(gh\b/.test(r));
      const inner = (r: string) => r.slice(r.indexOf('(') + 1, -1);
      const bash = gh
        .filter((r) => r.startsWith('Bash('))
        .map(inner)
        .sort();
      const ps = gh
        .filter((r) => r.startsWith('PowerShell('))
        .map(inner)
        .sort();
      expect(ps).toEqual(bash);
    }
  });
});
