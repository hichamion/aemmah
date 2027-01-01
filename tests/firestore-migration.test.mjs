// The Firestore → Supabase migration (scripts/migration/transform.mjs + public.import_firestore_snapshot) on a
// synthetic export: complete rows, files out of the rows, re-runs that follow updates and deletions, counters kept
// as they were, and the lock after the cutover.
import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { loadExport, sniff, transform } from '../scripts/migration/transform.mjs';
import { compareTables, importLocal } from '../scripts/migration/sync-to-supabase.mjs';

const ROOT = 'projects/p/databases/d/documents';
const s = (v) => ({ stringValue: v });
const i = (v) => ({ integerValue: String(v) });
const b = (v) => ({ booleanValue: v });
const arr = (...v) => ({ arrayValue: { values: v } });
const map = (o) => ({ mapValue: { fields: o } });

const JPEG = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(200, 7)]);
const PDF = Buffer.concat([Buffer.from('%PDF-1.4\n'), Buffer.alloc(1500, 1)]);
const MP3 = Buffer.concat([Buffer.from('ID3'), Buffer.alloc(300, 2)]);
const IMAM = 'imamUid000000000000000000001';
const MOSQUE_OWNER = 'mosqueUid0000000000000000002';

function baseExport() {
  const pdf64 = PDF.toString('base64');
  return {
    users: [
      [IMAM, { uid: s(IMAM), email: s('i@example.com'), displayName: s('Imam'), provider: s('google'), role: s('imam'), verified: b(false), createdAt: s('2026-12-01T10:00:00.000Z'), privacyAcceptedAt: s('2026-12-01T10:00:00.000Z'), onboardingCompleted: b(true) }],
      [MOSQUE_OWNER, { uid: s(MOSQUE_OWNER), email: s('m@example.com'), displayName: s('Mosque'), provider: s('password'), role: s('mosque'), verified: b(true), createdAt: s('2026-12-02T10:00:00.000Z') }],
    ],
    imams: [[IMAM, {
      ownerUid: s(IMAM), name: s('Imam'), age: i(40), country: s('Berlin'), titles: arr(s('إمام')), experiences: arr(map({ title: s('Imam'), place: s('X') })),
      hasVisa: s('no'), visaDetails: s(''), hasCerts: s('yes'), degree: s(''), riwaya: s('حفص'), languages: s(''), germanLevel: s(''), youtubeUrl: s(''),
      cvText: s(''), availabilityState: s('available_now'), ramadanNote: s(''), availableAfterDate: s(''), photo: s(`data:image/jpeg;base64,${JPEG.toString('base64')}`),
      certsFilePath: s(`privateDocs/${IMAM}_certs`), certsFileName: s('c.pdf'), approvalStatus: s('approved'), isVerified: b(true),
      recitationMeta: map({ kind: s('fatiha'), title: s('F'), durationSec: i(30), visibility: s('members'), createdAt: s('2026-12-03T10:00:00.000Z') }),
      createdAt: s('2026-12-01T11:00:00.000Z'), updatedAt: s('2026-12-03T11:00:00.000Z'),
    }]],
    imamContacts: [[IMAM, { ownerUid: s(IMAM), phone: s('+49 1'), whatsapp: s(''), email: s('') }]],
    privateDocs: [[`${IMAM}_certs`, { ownerUid: s(IMAM), imamId: s(IMAM), kind: s('certs'), name: s('c.pdf'), mime: s('application/pdf'), size: i(PDF.length), chunkCount: i(2), createdAt: s('2026-12-03T10:00:00.000Z') }]],
    'privateDocs/chunks': [[`${IMAM}_certs/chunks/0`, { data: s(pdf64.slice(0, 1000)) }], [`${IMAM}_certs/chunks/1`, { data: s(pdf64.slice(1000)) }]],
    recitations: [[IMAM, { ownerUid: s(IMAM), audio: s(`data:audio/mpeg;base64,${MP3.toString('base64')}`), kind: s('fatiha'), title: s('F'), durationSec: { doubleValue: 30 }, visibility: s('members'), createdAt: s('2026-12-03T10:00:00.000Z') }]],
    mosques: [['mosque1', { ownerUid: s(MOSQUE_OWNER), mosqueName: s('Masjid'), legalName: s(''), country: s('DE'), city: s('Bonn'), fullAddress: s(''), lookingType: s(''), riwayaRequired: s(''), activeState: s('active'), requirements: arr(), details: s(''), salaryAndBenefits: s(''), housingProvided: b(false), photo: s(''), approvalStatus: s('approved'), createdAt: s('2026-12-02T11:00:00.000Z') }]],
    mosqueContacts: [['mosque1', { ownerUid: s(MOSQUE_OWNER), contactPerson: s('A'), phone: s('1'), whatsapp: s(''), email: s('') }]],
    messages: [['msg1', { participants: arr(s(IMAM), s(MOSQUE_OWNER)), senderUid: s(IMAM), senderType: s('imam'), senderName: s('Imam'), receiverUid: s(MOSQUE_OWNER), receiverType: s('mosque'), receiverName: s('Mosque'), subject: s('Hi'), content: s('Hello'), sentAt: s('2026-12-04T10:00:00.000Z'), isRead: b(false), category: s('direct_inquiry') }]],
    posts: [['post1', { authorUid: s(IMAM), authorName: s('Imam'), authorImamId: s(IMAM), type: s('article'), category: s(''), title: s('T'), body: s('B'), images: arr(s('media1')), files: arr(map({ id: s('file1'), name: s('a.pdf'), size: i(PDF.length) })), poll: { nullValue: null }, pollCounts: arr(), status: s('published'), pinned: b(true), inLibrary: b(false), libraryCategory: s(''), likeCount: i(1), dislikeCount: i(0), commentCount: i(1), lastCommentId: s('c1'), createdAt: s('2026-12-05T10:00:00.000Z'), updatedAt: s('2026-12-05T10:00:00.000Z'), publishedAt: s('2026-12-05T10:00:00.000Z') }]],
    'posts/votes': [[`post1/votes/${MOSQUE_OWNER}`, { value: i(1) }]],
    'posts/comments': [['post1/comments/c1', { authorUid: s(IMAM), authorName: s('Imam'), authorImamId: s(IMAM), body: s('C'), parentId: s(''), createdAt: s('2026-12-05T11:00:00.000Z') }]],
    media: [['media1', { ownerUid: s(IMAM), data: s(`data:image/jpeg;base64,${JPEG.toString('base64')}`), createdAt: s('2026-12-05T10:00:00.000Z') }]],
    files: [['file1', { ownerUid: s(IMAM), name: s('a.pdf'), size: i(PDF.length), chunkCount: i(1), mime: s('application/pdf'), createdAt: s('2026-12-05T10:00:00.000Z') }]],
    'files/chunks': [['file1/chunks/0', { data: s(PDF.toString('base64')) }]],
    'users/saved': [[`${IMAM}/saved/post1`, { savedAt: s('2026-12-05T12:00:00.000Z'), folder: s('') }], [`${IMAM}/saved/gone`, { savedAt: s('2026-12-05T12:00:00.000Z'), folder: s('') }]],
    visits: [['v1', { at: { timestampValue: '2026-12-06T10:00:00.123456Z' } }]],
    communitySettings: [['main', { postingEnabled: b(true), hadithEmbedUrl: s('https://example.com/h') }]],
    siteSettings: [['support', { enabled: b(true), handle: s('Aemmah'), people: s('5,10'), mosques: s('50') }], ['home', { showDefaultSlides: b(false) }]],
    profileEdits: [['edit1', { targetType: s('imam'), targetId: s(IMAM), targetName: s('Imam'), ownerUid: s(IMAM), editorUid: s(IMAM), at: s('2026-12-30T10:00:00.000Z'), changes: map({ age: map({ before: i(39), after: i(40), had: b(true) }) }), photoChanged: b(true), reviewedAt: s('2026-12-31T10:00:00.000Z'), reviewedBy: s('admin'), revertedAt: { nullValue: null } }]],
    jobState: [['welcome-new-imams', { createdAt: s('2026-12-06T10:00:00.000Z'), updatedAt: s('2026-12-06T10:00:00.000Z') }]],
  };
}

async function writeExport(dir, data) {
  const counts = {};
  for (const [kind, docs] of Object.entries(data)) {
    counts[kind] = docs.length;
    const top = kind.split('/')[0];
    const lines = docs.map(([path, fields]) => JSON.stringify({ name: `${ROOT}/${top}/${path}`, createTime: '2026-12-01T00:00:00Z', updateTime: '2026-12-07T00:00:00Z', fields }));
    await writeFile(join(dir, `${kind.replace(/\//g, '__')}.ndjson`), lines.join('\n') + '\n');
  }
  await writeFile(join(dir, 'manifest.json'), JSON.stringify({ startedAt: '2026-12-07T00:00:00Z', finishedAt: '2026-12-07T00:01:00Z', counts }));
}

let dir;
test.before(async () => {
  dir = await mkdtemp(join(tmpdir(), 'aemmah-export-'));
});
test.after(async () => rm(dir, { recursive: true, force: true }));

test('files leave the rows: photos, documents in chunks, recitations and community media become objects', async () => {
  await writeExport(dir, baseExport());
  const { tables, files, report } = transform(loadExport(dir), { supabaseUrl: 'https://x.supabase.co' });
  assert.equal(sniff(JPEG), 'image/jpeg');
  assert.deepEqual(files.map((f) => f.bucket).sort(), ['community', 'community', 'photos', 'private-docs', 'recitations']);
  const doc = files.find((f) => f.bucket === 'private-docs');
  assert.ok(Buffer.from(doc.base64, 'base64').equals(PDF), 'the chunks are joined in order');
  assert.match(doc.path, new RegExp(`^${IMAM}/${IMAM}_certs-[0-9a-f]{16}\\.pdf$`));
  const imam = tables.imams[0];
  assert.match(imam.photo_path, new RegExp(`^${IMAM}/imam-${IMAM}-[0-9a-f]{16}\\.jpg$`));
  assert.equal(JSON.stringify(tables).includes('base64'), false, 'no base64 left in any row');
  assert.equal(tables.users[0].legacy.onboardingCompleted, true, 'fields of older versions are kept');
  assert.deepEqual(tables.community_settings[0].extra, { hadithEmbedUrl: 'https://example.com/h' });
  assert.deepEqual(report.skipped.map((x) => x.reason), ['saved post that no longer exists']);
  assert.deepEqual(report.unmappedFields, {});
});

test('a damaged document (missing chunk) is reported and kept out', async () => {
  const data = baseExport();
  data['privateDocs/chunks'].pop();
  await writeExport(dir, data);
  const { tables, report } = transform(loadExport(dir), { supabaseUrl: 'https://x.supabase.co' });
  assert.equal(tables.private_docs.length, 0);
  assert.match(report.fileProblems[0].problem, /chunks 1 missing/);
});

test('re-runs follow updates and deletions; counters are imported as they were; the cutover closes the import', async () => {
  await writeExport(dir, baseExport());
  let { tables } = transform(loadExport(dir), { supabaseUrl: 'https://x.supabase.co' });
  const first = await importLocal(tables, { run: 1 });
  const db = first.db;
  assert.deepEqual(compareTables(tables, first.actual), []);
  const post = first.actual.posts[0];
  assert.deepEqual([post.like_count, post.comment_count, post.pinned], [1, 1, true], 'counters and flags as in Firestore');
  assert.equal(first.actual.users.find((u) => u.uid === MOSQUE_OWNER).verified, true);
  assert.equal(first.actual.imams[0].recitation_meta.visibility, 'members');
  assert.equal(first.actual.visits[0].at.startsWith('2026-12-06T10:00:00.123'), true);

  // Meanwhile in Firestore: the message is read, the mosque deleted, a new feedback arrives.
  const data = baseExport();
  data.messages[0][1].isRead = b(true);
  data.messages[0][1].readAt = s('2026-12-08T10:00:00.000Z');
  delete data.mosques;
  delete data.mosqueContacts;
  data.feedback = [['fb1', { kind: s('message'), name: s('V'), email: s(''), message: s('A message of ten+'), createdAt: s('2026-12-08T10:00:00.000Z'), status: s('new') }]];
  await writeExport(dir, data);
  for (const f of ['mosques', 'mosqueContacts']) await rm(join(dir, `${f}.ndjson`));
  ({ tables } = transform(loadExport(dir), { supabaseUrl: 'https://x.supabase.co' }));
  const second = await importLocal(tables, { run: 2 }, db);
  assert.deepEqual(compareTables(tables, second.actual), []);
  assert.equal(second.actual.mosques.length, 0);
  assert.equal(second.actual.mosque_contacts.length, 0);
  assert.equal(second.actual.messages[0].is_read, true);
  assert.equal(second.actual.feedback.length, 1);
  assert.equal(second.actual.posts[0].like_count, 1, 'a re-run does not count votes twice');
  assert.equal(second.result.mosques.deleted, 1);
  assert.equal((await db.query("select data -> 'run' r from public.job_state where id = 'migration:firestore-import'")).rows[0].r, 2);

  await db.query(`insert into public.job_state (id, data) values ('migration:cutover', '{"done": true}')`);
  await assert.rejects(importLocal(tables, { run: 3 }, db), /import is closed/);
  await db.close();
});

test('rollback mapping: rows → Firestore documents → rows is exact, files included', async () => {
  const { toFirestoreDocs, encodeFields } = await import('../scripts/migration/reverse.mjs');
  await writeExport(dir, baseExport());
  const a = transform(loadExport(dir), { supabaseUrl: 'https://x.supabase.co' });
  const files = new Map(a.files.map((f) => [`${f.bucket}/${f.path}`, Buffer.from(f.base64, 'base64')]));
  const docs = toFirestoreDocs(a.tables, (bucket, path) => files.get(`${bucket}/${path}`), { supabaseUrl: 'https://x.supabase.co' });
  const back = await mkdtemp(join(tmpdir(), 'aemmah-back-'));
  const byKind = {};
  for (const [path, fields] of docs) {
    const kind = path.split('/').filter((_, n) => n % 2 === 0).join('/');
    (byKind[kind] ??= []).push([path.split('/').slice(1).join('/'), encodeFields(fields)]);
  }
  await writeExport(back, byKind);
  const b = transform(loadExport(back), { supabaseUrl: 'https://x.supabase.co' });
  assert.deepEqual(compareTables(a.tables, b.tables), []);
  assert.deepEqual(b.files.map((f) => f.sha256).sort(), a.files.map((f) => f.sha256).sort());
  assert.equal(docs.get(`privateDocs/${IMAM}_certs/chunks/0`).data.length > 0, true);
  await rm(back, { recursive: true, force: true });
});

test('frozen Firestore rules: every read kept, every write removed, comments and strings intact', async () => {
  const { freezeRules } = await import('../scripts/migration/freeze-firestore-rules.mjs');
  const src = `match /a/{id} {
      allow read, update, delete: if isAdmin(); // a comment; with a semicolon
      allow create: if incoming().x.matches('data:image/(jpeg|png);base64,.+')
        // allow write: in a comment
        && ok();
      allow get: if true;
    }`;
  const out = freezeRules(src);
  assert.match(out, /allow read: if isAdmin\(\);/);
  assert.match(out, /allow get: if false; \/\* frozen: create \*\//);
  assert.match(freezeRules('match /b/{id} { allow write: if true; }'), /\{ allow get: if false;/);
  assert.match(out, /allow get: if true;/);
  assert.doesNotMatch(out.replace(/\/\/.*$/gm, ''), /allow[^;]*\b(create|update|delete|write)\b/);
});
