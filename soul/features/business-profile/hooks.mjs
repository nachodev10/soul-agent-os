export function applyBusinessProfileHooks(edit) {
  const toolText =
    '\\nbusiness_profile_get {} reads the business profile, its revision, sources and photos. business_profile_update {revision, changes:{path:value|null}, urls?:{path:url}} proposes changes to the revision you read; each path is section.field, such as identity.name or contact.phone; legal fields need the url of the page they came from. business_profile_add_photo {workspaceFile, caption?, sourceUrl?} adds a downloaded image. Never invent details; leave a field empty when no page states it.';
  const presentationTitles =
    "  ['NOD_business_profile_update', 'Update the business profile'],\n  ['NOD_business_profile_add_photo', 'Add a business photo'],\n";
  const presentationTarget = `    if (action === 'NOD_business_profile_update')
      return Object.keys((args.changes ?? {}) as Record<string, unknown>).join(', ');
    if (action === 'NOD_business_profile_add_photo')
      return typeof args.caption === 'string' && args.caption.trim()
        ? quoted(args.caption.trim())
        : 'photo';
`;
  const importLine = "import { createBusinessProfile } from './business-profile.ts';";
  const createLine = '  const businessProfile = createBusinessProfile({ pool, ownerId, memory });';
  const routesLine = '  businessProfile.registerRoutes(app);';
  const agentImportLine = "import { createBusinessAgent } from './business-profile-agent.ts';";
  const agentLine = '  const businessAgent = createBusinessAgent({';
  const agentCreate = `${agentLine}
    profile: businessProfile,
    trust: () => trust,
    approvals: () => approvals,
    readWorkspaceFile: (turn, path, maxBytes) =>
      workspace.readArtifact(turn.threadId, path, maxBytes, 'attachment'),
  });
`;
  const agentRequest = "        if (action.startsWith('business_profile_'))\n";
  const agentRequestCall = `${agentRequest}          return businessAgent.request(action, args, { turn, provenance, signal, admit });
`;
  const agentExecute =
    "            : action === 'NOD_limits_update' || action.startsWith('NOD_business_profile_')\n";
  const agentExecuteCall = `${agentExecute}              ? withTurnLock(turnLock, (client) =>
                  action === 'NOD_limits_update'
                    ? ledger.setLimits(args, 'agent', client)
                    : businessAgent.execute(action, args, provenance),
                )
`;
  const agentValidate =
    "      if (action.startsWith('NOD_business_profile_')) businessAgent.validate(action, args);\n";
  edit('src/runtime/tools.ts', [
    [
      "  'bug_report_send',\n] as const;\n",
      "  'bug_report_send',\n  'business_profile_get',\n  'business_profile_update',\n  'business_profile_add_photo',\n] as const;\n",
      "  'business_profile_get',\n",
    ],
    [
      'and only after they reply to send it.",\n',
      `and only after they reply to send it.${toolText}",\n`,
      toolText,
    ],
  ]);
  edit('src/server/action-presentation.ts', [
    [
      "  ['NOD_limits_update', 'Change spending limits'],\n",
      `${presentationTitles}  ['NOD_limits_update', 'Change spending limits'],\n`,
      presentationTitles,
    ],
    [
      "    if (action === 'NOD_limits_update')\n      return [\n",
      `${presentationTarget}    if (action === 'NOD_limits_update')\n      return [\n`,
      presentationTarget,
    ],
  ]);
  edit('src/server/composition.ts', [
    [
      "import { createPostgresObjectStore } from './object-storage.ts';\n",
      `import { createPostgresObjectStore } from './object-storage.ts';\n${importLine}\n`,
      importLine,
    ],
    [
      "import { createPostgresObjectStore } from './object-storage.ts';\n",
      `import { createPostgresObjectStore } from './object-storage.ts';\n${agentImportLine}\n`,
      agentImportLine,
    ],
    [
      '  const onboardingProfile = createOnboardingProfile({\n',
      `${createLine}\n  await businessProfile.initialize();\n  const onboardingProfile = createOnboardingProfile({\n`,
      createLine,
    ],
    [
      '  await businessProfile.initialize();\n',
      `  await businessProfile.initialize();\n${agentCreate}`,
      agentLine,
    ],
    [
      "        if (action === 'limits_update') {\n",
      `${agentRequestCall}        if (action === 'limits_update') {\n`,
      agentRequest,
    ],
    [
      "            : action === 'NOD_limits_update'\n              ? withTurnLock(turnLock, (client) => ledger.setLimits(args, 'agent', client))\n",
      agentExecuteCall,
      agentExecute,
    ],
    [
      "      if (action === 'NOD_limits_update') limitsInput.parse(args);\n",
      `${agentValidate}      else if (action === 'NOD_limits_update') limitsInput.parse(args);\n`,
      agentValidate,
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
