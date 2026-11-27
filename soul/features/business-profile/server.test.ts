import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import test from 'node:test';
import pg from 'pg';
import { photoMaxBytes, photoMaxCount } from '../src/shared/business-profile.ts';
import { createBusinessProfile } from '../src/server/business-profile.ts';

const png = Buffer.concat([
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  Buffer.from(Array.from({ length: 64 }, (_, index) => (index * 7) % 256)),
]);

type Note = { area: string; slug: string; text: string };
type Context = {
  open: (ownerId: string) => Promise<ReturnType<typeof createBusinessProfile>>;
  restated: Note[][];
};
type Failure = Error & { statusCode?: number };

const databaseTest = (name: string, run: (context: Context) => Promise<void>) =>
  test(name, { skip: !process.env.TEST_DATABASE_URL, timeout: 30_000 }, async (t) => {
    const schema = `test_business_profile_${randomUUID().replaceAll('-', '').slice(0, 16)}`;
    const admin = new pg.Pool({ connectionString: process.env.TEST_DATABASE_URL });
    await admin.query(`CREATE SCHEMA ${schema}`);
    const url = new URL(process.env.TEST_DATABASE_URL!);
    url.searchParams.set('options', `-c search_path=${schema}`);
    const pool = new pg.Pool({ connectionString: url.href });
    t.after(async () => {
      await pool.end();
      await admin.query(`DROP SCHEMA ${schema} CASCADE`);
      await admin.end();
    });
    const restated: Note[][] = [];
    const memory = {
      enabled: async () => true,
      restate: async (raw: unknown) => {
        const notes = raw as Note[];
        restated.push(notes);
        return {} as never;
      },
    };
    const open = async (ownerId: string) => {
      const profile = createBusinessProfile({ pool, ownerId, memory });
      await profile.initialize();
      return profile;
    };
    await run({ open, restated });
  });

const status = (code: number) => (error: Failure) => error.statusCode === code;

databaseTest('owners never see each other’s profile', async ({ open }) => {
  const a = await open('owner-a');
  const b = await open('owner-b');
  await a.save({ 'location.city': 'Puerto Varas' }, 'owner', { expectedRevision: null });
  const photo = await a.addPhoto(png, { by: 'owner' });
  const seen = await b.read();
  assert.equal(seen.profile.location.city, null);
  assert.equal(seen.revision, null);
  assert.deepEqual(seen.photos, []);
  assert.equal(await b.photo(photo.id), undefined);
  assert.ok(await a.photo(photo.id));
});

databaseTest('owner save records the owner as the source', async ({ open }) => {
  const profile = await open('owner-a');
  await profile.save({ 'location.city': 'Puerto Varas' }, 'owner', { expectedRevision: null });
  const read = await profile.read();
  assert.equal(read.profile.location.city, 'Puerto Varas');
  assert.equal(read.sources['location.city']?.by, 'owner');
});

databaseTest('a stale revision is refused', async ({ open }) => {
  const profile = await open('owner-a');
  const first = await profile.save({ 'location.city': 'Puerto Varas' }, 'owner', {
    expectedRevision: null,
  });
  await profile.save({ 'location.city': 'Frutillar' }, 'owner', {
    expectedRevision: first.revision,
  });
  await assert.rejects(
    profile.save({ 'location.city': 'Osorno' }, 'owner', { expectedRevision: first.revision }),
    status(409),
  );
  await assert.rejects(
    profile.save({ 'location.city': 'Osorno' }, 'owner', { expectedRevision: null }),
    status(409),
  );
  assert.equal((await profile.read()).profile.location.city, 'Frutillar');
});

databaseTest(
  'photos keep their bytes and refuse disguised or oversized files',
  async ({ open }) => {
    const profile = await open('owner-a');
    const stored = await profile.addPhoto(png, { by: 'owner', caption: 'Front door' });
    const back = await profile.photo(stored.id);
    assert.equal(back?.mimeType, 'image/png');
    assert.deepEqual(Buffer.from(back!.bytes), png);
    assert.equal((await profile.read()).photos.length, 1);
    await assert.rejects(
      profile.addPhoto(Buffer.from('<html><body>not a photo</body></html>'), { by: 'owner' }),
      status(415),
    );
    const oversized = Buffer.alloc(photoMaxBytes + 1);
    png.copy(oversized);
    await assert.rejects(profile.addPhoto(oversized, { by: 'owner' }), status(413));
    for (let index = 1; index < photoMaxCount; index += 1)
      await profile.addPhoto(png, { by: 'agent', sourceUrl: 'https://example.com/a.png' });
    await assert.rejects(profile.addPhoto(png, { by: 'owner' }), status(409));
    assert.equal((await profile.read()).photos.length, photoMaxCount);
    await profile.removePhoto(stored.id);
    assert.equal(await profile.photo(stored.id), undefined);
  },
);

databaseTest('saving restates the business memory note', async ({ open, restated }) => {
  const profile = await open('owner-a');
  await profile.save({ 'location.city': 'Puerto Varas', 'legal.taxId': '76.123.456-7' }, 'owner', {
    expectedRevision: null,
  });
  const note = restated.at(-1)?.[0];
  assert.equal(note?.area, 'about');
  assert.equal(note?.slug, 'business');
  assert.match(note!.text, /Puerto Varas/);
  assert.doesNotMatch(note!.text, /76\.123\.456-7|taxId/);
});
