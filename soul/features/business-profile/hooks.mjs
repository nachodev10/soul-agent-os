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
}
