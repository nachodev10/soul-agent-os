export function applyBusinessProfileHooks(edit) {
  const importLine = "import { createBusinessProfile } from './business-profile.ts';";
  const createLine = '  const businessProfile = createBusinessProfile({ pool, ownerId, memory });';
  const routesLine = '  businessProfile.registerRoutes(app);';
  edit('src/server/composition.ts', [
    [
      "import { createPostgresObjectStore } from './object-storage.ts';\n",
      `import { createPostgresObjectStore } from './object-storage.ts';\n${importLine}\n`,
      importLine,
    ],
    [
      '  const onboardingProfile = createOnboardingProfile({\n',
      `${createLine}\n  await businessProfile.initialize();\n  const onboardingProfile = createOnboardingProfile({\n`,
      createLine,
    ],
    [
      '  onboardingProfile.registerRoutes(app);\n',
      `  onboardingProfile.registerRoutes(app);\n${routesLine}\n`,
      routesLine,
    ],
  ]);
  const navigationImport = "import { Building2 } from 'lucide-react';";
  const businessItem = "  { path: '/business', label: 'Business', key: '2', icon: Building2 },";
  edit('src/web/lib/navigation.ts', [
    [
      /^(import \{[^}]*\} from '\.\.\/components\/icons';\n)/,
      `$1${navigationImport}\n`,
      navigationImport,
    ],
    [
      "  { path: '/tasks', label: 'Scheduled', key: '2', icon: CalendarClock },\n  { path: '/apps', label: 'Apps', key: '3', icon: Blocks },\n  { path: '/channels', label: 'Channels', key: '4', icon: Send },\n  { path: '/usage', label: 'Usage', key: '5', icon: Gauge },\n  { path: '/vault', label: 'Vault', key: '6', icon: Vault },\n",
      `${businessItem}\n  { path: '/tasks', label: 'Scheduled', key: '3', icon: CalendarClock },\n  { path: '/apps', label: 'Apps', key: '4', icon: Blocks },\n  { path: '/channels', label: 'Channels', key: '5', icon: Send },\n  { path: '/usage', label: 'Usage', key: '6', icon: Gauge },\n  { path: '/vault', label: 'Vault', key: '7', icon: Vault },\n`,
      businessItem,
    ],
  ]);
  const appImport = "import { Business } from './pages/business';";
  const appRoute = "{path === '/business' && <Business onAsk={askInChat} />}";
  edit('src/web/app.tsx', [
    [
      "import { Apps } from './pages/apps';\n",
      `import { Apps } from './pages/apps';\n${appImport}\n`,
      appImport,
    ],
    [
      "            {path === '/apps' && (\n",
      `            ${appRoute}\n            {path === '/apps' && (\n`,
      appRoute,
    ],
  ]);
  const cssImport = "import './pages/business.css';";
  edit('src/web/main.tsx', [
    ["import './soul-theme.css';\n", `${cssImport}\nimport './soul-theme.css';\n`, cssImport],
  ]);
}
