import assert from 'node:assert/strict';
import test from 'node:test';
import {
  businessChangesSchema,
  businessFieldPaths,
  businessProfileNote,
  legalPaths,
  sniffImage,
} from '../src/shared/business-profile.ts';

test('sniffImage recognises jpeg, png and webp by their bytes', () => {
  assert.equal(sniffImage(Uint8Array.from([0xff, 0xd8, 0xff, 0xe0, 0])), 'image/jpeg');
  assert.equal(sniffImage(Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d])), 'image/png');
  const webp = new TextEncoder().encode('RIFF\0\0\0\0WEBPVP8 ');
  assert.equal(sniffImage(webp), 'image/webp');
});

test('sniffImage rejects html, empty files and gif', () => {
  assert.equal(sniffImage(new TextEncoder().encode('<html></html>')), null);
  assert.equal(sniffImage(new Uint8Array()), null);
  assert.equal(sniffImage(new TextEncoder().encode('GIF89a......')), null);
});

test('businessChangesSchema rejects unknown paths, oversized short fields and empty objects', () => {
  assert.equal(businessFieldPaths.length, 23);
  assert.equal(legalPaths.length, 4);
  assert.equal(businessChangesSchema.safeParse({ 'legal.passport': 'x' }).success, false);
  assert.equal(
    businessChangesSchema.safeParse({ 'identity.name': 'a'.repeat(201) }).success,
    false,
  );
  assert.equal(businessChangesSchema.safeParse({}).success, false);
  assert.equal(
    businessChangesSchema.safeParse({ 'identity.description': 'a'.repeat(2000) }).success,
    true,
  );
  assert.equal(businessChangesSchema.safeParse({ 'location.city': null }).success, true);
});

test('businessProfileNote leaves out tax id and representative and is empty for an empty profile', () => {
  const note = businessProfileNote({
    identity: { name: 'Hotel Andes', industry: 'a hotel' },
    legal: { taxId: '76.123.456-7', legalRepresentative: 'Ana Rojas', legalName: 'Andes SpA' },
    location: { city: 'Puerto Varas', country: 'Chile' },
  });
  assert.match(note, /Hotel Andes/);
  assert.match(note, /Puerto Varas/);
  assert.doesNotMatch(note, /76\.123\.456-7/);
  assert.doesNotMatch(note, /Ana Rojas/);
  assert.equal(businessProfileNote({}), '');
});
