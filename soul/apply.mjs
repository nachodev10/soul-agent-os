import {
  readFileSync,
  writeFileSync,
  copyFileSync,
  mkdirSync,
  readdirSync,
  statSync,
  existsSync,
  rmSync,
} from 'node:fs';
import { join, dirname, extname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { applyBusinessProfileHooks } from './features/business-profile/hooks.mjs';

const soul = dirname(fileURLToPath(import.meta.url));
const root = dirname(soul);
const brand = JSON.parse(readFileSync(join(soul, 'brand.json'), 'utf8'));
const changed = new Set();
const misses = [];

const read = (path) => readFileSync(join(root, path), 'utf8');
const write = (path, text) => {
  if (read(path) === text) return;
  writeFileSync(join(root, path), text);
  changed.add(path);
};
const edit = (path, pairs) => {
  if (!existsSync(join(root, path))) return misses.push(`${path} (file missing)`);
  let text = read(path);
  for (const [from, to, done = to] of pairs) {
    if (text.includes(done)) continue;
    const next = text.replace(from, to);
    if (next === text) misses.push(`${path}: ${String(from).slice(0, 70)}`);
    text = next;
  }
  write(path, text);
};
const copy = (from, to) => {
  mkdirSync(dirname(join(root, to)), { recursive: true });
  const source = readFileSync(join(soul, from));
  if (existsSync(join(root, to)) && readFileSync(join(root, to)).equals(source)) return;
  copyFileSync(join(soul, from), join(root, to));
  changed.add(to);
};
const walk = (dir, out = []) => {
  if (!existsSync(join(root, dir))) return out;
  for (const name of readdirSync(join(root, dir))) {
    if (name === 'node_modules' || name.startsWith('.')) continue;
    const path = join(dir, name);
    if (statSync(join(root, path)).isDirectory()) walk(path, out);
    else out.push(path);
  }
  return out;
};

const wordmarkJsx = `<span className="soul-wordmark">${brand.wordmark}<em>${brand.wordmarkSuffix}</em></span>`;
const wordmarkHtml = `<span class="soul-wordmark">${brand.wordmark}<em>${brand.wordmarkSuffix}</em></span>`;

copy('theme.css', 'src/web/soul-theme.css');
for (const font of readdirSync(join(soul, 'fonts')))
  copy(join('fonts', font), join('public/soul/fonts', font));
copy('assets/favicon.svg', 'public/favicon.svg');
copy('assets/favicon.ico', 'public/favicon.ico');
copy('assets/apple-touch-icon.png', 'public/apple-touch-icon.png');
copy('assets/logo.png', 'public/nod-logo.png');
copy('assets/mark-light.svg', 'public/soul/mark-light.svg');
copy('assets/mark-dark.svg', 'public/soul/mark-dark.svg');

const features = [
  { from: 'features/business-profile/shared.ts', to: 'src/shared/business-profile.ts' },
  {
    from: 'features/business-profile/shared.test.ts',
    to: 'tests/business-profile-shared.test.ts',
  },
  { from: 'features/business-profile/server.ts', to: 'src/server/business-profile.ts' },
  { from: 'features/business-profile/server.test.ts', to: 'tests/business-profile.test.ts' },
  { from: 'features/business-profile/page.tsx', to: 'src/web/pages/business.tsx' },
  { from: 'features/business-profile/page.css', to: 'src/web/pages/business.css' },
  { from: 'features/business-profile/agent.ts', to: 'src/server/business-profile-agent.ts' },
  {
    from: 'features/business-profile/SKILL.md',
    to: 'src/runtime/skills/business-profile/SKILL.md',
  },
];
for (const { from, to } of features) copy(from, to);

const entry = read('src/web/main.tsx');
if (!entry.includes("import './soul-theme.css';")) {
  const imports = [...entry.matchAll(/^import '\.\/[^']+\.css';\n/gm)];
  if (!imports.length) misses.push('src/web/main.tsx: no CSS imports found');
  else {
    const last = imports.at(-1);
    const at = last.index + last[0].length;
    write(
      'src/web/main.tsx',
      `${entry.slice(0, at)}import './soul-theme.css';\n${entry.slice(at)}`,
    );
  }
}

edit('index.html', [
  ['<title>Nod</title>', `<title>${brand.name}</title>`],
  [/<span>Nod<\/span>/, wordmarkHtml],
  [/content="#fafafa"/, `content="${brand.themeColorLight}"`],
]);
edit('public/theme-init.js', [
  ["'#1e1b21'", `'${brand.themeColorDark}'`],
  ["'#fdfcfe'", `'${brand.themeColorLight}'`],
]);
edit('src/web/components/sidebar.tsx', [['<span>Nod</span>', wordmarkJsx, 'soul-wordmark']]);
edit('src/web/pages/onboarding/steps/welcome.tsx', [
  [
    '<span aria-hidden="true">Nod</span>',
    `<span aria-hidden="true">${wordmarkJsx}</span>`,
    'soul-wordmark',
  ],
  [
    'This is a preview version of Nod, developed by n8n',
    `This is a preview version of ${brand.name}`,
  ],
]);
edit('desktop/main/main.mjs', [
  [
    'updates = createDesktopUpdater({',
    'updates = nodBuild?.appUpdates === false ? undefined : createDesktopUpdater({',
    'nodBuild?.appUpdates === false',
  ],
]);
edit('desktop/ui/feedback.tsx', [["'The Nod team at n8n'", "'Our software provider, n8n'"]]);
edit('desktop/scripts/windows-installer.nsi', [
  [
    'InstallDir "$LOCALAPPDATA\\Programs\\nod"',
    'InstallDir "$LOCALAPPDATA\\Programs\\soul-agent-os"',
  ],
  ['InstallDirRegKey HKCU "Software\\nod"', 'InstallDirRegKey HKCU "Software\\soul-agent-os"'],
]);
edit('desktop/package.json', [
  ['"productName": "Nod"', `"productName": "${brand.name}"`],
  [/"description": "[^"]*"/, `"description": "${brand.tagline}"`],
]);

const textTargets = [
  ...walk('src'),
  ...walk('tests'),
  ...walk('desktop/main'),
  ...walk('desktop/preload'),
  ...walk('desktop/ui'),
  ...walk('desktop/runtime'),
  ...walk('deployment/self-host'),
  'desktop/scripts/windows-installer.nsi',
  ...walk('public').filter((path) => extname(path) === '.html' || extname(path) === '.js'),
  'index.html',
].filter((path) =>
  ['.ts', '.tsx', '.mjs', '.js', '.md', '.mdx', '.html', '.json', '.nsi', '.py', '.sh'].includes(
    extname(path),
  ),
);

const protectedTokens = [
  [/io\.n8n\.Nod/g],
  [/X-Nod-/g],
  [/previousName = 'Nod'/g],
  [/`Nod \$\{(?:candidate\.)?version\}`/g, 'desktop/main/updates.mjs'],
];
for (const path of textTargets) {
  const text = read(path);
  const kept = [];
  let next = text;
  for (const [token, only] of protectedTokens)
    if (!only || only === path)
      next = next.replace(token, (match) => `\u0000${kept.push(match) - 1}\u0000`);
  next = next.replace(/\bNod\b/g, brand.shortName);
  next = next.replace(/\u0000(\d+)\u0000/g, (_, index) => kept[Number(index)]);
  if (next !== text) write(path, next);
}

{
  const path = 'desktop/scripts/windows-installer.nsi';
  const text = read(path)
    .replace(/^Name "Soul"$/m, `Name "${brand.name}"`)
    .replace('"DisplayName" "Soul"', `"DisplayName" "${brand.name}"`)
    .replace('"Publisher" "n8n GmbH"', `"Publisher" "${brand.shortName}"`)
    .replaceAll('Software\\nod"', 'Software\\soul-agent-os"')
    .replaceAll('Uninstall\\nod"', 'Uninstall\\soul-agent-os"')
    .replaceAll('$SMPROGRAMS\\Soul\\', `$SMPROGRAMS\\${brand.name}\\`)
    .replaceAll('"$SMPROGRAMS\\Soul"', `"$SMPROGRAMS\\${brand.name}"`)
    .replaceAll('\\Soul.lnk"', `\\${brand.name}.lnk"`);
  write(path, text);
  for (const expected of [
    `Name "${brand.name}"`,
    `"DisplayName" "${brand.name}"`,
    `"Publisher" "${brand.shortName}"`,
    'WriteRegStr HKCU "Software\\soul-agent-os" "InstallDir"',
    'DeleteRegKey HKCU "Software\\soul-agent-os"',
    'Uninstall\\soul-agent-os"',
    `CreateShortcut "$SMPROGRAMS\\${brand.name}\\${brand.name}.lnk"`,
    `Delete "$SMPROGRAMS\\${brand.name}\\${brand.name}.lnk"`,
    `CreateShortcut "$DESKTOP\\${brand.name}.lnk"`,
    `Delete "$DESKTOP\\${brand.name}.lnk"`,
    `RMDir "$SMPROGRAMS\\${brand.name}"`,
  ])
    if (!text.includes(expected)) misses.push(`${path}: ${expected}`);
  for (const left of ['n8n GmbH', '\\nod"', '\\Soul.lnk', '$SMPROGRAMS\\Soul\\'])
    if (text.includes(left)) misses.push(`${path}: still contains ${left}`);
}

const desktopSources = [
  ...walk('desktop/main'),
  ...walk('desktop/preload'),
  ...walk('desktop/ui'),
  ...walk('desktop/runtime'),
]
  .filter((path) => ['.mjs', '.js', '.tsx', '.ts'].includes(extname(path)))
  .map(read)
  .join('\n');
for (const path of walk('desktop/test')) {
  if (extname(path) !== '.mjs') continue;
  const text = read(path);
  const next = text.replace(
    /(['"`/])((?:(?!\1)[^\\\n]|\\.)*?\bNod\b(?:(?!\1)[^\\\n]|\\.)*?)\1/g,
    (match, quote, body) => {
      const branded = body.replace(/\bNod\b/g, brand.shortName);
      const pieces = branded
        .split(/\$\{[^}]*\}|\\[^\s]|[\^$()[\]{}*+?|]/)
        .filter(
          (piece) =>
            piece.includes(brand.shortName) && piece.trim().length > brand.shortName.length + 2,
        );
      return pieces.length && pieces.every((piece) => desktopSources.includes(piece))
        ? `${quote}${branded}${quote}`
        : match;
    },
  );
  if (next !== text) write(path, next);
}
{
  const path = 'desktop/test/settings.test.mjs';
  if (existsSync(join(root, path)))
    write(
      path,
      read(path)
        .replace(/\/Nod (\d[\d.]*) is ready\//g, `/${brand.shortName} $1 is ready/`)
        .replace(
          'The Nod update is not signed by',
          `The ${brand.shortName} update is not signed by`,
        ),
    );
}
edit('src/web/components/attachment-frame.tsx', [[/#87003c/g, '#1a1b1f']]);
edit('src/server/computer-use.ts', [
  [
    '[/^(dev\\.nod\\.desktop(\\..+)?|',
    '[/^(os\\.soulagent\\.desktop(\\..+)?|dev\\.nod\\.desktop(\\..+)?|',
    'os\\.soulagent\\.desktop',
  ],
]);
edit('tests/sandbox.test.ts', [
  [
    "    'io.n8n.Nod',\n",
    "    'io.n8n.Nod',\n    'os.soulagent.desktop',\n    'os.soulagent.desktop.helper.renderer',\n",
    "'os.soulagent.desktop'",
  ],
]);

const standaloneCss = readFileSync(join(soul, 'standalone.css'), 'utf8')
  .replace(/\s*\n\s*/g, ' ')
  .trim();
for (const path of [
  'public/connected.html',
  'public/connection-loading.html',
  'src/shared/sign-in-page.ts',
])
  edit(path, [['</style>', `${standaloneCss}\n</style>`, '/* soul-standalone */']]);

for (const name of readdirSync(join(root, '.github/workflows'))) {
  if (name.startsWith('soul-')) continue;
  rmSync(join(root, '.github/workflows', name));
  changed.add(`.github/workflows/${name}`);
}
copy('README.md', 'README.md');
copy('MODIFICATIONS.md', 'MODIFICATIONS.md');
applyBusinessProfileHooks(edit);

if (misses.length) {
  console.error('Soul branding: these hooks no longer match upstream and need a look:');
  for (const miss of misses) console.error(`  - ${miss}`);
  process.exitCode = 1;
}
console.log(`Soul branding applied to ${changed.size} files.`);
for (const path of [...changed].sort()) console.log(`  ${relative(root, join(root, path))}`);
