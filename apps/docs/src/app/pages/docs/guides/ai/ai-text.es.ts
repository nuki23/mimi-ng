/**
 * Los textos de las piezas vivas de «Para IA» (1.0-25; diseño `ParaIA`, 14/12/2026). Los usan la
 * página (`ai-live.ts`) y su Markdown (`ai-markdown.ts`), para que digan lo mismo.
 */
export const AI_TEXT_ES = {
  flow: {
    label: 'Cómo trabaja tu asistente con Mimi',
    steps: [
      { title: 'Tu asistente', text: 'Claude, Copilot, Cursor…' },
      { title: 'Lee Mimi', text: 'llms.txt o el MCP' },
      { title: 'Escribe con Mimi', text: 'los comandos /mimi' },
      { title: 'Lo revisa', text: 'mimi:check ✓' },
    ],
  },
  levels: [
    {
      title: 'Sin instalar nada',
      text: 'Le das a tu asistente el enlace a `llms.txt`, o copias una página con «Copiar como Markdown».',
      link: 'Ver llms.txt',
    },
    {
      title: 'Con ng g mimi-ai',
      text: 'Tu asistente conocerá Mimi en cada sesión: instrucciones, comandos, el MCP y la revisión.',
      link: 'Ver qué agregará',
    },
  ],
  files: {
    label: 'Archivos de la documentación para una IA',
    columns: ['Dirección', 'Qué es'],
    /** En el orden del diseño: el índice, una página, todo junto y el otro idioma. */
    rows: [
      'El índice: qué es Mimi y un enlace por página. Empieza aquí.',
      'Cada página, en Markdown: su dirección con `.md` al final. Es lo que copia «Copiar como Markdown».',
      'Todo en un archivo (más de 220 000 tokens): solo si tu asistente lo necesita entero.',
      'Lo mismo, en inglés.',
    ],
    copy: 'Copiar el texto para tu asistente',
    pasteTitle: 'Escríbele esto a tu asistente al empezar',
    paste: (url: string) =>
      `Antes de usar Mimi, lee ${url}\ny la página de cada componente que vayas a usar.`,
  },
  install: {
    treeLabel: 'Los archivos que agregará ng g mimi-ai',
    tree: [
      ['mi-app/', ''],
      ['├─ AGENTS.md', 'el bloque de Mimi (unas 10 líneas)'],
      ['├─ CLAUDE.md', '+ @AGENTS.md, solo si ya lo tenías'],
      ['├─ .mcp.json', 'el MCP de Mimi'],
      ['├─ comandos /mimi', 'en la carpeta de tu asistente'],
      ['├─ package.json', 'el script "mimi:check"'],
      ['└─ src/', 'no se toca'],
    ],
    blockLabel: 'El bloque de Mimi en AGENTS.md',
    block: [
      '<!-- mimi:inicio -->',
      '## Mimi',
      '- Antes de crear UI, busca en Mimi (herramientas mimi_*, o llms.txt)',
      '- Importa desde @/components/ui/<nombre>',
      '- Usa los tokens --mimi-*, no colores fijos',
      '- Al terminar, corre: npm run mimi:check',
      '<!-- mimi:fin -->',
    ],
  },
  commands: {
    write: 'Tú escribes',
    does: 'Lo que hace',
    result: 'Resultado',
    use: {
      title: 'Usa un componente que ya existe',
      prompt: '/mimi:use "pon un Select de países en el registro"',
      steps: [
        'Lee la página de Select',
        'Lo instala si falta: `ng g mimi select`',
        'Lo conecta al formulario, con su etiqueta',
        'Revisa con mimi:check',
      ],
      form: 'Crea tu cuenta',
      country: 'País',
      value: 'Colombia',
      submit: 'Crear cuenta',
      code: '<mimi-select formControlName="pais" />',
    },
    component: {
      title: 'Crea una pieza nueva, con el diseño de Mimi',
      prompt: '/mimi:component "tarjeta de producto con precio y botón de comprar"',
      steps: [
        'Busca antes de crear: ¿ya existe o se arma con piezas?',
        'Si falta, la crea en `components/ui/`',
        'Con las reglas de Mimi: variables, cva, class, sm/md/lg',
        'Accesible, con ejemplo, prueba y mimi:check',
      ],
      product: 'Audífonos Nube',
      badge: 'Nuevo',
      price: '$ 249.000',
      buy: 'Comprar',
      code: 'components/ui/product-card/ · Card + Badge + Button',
      note: 'Lo que crea es tuyo: `ng g mimi` no lo toca al actualizar.',
    },
    page: {
      title: 'Arma una pantalla desde una idea, una foto o Figma',
      prompt: '/mimi:page "panel de pedidos como esta imagen" + captura',
      steps: [
        'Te muestra qué pieza de Mimi va en cada parte',
        'Tú confirmas',
        'La construye, también para el teléfono',
        'Lo que falta lo crea con /mimi:component',
      ],
      image: 'Tu imagen',
      map: [
        ['Encabezado', 'Toolbar'],
        ['Filtros', 'Select · Date Range'],
        ['Lista', 'Data Table'],
        ['Vacío', 'Empty'],
        ['Falta', 'tarjeta de resumen'],
      ],
    },
    theme: {
      title: 'Cambia el aspecto de toda la app',
      prompt: '/mimi:theme "colores del mar"',
      steps: [
        'Crea las variables en claro y oscuro',
        'Comprueba el contraste',
        'Te lo muestra antes de instalarlo',
        'Lo instala con respaldo',
      ],
      name: 'Mar',
      contrast: '11 de 11 pares con buen contraste',
      code: 'Lo ves antes de instalarlo',
    },
    review: {
      title: 'Revisa lo que ya hiciste',
      prompt: '/mimi:review',
      steps: [
        'Corre mimi:check en tu proyecto',
        'Explica cada problema',
        'Lo corrige, si se lo pides',
        'Vuelve a revisar',
      ],
      findings: [
        ['`bg-white` en clientes.ts', 'bg-background'],
        ['`*ngIf` en clientes.ts', '@if'],
        ['Select sin etiqueta en alta.html', 'aria-label'],
      ],
      fixed: 'Corregido: 3 de 3',
    },
  },
  check: {
    label: 'Ejemplo de la salida de mimi:check',
    lines: [
      { text: '$ npm run mimi:check' },
      { text: '✗ clientes.ts:14  bg-white: usa bg-background', tone: 'error' },
      { text: '✗ clientes.ts:22  *ngIf: usa @if', tone: 'error' },
      { text: '✗ alta.html:8     mimi-select sin aria-label ni etiqueta', tone: 'error' },
      { text: '  …se corrige…', tone: 'muted' },
      { text: '$ npm run mimi:check' },
      { text: '✓ Todo bien: 12 archivos revisados', tone: 'ok' },
    ],
  },
  tools: [
    {
      name: 'buscar',
      question: '«¿Hay algo en Mimi para una barra de filtros?»',
      answer: 'Toolbar, Select, Date Range…',
    },
    {
      name: 'componente',
      question: '«¿Cómo se usa Select?»',
      answer: 'Sus entradas y un ejemplo',
    },
    {
      name: 'agregar',
      question: '«Instala Select y Badge»',
      answer: 'ng g mimi select badge',
    },
    { name: 'revisar', question: '«¿Quedó bien?»', answer: 'mimi:check en JSON' },
  ],
};

export type AiText = typeof AI_TEXT_ES;
