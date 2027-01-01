// Security tests of the Supabase schema (supabase/migrations/20261217100000_app_schema.sql) in PGlite:
// every table and function is checked as a visitor, as members of each kind and as admins, mirroring firestore.rules.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { PGlite } from '@electric-sql/pglite';

const ISS = 'https://securetoken.google.com/applied-sunspot-701dl';
const AUD = 'applied-sunspot-701dl';
let db;

const people = {
  imamA: { uid: 'imamA0000000000000000000001' }, // approved imam
  imamB: { uid: 'imamB0000000000000000000002' }, // pending imam
  mosqueM: { uid: 'mosqueM00000000000000000003' }, // verified mosque (approved ad)
  mosqueN: { uid: 'mosqueN00000000000000000004' }, // mosque account without an approved ad
  admin: { uid: 'admin000000000000000000005' }, // row in admins
  mailbox: { uid: 'mailbox00000000000000000006', email: 'admin@aemmah.com', email_verified: true },
  unconfirmedMailbox: { uid: 'mailbox00000000000000000007', email: 'admin@aemmah.com', email_verified: false },
  stranger: { uid: 'stranger0000000000000000008' }, // signed in, no profile
};

async function as(who, fn) {
  await db.exec('reset role');
  const claims = who
    ? { iss: who.iss ?? ISS, aud: who.aud ?? AUD, sub: who.uid, role: who.role ?? 'authenticated', email: who.email ?? '', email_verified: who.email_verified ?? false }
    : { role: 'anon' };
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify(claims)]);
  await db.exec(`set role ${who && (who.role ?? 'authenticated') === 'authenticated' ? 'authenticated' : 'anon'}`);
  try {
    return await fn();
  } finally {
    await db.exec('reset role');
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const q = async (sql, params) => (await db.query(sql, params)).rows;
const count = async (sql, params) => Number((await db.query(sql, params)).rows[0].n);
const denied = (p) => assert.rejects(p, /permission denied|row-level security|violates|not allowed|admins|protected|only|pending|counters|moderation|approval|verified|owner|field may not change|not signed in|invalid|at least/);

test.before(async () => {
  db = new PGlite();
  await db.exec('create role anon; create role authenticated; create role service_role bypassrls;');
  // Stand-ins for what Supabase provides (the API's login role, the storage table).
  await db.exec('create role authenticator; create schema storage; create table storage.objects (bucket_id text, metadata jsonb);');
  for (const f of ['20261215110000_public_catalog.sql', '20261217100000_app_schema.sql', '20261217100200_firestore_import.sql',
    '20261217100300_operations.sql', '20261217120000_pre_request_for_all_roles.sql', '20261217140000_review_fixes.sql', '20270101100000_profile_edits_and_support.sql']) {
    await db.exec(await readFile(new URL(`../supabase/migrations/${f}`, import.meta.url), 'utf8'));
  }
  const { imamA, imamB, mosqueM, mosqueN, admin } = people;
  await db.exec(`
    insert into public.admins (uid) values ('${admin.uid}');
    insert into public.users (uid, display_name, role, verified) values
      ('${imamA.uid}', 'Imam A', 'imam', false), ('${imamB.uid}', 'Imam B', 'imam', false),
      ('${mosqueM.uid}', 'Mosque M', 'mosque', true), ('${mosqueN.uid}', 'Mosque N', 'mosque', false);
    insert into public.imams (id, owner_uid, name, approval_status, is_verified) values
      ('${imamA.uid}', '${imamA.uid}', 'Imam A', 'approved', true), ('${imamB.uid}', '${imamB.uid}', 'Imam B', 'pending', false);
    insert into public.imam_contacts (imam_id, owner_uid, phone) values ('${imamA.uid}', '${imamA.uid}', '+49 1'), ('${imamB.uid}', '${imamB.uid}', '+49 2');
    insert into public.mosques (id, owner_uid, mosque_name, country, city, approval_status) values
      ('mosqueAdM', '${mosqueM.uid}', 'Masjid M', 'DE', 'Berlin', 'approved'), ('mosqueAdN', '${mosqueN.uid}', 'Masjid N', 'DE', 'Bonn', 'pending');
    insert into public.mosque_contacts (mosque_id, owner_uid, phone) values ('mosqueAdM', '${mosqueM.uid}', '+49 3'), ('mosqueAdN', '${mosqueN.uid}', '+49 4');
  `);
});
test.after(async () => db?.close());

test('the Firebase UID comes only from a token of this project with the authenticated role', async () => {
  const uid = (who) => as(who, async () => (await q('select aemmah.uid() as u'))[0].u);
  assert.equal(await uid(people.imamA), people.imamA.uid);
  assert.equal(await uid(null), null);
  assert.equal(await uid({ ...people.imamA, iss: 'https://example.supabase.co/auth/v1' }), null);
  assert.equal(await uid({ ...people.imamA, aud: 'other-project' }), null);
  assert.equal(await uid({ ...people.imamA, role: 'anon' }), null);
});

test('admins: a row in admins or the verified admin mailbox', async () => {
  const isAdmin = (who) => as(who, async () => (await q('select aemmah.is_admin() as a'))[0].a);
  assert.equal(await isAdmin(people.admin), true);
  assert.equal(await isAdmin(people.mailbox), true);
  assert.equal(await isAdmin(people.unconfirmedMailbox), false);
  assert.equal(await isAdmin(people.imamA), false);
  assert.equal(await isAdmin({ ...people.mailbox, role: 'anon' }), false);
  // Nobody can make themselves an admin.
  await as(people.imamA, () => denied(db.query("insert into public.admins (uid) values ($1)", [people.imamA.uid])));
  assert.equal(await as(people.imamA, () => count('select count(*) n from public.admins')), 0);
  assert.equal(await as(people.admin, () => count('select count(*) n from public.admins')), 1);
});

test('visitors see approved imams and mosques only, never contacts', async () => {
  await as(null, async () => {
    assert.deepEqual((await q('select id from public.imams')).map((r) => r.id), [people.imamA.uid]);
    assert.deepEqual((await q('select id from public.mosques')).map((r) => r.id), ['mosqueAdM']);
    await denied(db.query('select * from public.imam_contacts'));
    await denied(db.query('select * from public.mosque_contacts'));
    await denied(db.query('select * from public.users'));
    await denied(db.query('select * from public.messages'));
    await denied(db.query("insert into public.imams (id, owner_uid, name) values ('x', 'x', 'x')"));
  });
});

test('imam contacts: owner, admins and verified mosques (approved imams only)', async () => {
  const contacts = (who) => as(who, async () => (await q('select imam_id from public.imam_contacts order by 1')).map((r) => r.imam_id));
  assert.deepEqual(await contacts(people.mosqueM), [people.imamA.uid]);
  assert.deepEqual(await contacts(people.mosqueN), []);
  assert.deepEqual(await contacts(people.imamA), [people.imamA.uid]);
  assert.deepEqual(await contacts(people.imamB), [people.imamB.uid]);
  assert.deepEqual(await contacts(people.stranger), []);
  assert.deepEqual(await contacts(people.admin), [people.imamA.uid, people.imamB.uid].sort());
  // Nobody writes contacts for an imam profile they don't own.
  await as(people.imamB, () => denied(db.query("update public.imam_contacts set phone = 'x', owner_uid = $1 where imam_id = $2 returning 1", [people.imamB.uid, people.imamA.uid]).then((r) => { if (!r.rows.length) throw new Error('row-level security'); })));
  await as(people.imamB, () => denied(db.query("insert into public.imam_contacts (imam_id, owner_uid) values ($1, $2)", [people.mosqueM.uid, people.imamB.uid])));
});

test('mosque contacts: owner, admins and imams whose profile is approved', async () => {
  const contacts = (who) => as(who, async () => (await q('select mosque_id from public.mosque_contacts order by 1')).map((r) => r.mosque_id));
  assert.deepEqual(await contacts(people.imamA), ['mosqueAdM'], 'approved ads only, as Firestore (no listing of pending ads)');
  assert.deepEqual(await contacts(people.imamB), []);
  assert.deepEqual(await contacts(people.mosqueN), ['mosqueAdN']);
  assert.deepEqual(await contacts(people.stranger), []);
});

test('users: own account only; role, approval and verification are not self-service', async () => {
  await as(people.imamA, async () => {
    assert.equal(await count('select count(*) n from public.users'), 1);
    await denied(db.query("update public.users set role = 'mosque' where uid = $1", [people.imamA.uid]));
    await denied(db.query('update public.users set verified = true where uid = $1', [people.imamA.uid]));
    await db.query("update public.users set display_name = 'Imam A.', mosque_alert_emails = false where uid = $1", [people.imamA.uid]);
    // Writing someone else's account silently matches no row.
    assert.equal((await db.query("update public.users set display_name = 'x' where uid = $1 returning 1", [people.imamB.uid])).rows.length, 0);
  });
  await as(people.mosqueM, () => db.query('update public.users set verified = false where uid = $1', [people.mosqueM.uid]));
  await as(people.admin, async () => {
    assert.equal(await count('select count(*) n from public.users'), 4);
    await db.query('update public.users set verified = true where uid = $1', [people.mosqueM.uid]);
    await denied(db.query("update public.users set role = 'imam' where uid = $1", [people.mosqueM.uid]));
  });
  await as(people.stranger, async () => {
    await denied(db.query("insert into public.users (uid, display_name, role, verified) values ($1, 'S', 'mosque', true)", [people.stranger.uid]));
    await denied(db.query("insert into public.users (uid, display_name, role) values ($1, 'S', 'admin')", [people.stranger.uid]));
    await denied(db.query("insert into public.users (uid, display_name, role) values ($1, 'S', 'imam')", [people.imamA.uid]));
  });
});

test('imam profiles: one pending profile per imam account; approval only by admins', async () => {
  const fields = { name: 'Imam C', country: 'Berlin', titles: ['إمام'] };
  const stranger = { uid: 'imamC0000000000000000000009' };
  await db.query("insert into public.users (uid, display_name, role) values ($1, 'Imam C', 'imam')", [stranger.uid]);
  const id = await as(stranger, async () => (await q('select public.save_imam(null, $1::jsonb, $2::jsonb, true) as id', [JSON.stringify({ ...fields, approval_status: 'approved', is_verified: true }), JSON.stringify({ phone: '+1' })]))[0].id);
  assert.equal(id, stranger.uid);
  const [row] = await q('select * from public.imams where id = $1', [id]);
  assert.equal(row.approval_status, 'pending');
  assert.equal(row.is_verified, false);
  assert.equal(row.age, 0);
  assert.deepEqual(row.experiences, []);
  assert.equal((await q('select phone from public.imam_contacts where imam_id = $1', [id]))[0].phone, '+1');
  await as(stranger, async () => {
    await denied(db.query("update public.imams set approval_status = 'approved' where id = $1", [id]));
    await denied(db.query('update public.imams set owner_uid = $2 where id = $1', [id, people.imamA.uid]));
    await q("select public.save_imam($1, $2::jsonb, '{}'::jsonb, false)", [id, JSON.stringify({ cv_text: 'CV', approval_status: 'approved' })]);
    // A second profile, or one for another account, is refused.
    await denied(db.query("insert into public.imams (id, owner_uid, name) values ('another', $1, 'x')", [stranger.uid]));
    await denied(q("select public.save_imam($1, '{\"name\":\"x\"}'::jsonb, '{}'::jsonb, false)", [people.imamA.uid]));
  });
  const [after] = await q('select cv_text, approval_status, name from public.imams where id = $1', [id]);
  assert.deepEqual(after, { cv_text: 'CV', approval_status: 'pending', name: 'Imam C' });
  // Mosque accounts cannot create imam profiles for themselves.
  await as(people.mosqueN, () => denied(q("select public.save_imam(null, '{\"name\":\"x\"}'::jsonb, '{}'::jsonb, true)")));
  await as(people.admin, async () => {
    await db.query("update public.imams set approval_status = 'approved', is_verified = true where id = $1", [id]);
    const adminMade = (await q("select public.save_imam(null, '{\"name\":\"By admin\"}'::jsonb, '{}'::jsonb, true) as id"))[0].id;
    assert.match(adminMade, /^[A-Za-z0-9]{20}$/);
    assert.equal((await q('select approval_status from public.imams where id = $1', [adminMade]))[0].approval_status, 'approved');
  });
});

test('mosque approval verifies the owner; losing the last approved ad removes it', async () => {
  const verified = async () => (await q('select verified from public.users where uid = $1', [people.mosqueN.uid]))[0].verified;
  await as(people.mosqueN, async () => {
    await denied(db.query("update public.mosques set approval_status = 'approved' where id = 'mosqueAdN'"));
    const id = (await q("select public.save_mosque(null, $1::jsonb, '{\"phone\":\"1\"}'::jsonb) as id", [JSON.stringify({ mosque_name: 'Second', country: 'DE', city: 'Köln', approval_status: 'approved' })]))[0].id;
    assert.equal((await q('select approval_status from public.mosques where id = $1', [id]))[0].approval_status, 'pending');
  });
  assert.equal(await verified(), false);
  await as(people.admin, () => db.query("update public.mosques set approval_status = 'approved' where id = 'mosqueAdN'"));
  assert.equal(await verified(), true);
  assert.ok((await q("select approved_at from public.mosques where id = 'mosqueAdN'"))[0].approved_at);
  await as(people.admin, () => db.query("update public.mosques set approval_status = 'rejected' where id = 'mosqueAdN'"));
  assert.equal(await verified(), false);
  await as(people.imamA, () => denied(db.query("insert into public.mosques (owner_uid, mosque_name, country, city) values ($1, 'x', 'x', 'x')", [people.imamA.uid])));
});

test('applications: approved imams apply once to approved mosques; the mosque sets the status', async () => {
  const app = (who, mosque, owner) => ({ id: `${mosque}_${who.uid}`, mosque_id: mosque, mosque_owner_uid: owner, imam_id: who.uid, imam_uid: who.uid });
  const insert = (a) => db.query('insert into public.applications (id, mosque_id, mosque_owner_uid, imam_id, imam_uid) values ($1, $2, $3, $4, $5)', Object.values(a));
  await as(people.imamA, async () => {
    await insert(app(people.imamA, 'mosqueAdM', people.mosqueM.uid));
    await denied(insert(app(people.imamA, 'mosqueAdN', people.mosqueN.uid))); // ad not approved
    await denied(insert({ ...app(people.imamA, 'mosqueAdM', people.mosqueN.uid), id: `mosqueAdM_${people.imamA.uid}x` })); // wrong id/owner
  });
  await as(people.imamB, () => denied(insert(app(people.imamB, 'mosqueAdM', people.mosqueM.uid)))); // pending profile
  const id = `mosqueAdM_${people.imamA.uid}`;
  await as(people.mosqueM, async () => {
    await db.query("update public.applications set status = 'interview_scheduled' where id = $1", [id]);
    await denied(db.query("update public.applications set note = 'changed' where id = $1", [id]));
  });
  await as(people.imamA, async () => {
    assert.equal((await q("update public.applications set status = 'accepted' where id = $1 returning 1", [id])).length, 0);
    assert.equal(await count('select count(*) n from public.applications'), 1);
  });
  assert.equal(await as(people.mosqueN, () => count('select count(*) n from public.applications')), 0);
  assert.equal(await as(people.admin, () => count('select count(*) n from public.applications')), 1);
});

test('messages: participants only; the sender is the caller; only the receiver marks read', async () => {
  const send = (from, to, extra = {}) => db.query(
    `insert into public.messages (participants, sender_uid, sender_type, receiver_uid, receiver_type, subject, content, category)
     values ($1, $2, $3, $4, $5, 's', 'c', 'direct_inquiry') returning id`,
    [extra.participants ?? [from.uid, to], extra.sender ?? from.uid, extra.type ?? 'imam', to, 'mosque']);
  const id = await as(people.imamA, async () => (await send(people.imamA, people.mosqueM.uid)).rows[0].id);
  await as(people.imamA, async () => {
    await denied(send(people.imamA, people.mosqueM.uid, { sender: people.imamB.uid, participants: [people.imamB.uid, people.mosqueM.uid] }));
    await denied(send(people.imamA, people.mosqueM.uid, { type: 'admin' }));
    await denied(send(people.imamA, people.mosqueM.uid, { type: 'mosque' }));
    await denied(send(people.imamA, people.imamA.uid));
    assert.equal((await q('update public.messages set is_read = true where id = $1 returning 1', [id])).length, 0);
  });
  assert.equal(await as(people.imamB, () => count('select count(*) n from public.messages')), 0);
  await as(people.mosqueM, async () => {
    assert.equal(await count('select count(*) n from public.messages'), 1);
    await denied(db.query("update public.messages set content = 'edited' where id = $1", [id]));
    await db.query('update public.messages set is_read = true, read_at = now() where id = $1', [id]);
  });
  await as(people.admin, async () => {
    assert.equal(await count('select count(*) n from public.messages'), 1);
    await db.query(`insert into public.messages (participants, sender_uid, sender_type, receiver_uid, receiver_type, subject, content, category)
      values ($1, $2, 'admin', $3, 'imam', 'hello', 'hi', 'admin_alert')`, [[people.admin.uid, people.imamB.uid], people.admin.uid, people.imamB.uid]);
  });
  // Messages to the platform inbox ('admin'): admins read, mark and delete them.
  const inbox = await as(people.imamB, async () => (await send(people.imamB, 'admin', { participants: [people.imamB.uid, 'admin'] })).rows[0].id);
  await as(people.mailbox, async () => {
    await db.query('update public.messages set is_read = true where id = $1', [inbox]);
    await db.query('delete from public.messages where id = $1', [inbox]);
  });
});

test('reports and feedback reach the admins only', async () => {
  await as(people.imamA, async () => {
    await db.query("insert into public.reports (target_type, target_id, reason, reporter_uid) values ('mosque', 'mosqueAdM', 'spam', $1)", [people.imamA.uid]);
    await denied(db.query("insert into public.reports (target_type, target_id, reason, reporter_uid) values ('mosque', 'x', 'spam', $1)", [people.imamB.uid]));
    assert.equal(await count('select count(*) n from public.reports'), 0);
  });
  await as(null, async () => {
    await db.query("insert into public.feedback (kind, name, message) values ('message', 'Visitor', 'Hello from a visitor')");
    await denied(db.query("insert into public.feedback (kind, message, sender_uid) values ('message', 'Hello from a visitor', 'someone')"));
    await denied(db.query('select * from public.feedback'));
  });
  await as(people.admin, async () => {
    assert.equal(await count('select count(*) n from public.reports'), 1);
    assert.equal(await count('select count(*) n from public.feedback'), 1);
    await db.query("update public.feedback set status = 'handled'");
    await denied(db.query("update public.feedback set message = 'changed by admin'"));
  });
});

test('testimonials: anyone sends (pending, private contact apart); approved ones are public', async () => {
  const id = await as(null, async () => (await q("select public.submit_testimonial($1::jsonb, 'me@example.com') as id",
    [JSON.stringify({ name: 'Visitor', role: 'visitor', idea: 'A very good idea indeed', status: 'approved', pinned: true })]))[0].id);
  await as(null, async () => {
    assert.equal(await count('select count(*) n from public.testimonials'), 0);
    await denied(db.query('select * from public.testimonial_contacts'));
    await denied(q("select public.submit_testimonial($1::jsonb, '')", [JSON.stringify({ name: 'x', role: 'visitor', idea: 'short' })]));
    await denied(q("select public.submit_testimonial($1::jsonb, '')", [JSON.stringify({ name: 'x', role: 'visitor', idea: 'long enough text', uid: people.imamA.uid })]));
  });
  await as(people.admin, async () => {
    assert.equal((await q('select contact from public.testimonial_contacts where testimonial_id = $1', [id]))[0].contact, 'me@example.com');
    await db.query("update public.testimonials set status = 'approved', name = 'Visitor 2' where id = $1", [id]);
    assert.ok((await q('select edited_at from public.testimonials where id = $1', [id]))[0].edited_at);
    await denied(db.query("update public.testimonials set created_at = now() - interval '1 year' where id = $1", [id]));
  });
  assert.equal(await as(null, () => count('select count(*) n from public.testimonials')), 1);
  await as(people.imamA, () => denied(db.query("update public.testimonials set status = 'rejected'").then((r) => { if (!r.affectedRows) throw new Error('row-level security'); })));
});

test('community: imams read, approved imams write; counters follow votes and comments', async () => {
  const post = await as(people.imamA, async () => (await q(
    "insert into public.posts (author_uid, author_imam_id, type, title, status, like_count, pinned, poll) values ($1, $1, 'poll', 'Q', 'published', 50, true, $2::jsonb) returning *",
    [people.imamA.uid, JSON.stringify({ options: ['a', 'b', 'c'] })]))[0]);
  assert.equal(post.like_count, 0);
  assert.equal(post.pinned, false);
  assert.deepEqual(post.poll_counts, [0, 0, 0]);
  assert.ok(post.published_at);
  await as(people.imamB, async () => {
    assert.equal(await count('select count(*) n from public.posts'), 1); // pending imams read
    await denied(db.query("insert into public.posts (author_uid, author_imam_id, type, title) values ($1, $1, 'article', 'x')", [people.imamB.uid]));
    await denied(db.query('insert into public.post_votes (post_id, uid, value) values ($1, $2, 1)', [post.id, people.imamB.uid]));
  });
  await as(people.mosqueM, async () => {
    assert.equal(await count('select count(*) n from public.posts'), 0);
    assert.equal(await count('select count(*) n from public.community_settings'), 0);
  });
  assert.equal(await as(null, () => db.query('select * from public.posts').then(() => 'read', () => 'denied')), 'denied');
  await as(people.imamA, async () => {
    await db.query('insert into public.post_votes (post_id, uid, value) values ($1, $2, 1)', [post.id, people.imamA.uid]);
    await db.query('update public.post_votes set value = -1 where post_id = $1', [post.id]);
    await db.query('insert into public.post_poll_votes (post_id, uid, option) values ($1, $2, 2)', [post.id, people.imamA.uid]);
    await denied(db.query('insert into public.post_poll_votes (post_id, uid, option) values ($1, $2, 5)', [post.id, people.admin.uid]));
    await denied(db.query('update public.posts set like_count = 99 where id = $1', [post.id]));
    await denied(db.query('update public.posts set pinned = true where id = $1', [post.id]));
    await denied(db.query('update public.posts set poll_counts = $2::jsonb where id = $1', [post.id, '[9,9,9]']));
  });
  await as(people.admin, async () => {
    await db.query('insert into public.post_votes (post_id, uid, value) values ($1, $2, 1)', [post.id, people.admin.uid]);
    await db.query('update public.posts set pinned = true, in_library = true where id = $1', [post.id]);
    // The admin comments; the author is notified.
    await db.query("insert into public.post_comments (post_id, author_uid, author_name, body) values ($1, $2, 'Admin', 'Comment')", [post.id, people.admin.uid]);
    await denied(db.query('select * from public.notifications where uid = $1', [people.imamA.uid]).then((r) => { if (!r.rows.length) throw new Error('row-level security'); }));
  });
  let [p] = await q('select like_count, dislike_count, poll_counts, comment_count, pinned from public.posts where id = $1', [post.id]);
  assert.deepEqual(p, { like_count: 1, dislike_count: 1, poll_counts: [0, 0, 1], comment_count: 1, pinned: true });
  const comment = (await q('select id from public.post_comments'))[0].id;
  await as(people.imamA, async () => {
    const notes = await q('select type, from_uid from public.notifications');
    assert.deepEqual(notes, [{ type: 'comment', from_uid: people.admin.uid }]);
    await db.query('update public.notifications set read = true');
    await denied(db.query("update public.notifications set from_uid = 'x'"));
    // A reply to the admin's comment notifies the admin only («reply»), not the author of the post (the replier).
    await db.query("insert into public.post_comments (post_id, author_uid, author_imam_id, body, parent_id) values ($1, $2, $2, 'Reply', $3)", [post.id, people.imamA.uid, comment]);
    await denied(db.query('delete from public.post_comments where id = $1', [comment]).then((r) => { if (!r.affectedRows) throw new Error('row-level security'); }));
    await db.query('delete from public.post_poll_votes where post_id = $1', [post.id]);
    // Changing the poll options restarts the totals.
    await db.query('update public.posts set poll = $2::jsonb where id = $1', [post.id, JSON.stringify({ options: ['x', 'y'] })]);
  });
  assert.deepEqual(await as(people.admin, () => q('select type from public.notifications')), [{ type: 'reply' }]);
  [p] = await q('select poll_counts, comment_count from public.posts where id = $1', [post.id]);
  assert.deepEqual(p, { poll_counts: [0, 0], comment_count: 2 });
  await as(people.admin, () => db.query('delete from public.post_comments where id = $1', [comment]));
  assert.equal((await q('select comment_count from public.posts where id = $1', [post.id]))[0].comment_count, 1);
  // Posting can be closed by an admin (admins still post).
  await db.query("insert into public.community_settings (id, posting_enabled) values ('main', false)");
  await as(people.imamA, () => denied(db.query("insert into public.posts (author_uid, author_imam_id, type, title) values ($1, $1, 'article', 'x')", [people.imamA.uid])));
  await as(people.admin, () => db.query("insert into public.posts (author_uid, type, title) values ($1, 'article', 'From the admin')", [people.admin.uid]));
  await db.query("update public.community_settings set posting_enabled = true");
});

test('recitations follow the imam\'s choice; the public summary follows the recitation', async () => {
  const rec = (visibility) => db.query(
    "insert into public.recitations (imam_id, owner_uid, kind, title, duration_sec, visibility, storage_path) values ($1, $1, 'fatiha', 'F', 30, $2, $3) on conflict (imam_id) do update set visibility = excluded.visibility",
    [people.imamA.uid, visibility, `${people.imamA.uid}/r.mp3`]);
  await as(people.imamB, () => denied(db.query(
    "insert into public.recitations (imam_id, owner_uid, kind, duration_sec, visibility, storage_path) values ($1, $2, 'fatiha', 30, 'public', 'x')", [people.imamA.uid, people.imamB.uid])));
  await as(people.imamA, () => rec('members'));
  assert.equal((await q('select recitation_meta from public.imams where id = $1', [people.imamA.uid]))[0].recitation_meta.visibility, 'members');
  const can = (who) => as(who, () => count('select count(*) n from public.recitations'));
  assert.equal(await can(null), 0);
  assert.equal(await can(people.stranger), 0);
  assert.equal(await can(people.mosqueN), 1);
  await as(people.imamA, () => rec('mosques'));
  assert.equal(await can(people.mosqueN), 0);
  assert.equal(await can(people.mosqueM), 1);
  assert.equal(await can(people.imamB), 0);
  assert.equal(await can(people.imamA), 1);
  await as(people.imamA, () => rec('public'));
  assert.equal(await can(null), 1);
  await as(people.imamA, () => db.query('delete from public.recitations where imam_id = $1', [people.imamA.uid]));
  assert.equal((await q('select recitation_meta from public.imams where id = $1', [people.imamA.uid]))[0].recitation_meta, null);
});

test('private documents: owner and admins only', async () => {
  await as(people.imamA, async () => {
    await db.query("insert into public.private_docs (id, owner_uid, imam_id, kind, name, mime, size, storage_path) values ($1, $2, $2, 'visa', 'v.pdf', 'application/pdf', 10, $2 || '/visa.pdf')",
      [`${people.imamA.uid}_visa`, people.imamA.uid]);
    await denied(db.query("insert into public.private_docs (id, owner_uid, imam_id, kind, name, mime, size, storage_path) values ($1, $2, $3, 'visa', 'v.pdf', 'application/pdf', 10, $2 || '/other.pdf')",
      [`${people.imamB.uid}_visa`, people.imamA.uid, people.imamB.uid]));
  });
  assert.equal(await as(people.imamA, () => count('select count(*) n from public.private_docs')), 1);
  assert.equal(await as(people.mosqueM, () => count('select count(*) n from public.private_docs')), 0);
  assert.equal(await as(people.admin, () => count('select count(*) n from public.private_docs')), 1);
});

test('statistics: anyone counts, admins read', async () => {
  await as(null, async () => {
    await db.query("insert into public.visits (at) values ('2000-01-01')");
    await db.query('insert into public.visitors default values');
    await q("select public.bump_profile_stat('imam_' || $1, 'views')", [people.imamA.uid]);
    await q("select public.bump_profile_stat('imam_' || $1, 'plays')", [people.imamA.uid]);
    await denied(q("select public.bump_profile_stat('x', 'views')"));
    await denied(db.query('select * from public.visits'));
    await denied(db.query('select * from public.profile_stats'));
    await denied(q('select public.visit_stats(now())'));
  });
  const [{ at }] = await q('select at from public.visits');
  assert.ok(new Date(at).getFullYear() > 2020, 'the server time is used');
  await as(people.imamA, () => denied(q('select public.visit_stats(now())')));
  const stats = await as(people.admin, async () => (await q("select public.visit_stats(date_trunc('day', now())) s"))[0].s);
  assert.equal(stats.visits.total, 1);
  assert.equal(stats.visits.today, 1);
  assert.equal(stats.daily.length, 14);
  assert.deepEqual(await as(people.admin, () => q('select views, plays from public.profile_stats')), [{ views: 1, plays: 1 }]);
  const counts = await as(null, async () => (await q('select public.public_counts() c'))[0].c);
  assert.deepEqual(counts, { approvedImams: 3, imams: 3, approvedMosques: 1, mosques: 1 });
});

test('home announcements: public read, admin write; job tables are closed to the website', async () => {
  await as(people.admin, () => db.query("insert into public.announcements (title, target) values ('Hello', 'imams')"));
  await as(people.imamA, () => denied(db.query("insert into public.announcements (title, target) values ('x', 'imams')")));
  assert.equal(await as(null, () => count('select count(*) n from public.announcements')), 1);
  for (const t of ['job_state', 'welcomes', 'feedback_emails', 'mosque_announcements']) {
    await as(people.admin, () => denied(db.query(`select * from public.${t}`)));
    await as(null, () => denied(db.query(`select * from public.${t}`)));
  }
  await as(people.imamA, () => denied(q("select public.purge_user($1)", [people.imamB.uid])));
});

test('account deletion: hide, restore, and delete everything of the account', async () => {
  const uid = people.imamA.uid;
  await as(people.imamA, () => db.query("update public.imams set availability_state = 'ramadan_only' where id = $1", [uid]));
  await as(people.imamA, () => q('select public.request_account_deletion()'));
  let [u] = await q('select deletion_requested_at, deletion_restore from public.users where uid = $1', [uid]);
  assert.ok(u.deletion_requested_at);
  assert.deepEqual(u.deletion_restore, { imamAvailability: 'ramadan_only', activeMosqueIds: [] });
  assert.equal((await q('select availability_state from public.imams where id = $1', [uid]))[0].availability_state, 'paused');
  await as(people.imamA, () => q('select public.cancel_account_deletion()'));
  assert.equal((await q('select availability_state from public.imams where id = $1', [uid]))[0].availability_state, 'ramadan_only');
  [u] = await q('select deletion_requested_at from public.users where uid = $1', [uid]);
  assert.equal(u.deletion_requested_at, null);

  // Mosque account: the ads are closed and re-opened.
  await as(people.mosqueM, () => q('select public.request_account_deletion()'));
  assert.equal((await q("select active_state from public.mosques where id = 'mosqueAdM'"))[0].active_state, 'closed');
  await as(people.mosqueM, () => q('select public.cancel_account_deletion()'));
  assert.equal((await q("select active_state from public.mosques where id = 'mosqueAdM'"))[0].active_state, 'active');

  await db.query("insert into public.recitations (imam_id, owner_uid, kind, duration_sec, visibility, storage_path) values ($1, $1, 'fatiha', 20, 'public', $1 || '/r.mp3')", [uid]);
  await db.query("update public.imams set photo_path = $1 || '/photo.jpg' where id = $1", [uid]);
  const objects = await as(people.imamA, async () => (await q('select public.delete_my_data() o'))[0].o);
  assert.deepEqual(objects.map((o) => `${o.bucket}:${o.path.replace(uid, 'U')}`).sort(), ['photos:U/photo.jpg', 'private-docs:U/visa.pdf', 'recitations:U/r.mp3']);
  for (const [table, col] of [['users', 'uid'], ['imams', 'id'], ['imam_contacts', 'imam_id'], ['private_docs', 'owner_uid'], ['recitations', 'imam_id'], ['posts', 'author_uid'], ['post_votes', 'uid'], ['notifications', 'uid']]) {
    assert.equal(await count(`select count(*) n from public.${table} where ${col} = $1`, [uid]), 0, table);
  }
  assert.equal(await count('select count(*) n from public.messages where $1 = any (participants)', [uid]), 0);
  assert.equal(await count('select count(*) n from public.applications where imam_uid = $1', [uid]), 0);
  // The admin's comment on the deleted post went with it; other people's data stays.
  assert.equal(await count('select count(*) n from public.users'), 4);
});

test('ids look like Firestore automatic ids', async () => {
  const ids = (await q('select aemmah.new_id() id from generate_series(1, 200)')).map((r) => r.id);
  assert.ok(ids.every((id) => /^[A-Za-z0-9]{20}$/.test(id)));
  assert.equal(new Set(ids).size, ids.length);
});

test('maintenance switch: the website reads but cannot write; the service role is not limited', async () => {
  const request = (who, sql) => as(who, async () => {
    await db.exec('begin');
    try {
      await db.query('select aemmah.pre_request()'); // what the API runs first in every request
      const r = await db.query(sql);
      await db.exec('commit');
      return r;
    } catch (err) {
      await db.exec('rollback');
      throw err;
    }
  });
  await db.query(`insert into public.job_state (id, data) values ('maintenance:read-only', '{"on": true}')`);
  await assert.rejects(request(null, "insert into public.feedback (kind, message) values ('message', 'During maintenance')"), /read-only transaction/);
  assert.ok((await request(null, 'select id from public.imams')).rows.length > 0);
  const report = (await db.query('select public.usage_report() r')).rows[0].r;
  assert.equal(report.readOnly, true);
  await db.query("update public.job_state set data = '{\"on\": false}' where id = 'maintenance:read-only'");
  await request(null, "insert into public.feedback (kind, message) values ('message', 'After maintenance')");
  await as(null, () => denied(db.query('select public.usage_report()')));
});

test('review fixes: votes cannot move, purge deletes only own files, contacts of approved mosques only, signals', async () => {
  const [imam] = [people.imamB];
  await db.query("update public.imams set approval_status = 'approved' where id = $1", [imam.uid]);
  await db.query("update public.users set role = 'imam' where uid = $1", [imam.uid]);
  const posts = await as(people.admin, async () => (await q(
    "insert into public.posts (author_uid, type, title, status) values ($1, 'article', 'P1', 'published'), ($1, 'article', 'P2', 'published') returning id", [people.admin.uid])).map((r) => r.id));
  await as(imam, async () => {
    await db.query('insert into public.post_votes (post_id, uid, value) values ($1, $2, 1)', [posts[0], imam.uid]);
    await denied(db.query('update public.post_votes set post_id = $1 where uid = $2', [posts[1], imam.uid]));
    assert.equal((await q('select changed_at from public.live_signals')).length, 1, 'own vote signal');
  });
  assert.deepEqual((await q('select like_count from public.posts where id = any($1) order by title', [posts])).map((r) => r.like_count), [1, 0]);
  // A post listing someone else's media, and a photo path in someone else's folder.
  const victimMedia = (await q("insert into public.media (owner_uid, storage_path) values ($1, 'images/' || $1 || '/v.jpg') returning id", [people.admin.uid]))[0].id;
  await as(imam, async () => {
    await denied(db.query("update public.imams set photo_path = $2 where id = $1", [imam.uid, `${people.admin.uid}/photo.jpg`]));
    await denied(db.query("insert into public.media (owner_uid, storage_path) values ($1, 'images/someone-else/x.jpg')", [imam.uid]));
    await db.query("insert into public.posts (author_uid, author_imam_id, type, title, status, images) values ($1, $1, 'article', 'X', 'published', $2::jsonb)", [imam.uid, JSON.stringify([victimMedia])]);
    await db.query("update public.users set deletion_requested_at = '2000-01-01' where uid = $1", [imam.uid]);
  });
  assert.ok(new Date((await q('select deletion_requested_at d from public.users where uid = $1', [imam.uid]))[0].d).getFullYear() > 2020, 'server time');
  const objects = await as(imam, async () => (await q('select public.delete_my_data() o'))[0].o);
  assert.equal(objects.some((o) => o.path.includes(people.admin.uid)), false, 'nobody else\'s files');
  assert.equal((await q('select count(*)::int n from public.media where id = $1', [victimMedia]))[0].n, 1, 'other media kept');
  // Mosque contacts: approved imams see approved ads only.
  await db.query("update public.mosques set approval_status = 'pending' where id = 'mosqueAdM'");
  await db.query("insert into public.users (uid, display_name, role) values ('imamD000000000000000000010', 'D', 'imam')");
  await db.query("insert into public.imams (id, owner_uid, name, approval_status) values ('imamD000000000000000000010', 'imamD000000000000000000010', 'D', 'approved')");
  assert.equal(await as({ uid: 'imamD000000000000000000010' }, () => count("select count(*) n from public.mosque_contacts where mosque_id = 'mosqueAdM'")), 0);
});

test('profile edit log: written by the database for the owner\'s changes; admins review and undo', async () => {
  const uid = 'imamE000000000000000000011';
  const imam = { uid };
  await db.query("insert into public.users (uid, display_name, role) values ($1, 'E', 'imam')", [uid]);
  await db.query("insert into public.imams (id, owner_uid, name, approval_status, cv_text) values ($1, $1, 'Imam E', 'approved', 'old')", [uid]);
  const edits = () => q('select * from public.profile_edits where target_id = $1 order by at, id', [uid]);
  assert.equal((await edits()).length, 0, 'the service role is not logged');

  await as(imam, () => q("select public.save_imam($1, $2::jsonb, '{}'::jsonb, false)", [uid, JSON.stringify({ cv_text: 'new', name: 'Imam E' })]));
  let [edit, ...more] = await edits();
  assert.equal(more.length, 0);
  assert.deepEqual(edit.changes, { cvText: { before: 'old', after: 'new', had: true } });
  assert.deepEqual([edit.target_type, edit.target_name, edit.owner_uid, edit.editor_uid, edit.photo_changed], ['imam', 'Imam E', uid, uid, false]);

  await as(imam, () => db.query("update public.imams set availability_state = availability_state where id = $1", [uid]));
  await as(people.admin, () => db.query("update public.imams set cv_text = 'by admin' where id = $1", [uid]));
  assert.equal((await edits()).length, 1, 'no change and admin changes are not logged');

  // The log is the admins' only, and nobody writes it by hand.
  await as(imam, async () => {
    assert.equal(await count('select count(*) n from public.profile_edits'), 0);
    await denied(db.query("insert into public.profile_edits (target_type, target_id, owner_uid, editor_uid) values ('imam', $1, $1, $1)", [uid]));
    await denied(q('select public.revert_profile_edit($1)', [edit.id]));
  });
  await as(null, () => denied(db.query('select * from public.profile_edits')));
  await as(people.admin, async () => {
    await denied(db.query("update public.profile_edits set changes = '{}' where id = $1", [edit.id]));
    await q('select public.revert_profile_edit($1)', [edit.id]);
    await assert.rejects(q('select public.revert_profile_edit($1)', [edit.id]), /already undone/);
  });
  assert.equal((await q('select cv_text from public.imams where id = $1', [uid]))[0].cv_text, 'old');
  [edit] = await edits();
  assert.ok(edit.reverted_at && edit.reviewed_at);
  assert.equal(edit.reviewed_by, people.admin.uid);
  assert.equal((await edits()).length, 1, 'undoing is not an edit of the owner');

  // A photo change is flagged; a field that was empty becomes empty again.
  await as(imam, () => db.query("update public.imams set photo_path = $2, available_after_date = '2027-03-01' where id = $1", [uid, `${uid}/p.jpg`]));
  const second = (await edits()).find((e) => !e.reverted_at);
  assert.equal(second.photo_changed, true);
  assert.deepEqual(Object.keys(second.changes), ['availableAfterDate']);
  await as(people.admin, () => q('select public.revert_profile_edit($1)', [second.id]));
  assert.equal((await q('select available_after_date d from public.imams where id = $1', [uid]))[0].d || '', '');

  // Mosques are logged too; ownership and approval cannot be changed by undoing.
  await as(people.mosqueM, () => db.query("update public.mosques set active_state = 'closed' where id = 'mosqueAdM'"));
  const [m] = await q("select * from public.profile_edits where target_id = 'mosqueAdM'");
  assert.deepEqual(m.changes, { activeState: { before: 'active', after: 'closed', had: true } });
  assert.equal(m.target_name, 'Masjid M');
  await as(people.admin, () => q('select public.revert_profile_edit($1)', [m.id]));
  assert.equal((await q("select active_state from public.mosques where id = 'mosqueAdM'"))[0].active_state, 'active');

  await as(imam, () => q('select public.delete_my_data()'));
  assert.equal((await edits()).length, 0, 'deleting the account deletes its log');
});

test('support settings: public to read, only admins write, and only valid values', async () => {
  const save = (handle, enabled = true, people_ = '5,10') => db.query(
    "insert into public.site_settings (id, enabled, handle, people, mosques) values ('support', $1, $2, $3, '50') on conflict (id) do update set enabled = excluded.enabled, handle = excluded.handle, people = excluded.people, mosques = excluded.mosques returning id",
    [enabled, handle, people_]);
  await as(people.imamB, () => denied(save('evil')));
  await as(people.admin, async () => {
    await save('Aemmah');
    await save('', false);
    await denied(save(''));
    await denied(save('not a handle'));
    await denied(save('ok', true, '1'.repeat(41)));
    await denied(db.query("insert into public.site_settings (id) values ('support2')"));
    await save('Aemmah');
  });
  assert.equal(await as(null, async () => (await q("select handle from public.site_settings where id = 'support'"))[0].handle), 'Aemmah');
});
