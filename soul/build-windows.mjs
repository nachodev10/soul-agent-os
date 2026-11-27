import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

const { values } = parseArgs({
  options: { base: { type: 'string' }, source: { type: 'string' }, out: { type: 'string' } },
});
if (!values.base || !values.source || !values.out)
  throw new Error(
    'Usage: node soul/build-windows.mjs --base <extracted dir> --source <sha> --out <dir>',
  );
if (!/^[0-9a-f]{40}$/.test(values.source))
  throw new Error(`--source must be a full commit SHA, got "${values.source}"`);

const repo = dirname(dirname(fileURLToPath(import.meta.url)));
const brand = JSON.parse(readFileSync(join(repo, 'soul/brand.json'), 'utf8'));
const base = resolve(values.base);
const out = resolve(values.out);
const work = resolve(process.env.SOUL_BUILD_DIR || join(tmpdir(), 'soul-agent-os-windows'));
const src = join(work, 'source');
const app = join(work, 'app');
const tools = join(work, 'tools');
const icon = join(work, 'soul.ico');
const installer = join(out, 'soul-agent-os-setup-x64.exe');

const run = (command, args, cwd = repo) => {
  const shell = ['npm', 'pnpm'].includes(command);
  const result = spawnSync(command, args, { cwd, stdio: 'inherit', shell });
  if (result.status !== 0)
    throw new Error(
      `${command} ${args.join(' ')} failed with exit code ${result.status}${result.error ? `: ${result.error.message}` : ''}`,
    );
};
const sha256 = (file) => createHash('sha256').update(readFileSync(file)).digest('hex');
const rceditHash = '3e7801db1a5edbec91b49a24a094aad776cb4515488ea5a4ca2289c400eade2a';
const replace = (from, to) => {
  rmSync(to, { recursive: true, force: true });
  mkdirSync(dirname(to), { recursive: true });
  cpSync(from, to, { recursive: true });
};

for (const required of ['nod.exe', 'resources/app/package.json', 'resources/engine'])
  if (!existsSync(join(base, required)))
    throw new Error(`The extracted installer at ${base} has no ${required}`);
const version = JSON.parse(readFileSync(join(base, 'resources/app/package.json'), 'utf8')).version;
mkdirSync(work, { recursive: true });

console.log(`Source: ${values.source}`);
run('git', [
  'fetch',
  '-q',
  '--no-tags',
  '--depth=1',
  'https://github.com/n8n-io/nod.git',
  values.source,
]);
rmSync(src, { recursive: true, force: true });
run('git', ['worktree', 'prune']);
run('git', ['-c', 'core.longpaths=true', 'worktree', 'add', '-q', '--detach', src, values.source]);
replace(join(repo, 'soul'), join(src, 'soul'));
run(process.execPath, ['soul/apply.mjs'], src);
run('pnpm', ['install', '--frozen-lockfile'], src);
run('pnpm', ['exec', 'vite', 'build', '--logLevel', 'error'], src);
const { buildDesktopUI } = await import(
  pathToFileURL(join(src, 'desktop/scripts/build-ui.mjs')).href
);
await buildDesktopUI(join(src, 'dist/desktop-ui'));

console.log('Copying the official application.');
rmSync(app, { recursive: true, force: true });
const skipped = [join(base, '$PLUGINSDIR'), join(base, 'Uninstall.exe')];
cpSync(base, app, { recursive: true, filter: (path) => !skipped.includes(resolve(path)) });

const engine = join(app, 'resources/engine');
for (const path of ['src', 'dist/web', 'docs/src/content/docs'])
  replace(join(src, path), join(engine, path));
rmSync(join(engine, 'src/web'), { recursive: true, force: true });
for (const file of [
  'desktop/main/engine.mjs',
  'desktop/main/feedback.mjs',
  'desktop/main/system-certificates.mjs',
  'desktop/main/onepassword.mjs',
  'desktop/runtime/index.mjs',
  'desktop/runtime/assets.mjs',
  'desktop/runtime/guest-config.mjs',
  'desktop/runtime/database.mjs',
  'desktop/runtime/windows.mjs',
  'desktop/runtime/protect-profile.ps1',
])
  if (existsSync(join(engine, file))) cpSync(join(src, file), join(engine, file));
const resources = join(app, 'resources/app');
for (const path of ['main', 'preload']) replace(join(src, 'desktop', path), join(resources, path));
replace(join(src, 'dist/desktop-ui'), join(resources, 'ui'));
const packageFile = join(resources, 'package.json');
const pkg = JSON.parse(readFileSync(packageFile, 'utf8'));
pkg.productName = brand.name;
pkg.description = brand.tagline;
pkg.nodBuild = { ...pkg.nodBuild, appUpdates: false };
writeFileSync(packageFile, JSON.stringify(pkg, null, 2));

console.log('Branding nod.exe.');
run('npm', [
  'install',
  '--prefix',
  tools,
  '--no-save',
  '--no-audit',
  '--no-fund',
  '--ignore-scripts',
  'png-to-ico@3.0.2',
  'rcedit@5.0.2',
]);
const { default: pngToIco } = await import(
  pathToFileURL(join(tools, 'node_modules/png-to-ico/index.js')).href
);
writeFileSync(icon, await pngToIco(join(repo, 'soul/assets/logo.png')));
const rcedit = join(tools, 'node_modules/rcedit/bin/rcedit-x64.exe');
if (sha256(rcedit) !== rceditHash)
  throw new Error(
    `rcedit-x64.exe has SHA-256 ${sha256(rcedit)}, expected ${rceditHash} (electron/rcedit v2.0.0)`,
  );
run(rcedit, [
  join(app, 'nod.exe'),
  '--set-icon',
  icon,
  '--set-version-string',
  'ProductName',
  brand.name,
  '--set-version-string',
  'FileDescription',
  brand.name,
  '--set-version-string',
  'CompanyName',
  brand.shortName,
  '--set-version-string',
  'LegalCopyright',
  '',
]);

const nsis =
  process.env.NOD_NSIS ||
  join(process.env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)', 'NSIS/makensis.exe');
if (!existsSync(nsis))
  throw new Error(`makensis was not found at ${nsis}. Install NSIS or set NOD_NSIS.`);
mkdirSync(out, { recursive: true });
console.log(`Building the installer for version ${version}.`);
run(nsis, [
  '/V2',
  `/DAPP_DIR=${app}`,
  `/DOUTPUT=${installer}`,
  `/DVERSION=${version}`,
  `/DICON=${icon}`,
  join(src, 'desktop/scripts/windows-installer.nsi'),
]);
const hash = sha256(installer);
writeFileSync(`${installer}.sha256`, `${hash}  soul-agent-os-setup-x64.exe\n`);
console.log(`Installer: ${installer}`);
console.log(`SHA-256: ${hash}`);
