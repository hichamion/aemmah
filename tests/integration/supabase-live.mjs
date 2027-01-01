#!/usr/bin/env node
/**
 * Live integration test against the Supabase project, with synthetic Firebase accounts (…@example.com), created
 * for the test and deleted at the end (also when it fails). Checks what PGlite cannot: real Firebase ID tokens
 * through the API gateway, the role claim, Storage policies, Realtime, cross-user isolation, timings.
 *
 *   node tests/integration/supabase-live.mjs
 *
 * Environment: SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, SUPABASE_SECRET_KEY, ACCESS_TOKEN (Google OAuth: Firebase
 * accounts), FIREBASE_API_KEY (the public web key). Prints only ids of the synthetic accounts.
 */
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { createClient } from '@supabase/supabase-js';
import { firebaseAuthAdmin, supabaseAdmin } from '../../scripts/lib/admin-clients.mjs';

const env = process.env;
const URL_ = env.SUPABASE_URL;
const PUB = env.SUPABASE_PUBLISHABLE_KEY;
const API_KEY = env.FIREBASE_API_KEY;
const admin = supabaseAdmin();
const fbAdmin = firebaseAuthAdmin();
const run = randomBytes(4).toString('hex');
const results = [];
const created = [];

async function step(name, fn) {
  const t0 = Date.now();
  try {
    await fn();
    results.push({ name, ok: true, ms: Date.now() - t0 });
    console.log(`✔ ${name} (${Date.now() - t0} ms)`);
  } catch (err) {
    results.push({ name, ok: false, error: err.message });
    console.log(`✖ ${name}: ${err.message}`);
  }
}

async function firebase(path, body) {
  const res = await fetch(`https://identitytoolkit.googleapis.com/v1/${path}?key=${API_KEY}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const json = await res.json();
  if (!res.ok) throw new Error(`firebase ${path}: ${json.error?.message}`);
  return json;
}

/** A synthetic account; withRole=false leaves it without the Supabase claim (a brand-new account). */
async function account(label, withRole = true) {
  const email = `aemmah-it-${label}-${run}@example.com`;
  const password = `P${randomBytes(12).toString('hex')}!`;
  const u = await firebase('accounts:signUp', { email, password, returnSecureToken: true });
  created.push(u.localId);
  if (withRole) await fbAdmin.setClaims(u.localId, { role: 'authenticated' });
  const signIn = async () => (await firebase('accounts:signInWithPassword', { email, password, returnSecureToken: true })).idToken;
  let token = await signIn();
  return {
    uid: u.localId, email,
    get token() { return token; },
    refresh: async () => (token = await signIn()),
    db: () => createClient(URL_, PUB, { accessToken: async () => token, auth: { persistSession: false } }),
  };
}

const visitor = createClient(URL_, PUB, { auth: { persistSession: false } });
const ok = (r) => {
  if (r.error) throw new Error(`${r.error.code ?? ''} ${r.error.message}`);
  return r.data;
};
const refused = (r) => assert.ok(r.error, 'expected a refusal');

let imamA, imamB, mosqueM, stranger, adminUser;
try {
  await step('synthetic accounts (Firebase) with the role claim', async () => {
    [imamA, imamB, mosqueM, stranger, adminUser] = await Promise.all(['imama', 'imamb', 'mosque', 'stranger', 'admin'].map((l) => account(l)));
    await admin.insert('admins', [{ uid: adminUser.uid, note: `integration test ${run}` }]);
  });

  await step('token without the role claim acts as a visitor (cannot create a profile)', async () => {
    const fresh = await account('noclaim', false);
    const r = await fresh.db().from('users').insert({ uid: fresh.uid, display_name: 'x', role: 'imam' });
    refused(r);
    const me = ok(await fresh.db().rpc('public_counts'));
    assert.equal(typeof me.approvedImams, 'number');
  });

  await step('onboarding: each account creates only its own profile', async () => {
    for (const [a, role] of [[imamA, 'imam'], [imamB, 'imam'], [mosqueM, 'mosque']]) {
      ok(await a.db().from('users').insert({ uid: a.uid, email: a.email, display_name: `IT ${role}`, role, provider: 'password' }));
    }
    refused(await stranger.db().from('users').insert({ uid: imamA.uid, display_name: 'x', role: 'imam' }));
    refused(await stranger.db().from('users').insert({ uid: stranger.uid, display_name: 'x', role: 'mosque', verified: true }));
    assert.equal(ok(await imamA.db().from('users').select('uid')).length, 1);
  });

  let mosqueId;
  await step('imam and mosque profiles: pending until approved; contacts protected', async () => {
    const idA = ok(await imamA.db().rpc('save_imam', { p_id: null, p_fields: { name: 'IT Imam A', country: 'Berlin' }, p_contact: { phone: '+49 1' }, p_create: true }));
    assert.equal(idA, imamA.uid);
    ok(await imamB.db().rpc('save_imam', { p_id: null, p_fields: { name: 'IT Imam B' }, p_contact: { phone: '+49 2' }, p_create: true }));
    mosqueId = ok(await mosqueM.db().rpc('save_mosque', { p_id: null, p_fields: { mosque_name: 'IT Masjid', country: 'DE', city: 'Bonn' }, p_contact: { phone: '+49 3' } }));
    refused(await imamA.db().from('imams').update({ approval_status: 'approved' }).eq('id', imamA.uid).select());
    assert.equal(ok(await visitor.from('imams').select('id').eq('id', imamA.uid)).length, 0, 'pending profile hidden from visitors');
    // The admin approves A and the mosque; the mosque account becomes verified.
    ok(await adminUser.db().from('imams').update({ approval_status: 'approved', is_verified: true }).eq('id', imamA.uid));
    ok(await adminUser.db().from('mosques').update({ approval_status: 'approved' }).eq('id', mosqueId));
    assert.equal(ok(await mosqueM.db().from('users').select('verified').eq('uid', mosqueM.uid).single()).verified, true);
    assert.equal(ok(await visitor.from('imams').select('id').eq('id', imamA.uid)).length, 1);
    assert.equal(ok(await mosqueM.db().from('imam_contacts').select('phone').eq('imam_id', imamA.uid)).length, 1, 'verified mosque sees approved imam contact');
    assert.equal(ok(await mosqueM.db().from('imam_contacts').select('phone').eq('imam_id', imamB.uid)).length, 0, 'not a pending imam\'s');
    assert.equal(ok(await imamB.db().from('imam_contacts').select('phone').eq('imam_id', imamA.uid)).length, 0, 'imams do not see each other\'s');
    assert.equal(ok(await stranger.db().from('mosque_contacts').select('phone')).length, 0);
    assert.equal(ok(await imamA.db().from('mosque_contacts').select('phone').eq('mosque_id', mosqueId)).length, 1, 'approved imam sees mosque contact');
    refused(await visitor.from('imam_contacts').select('phone'));
  });

  await step('applications and messages: only the people concerned', async () => {
    ok(await imamA.db().from('applications').insert({ id: `${mosqueId}_${imamA.uid}`, mosque_id: mosqueId, mosque_owner_uid: mosqueM.uid, imam_id: imamA.uid, imam_uid: imamA.uid, status: 'pending' }));
    refused(await imamB.db().from('applications').insert({ id: `${mosqueId}_${imamB.uid}`, mosque_id: mosqueId, mosque_owner_uid: mosqueM.uid, imam_id: imamB.uid, imam_uid: imamB.uid, status: 'pending' }));
    ok(await mosqueM.db().from('applications').update({ status: 'interview_scheduled' }).eq('id', `${mosqueId}_${imamA.uid}`));
    assert.equal(ok(await imamB.db().from('applications').select('id')).length, 0);
    ok(await imamA.db().from('messages').insert({ participants: [imamA.uid, mosqueM.uid], sender_uid: imamA.uid, sender_type: 'imam', receiver_uid: mosqueM.uid, receiver_type: 'mosque', subject: 'IT', content: 'Hello', category: 'direct_inquiry' }));
    refused(await imamB.db().from('messages').insert({ participants: [imamA.uid, mosqueM.uid], sender_uid: imamA.uid, sender_type: 'imam', receiver_uid: mosqueM.uid, receiver_type: 'mosque', subject: 'forged', content: 'x', category: 'direct_inquiry' }));
    assert.equal(ok(await imamB.db().from('messages').select('id').contains('participants', [imamA.uid])).length, 0);
    const [m] = ok(await mosqueM.db().from('messages').select('id, is_read').contains('participants', [mosqueM.uid]));
    assert.equal(ok(await imamA.db().from('messages').update({ is_read: true }).eq('id', m.id).select()).length, 0, 'the sender cannot mark read');
    ok(await mosqueM.db().from('messages').update({ is_read: true, read_at: new Date().toISOString() }).eq('id', m.id));
  });

  await step('Storage: photos public, documents private, recitations by visibility', async () => {
    const jpeg = new Blob([Uint8Array.from([0xff, 0xd8, 0xff, 0xe0, ...randomBytes(64)])], { type: 'image/jpeg' });
    const pdf = new Blob([Buffer.concat([Buffer.from('%PDF-1.4\n'), randomBytes(64)])], { type: 'application/pdf' });
    const mp3 = new Blob([Buffer.concat([Buffer.from('ID3'), randomBytes(64)])], { type: 'audio/mpeg' });
    const photo = `${imamA.uid}/imam-it-${run}.jpg`;
    ok(await imamA.db().storage.from('photos').upload(photo, jpeg, { contentType: 'image/jpeg' }));
    refused(await imamB.db().storage.from('photos').upload(`${imamA.uid}/forged-${run}.jpg`, jpeg, { contentType: 'image/jpeg' }));
    const pub = await fetch(`${URL_}/storage/v1/object/public/photos/${photo}`);
    assert.equal(pub.status, 200, 'public photo readable by anyone');
    refused(await imamA.db().storage.from('photos').upload(`${imamA.uid}/x-${run}.svg`, new Blob(['<svg/>'], { type: 'image/svg+xml' }), { contentType: 'image/svg+xml' }));

    const doc = `${imamA.uid}/${imamA.uid}_visa-it-${run}.pdf`;
    ok(await imamA.db().storage.from('private-docs').upload(doc, pdf, { contentType: 'application/pdf' }));
    ok(await imamA.db().from('private_docs').insert({ id: `${imamA.uid}_visa`, owner_uid: imamA.uid, imam_id: imamA.uid, kind: 'visa', name: 'v.pdf', mime: 'application/pdf', size: pdf.size, storage_path: doc }));
    assert.ok(ok(await imamA.db().storage.from('private-docs').download(doc)).size > 0);
    ok(await adminUser.db().storage.from('private-docs').download(doc));
    refused(await mosqueM.db().storage.from('private-docs').download(doc));
    refused(await visitor.storage.from('private-docs').download(doc));
    assert.equal((await fetch(`${URL_}/storage/v1/object/public/private-docs/${doc}`)).ok, false);

    const rec = `${imamA.uid}/it-${run}.mp3`;
    ok(await imamA.db().storage.from('recitations').upload(rec, mp3, { contentType: 'audio/mpeg' }));
    refused(await imamB.db().storage.from('recitations').upload(`${imamA.uid}/forged-${run}.mp3`, mp3, { contentType: 'audio/mpeg' }));
    ok(await imamA.db().from('recitations').insert({ imam_id: imamA.uid, owner_uid: imamA.uid, kind: 'fatiha', title: 'IT', duration_sec: 20, visibility: 'mosques', storage_path: rec, size: mp3.size }));
    refused(await visitor.storage.from('recitations').download(rec));
    refused(await imamB.db().storage.from('recitations').download(rec));
    ok(await mosqueM.db().storage.from('recitations').download(rec));
    ok(await imamA.db().from('recitations').update({ visibility: 'public' }).eq('imam_id', imamA.uid));
    ok(await visitor.storage.from('recitations').download(rec));
    const meta = ok(await visitor.from('imams').select('recitation_meta').eq('id', imamA.uid).single()).recitation_meta;
    assert.equal(meta.visibility, 'public', 'public summary follows the recitation');
  });

  await step('Realtime: a member hears of their own new message, not of others\'', async () => {
    const heard = { mosque: 0, stranger: 0 };
    const leaked = [];
    const listen = (who, key) => new Promise(async (resolve, reject) => {
      const client = who.db();
      await client.realtime.setAuth(); // as src/lib/live.ts does before joining
      // Realtime may send a notice without data (errors: [...]) to a subscriber who may not see the row: only
      // events carrying the row count, and a notice must carry nothing of it.
      const onChange = (p) => {
        if (p.errors?.length) {
          if (env.DEBUG_REALTIME) console.log(`  notice for ${key}: ${JSON.stringify(p.errors)}`);
          if (Object.keys(p.new || {}).length || JSON.stringify(p).includes('ping')) leaked.push(key);
          return;
        }
        heard[key]++;
      };
      const ch = client.channel(`it-${key}-${run}`).on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, onChange);
      ch.subscribe((status) => (status === 'SUBSCRIBED' ? resolve({ client, ch }) : ['CHANNEL_ERROR', 'TIMED_OUT'].includes(status) && reject(new Error(`realtime ${status}`))));
    });
    const subs = await Promise.all([listen(mosqueM, 'mosque'), listen(stranger, 'stranger')]);
    await new Promise((r) => setTimeout(r, 1500));
    ok(await imamA.db().from('messages').insert({ participants: [imamA.uid, mosqueM.uid], sender_uid: imamA.uid, sender_type: 'imam', receiver_uid: mosqueM.uid, receiver_type: 'mosque', subject: 'IT realtime', content: 'ping', category: 'direct_inquiry' }));
    for (let i = 0; i < 20 && !heard.mosque; i++) await new Promise((r) => setTimeout(r, 500));
    await new Promise((r) => setTimeout(r, 1500));
    for (const s of subs) await s.client.removeChannel(s.ch);
    assert.equal(heard.mosque, 1, 'the receiver is told');
    assert.equal(heard.stranger, 0, 'nobody else is');
    assert.deepEqual(leaked, [], 'no row data in refusal notices');
  });

  await step('community: imams only; counters and notifications kept by the database', async () => {
    const post = ok(await imamA.db().from('posts').insert({ author_uid: imamA.uid, author_imam_id: imamA.uid, type: 'article', title: 'IT post', status: 'published', like_count: 9 }).select().single());
    assert.equal(post.like_count, 0);
    assert.equal(ok(await mosqueM.db().from('posts').select('id').eq('id', post.id)).length, 0, 'mosques do not see the community');
    refused(await imamB.db().from('post_votes').insert({ post_id: post.id, uid: imamB.uid, value: 1 }));
    ok(await adminUser.db().from('post_votes').insert({ post_id: post.id, uid: adminUser.uid, value: 1 }));
    ok(await adminUser.db().from('post_comments').insert({ post_id: post.id, author_uid: adminUser.uid, author_name: 'Admin', body: 'IT comment' }));
    const p = ok(await imamA.db().from('posts').select('like_count, comment_count').eq('id', post.id).single());
    assert.deepEqual(p, { like_count: 1, comment_count: 1 });
    assert.equal(ok(await imamA.db().from('notifications').select('type')).length, 1);
    assert.equal(ok(await imamB.db().from('notifications').select('type')).length, 0);
  });

  await step('live signals: a voter is told their votes changed; nobody else is', async () => {
    const got = { admin: 0, other: 0 };
    const subs = [];
    for (const [who, key] of [[adminUser, 'admin'], [imamB, 'other']]) {
      const client = who.db();
      await client.realtime.setAuth();
      const ch = client.channel(`sig-${key}-${run}`).on('postgres_changes', { event: '*', schema: 'public', table: 'live_signals' }, (p) => { if (!p.errors?.length) got[key]++; });
      await new Promise((res, rej) => ch.subscribe((st) => (st === 'SUBSCRIBED' ? res() : ['CHANNEL_ERROR', 'TIMED_OUT'].includes(st) && rej(new Error(st)))));
      subs.push({ client, ch });
    }
    await new Promise((r) => setTimeout(r, 1500));
    const [post] = ok(await adminUser.db().from('posts').select('id').eq('title', 'IT post'));
    ok(await adminUser.db().from('post_votes').update({ value: -1 }).eq('post_id', post.id).eq('uid', adminUser.uid));
    for (let i = 0; i < 20 && !got.admin; i++) await new Promise((r) => setTimeout(r, 500));
    await new Promise((r) => setTimeout(r, 1000));
    for (const x of subs) await x.client.removeChannel(x.ch);
    assert.ok(got.admin >= 1, 'the voter is told');
    assert.equal(got.other, 0, 'others are not');
    refused(await adminUser.db().from('post_votes').update({ post_id: 'elsewhere' }).eq('post_id', post.id).eq('uid', adminUser.uid).select());
  });

  await step('visitors: counts and statistics; nothing private', async () => {
    ok(await visitor.from('visits').insert({ at: new Date().toISOString() }));
    ok(await visitor.rpc('bump_profile_stat', { p_id: `imam_${imamA.uid}`, p_field: 'views' }));
    ok(await visitor.from('feedback').insert({ kind: 'message', name: 'IT', message: `integration test ${run}` }));
    for (const t of ['users', 'messages', 'applications', 'reports', 'feedback', 'private_docs', 'job_state', 'profile_stats']) {
      const r = await visitor.from(t).select('*').limit(1);
      assert.ok(r.error || r.data.length === 0, `visitor reads nothing from ${t}`);
    }
    refused(await visitor.rpc('visit_stats', { p_today: new Date().toISOString() }));
    ok(await adminUser.db().rpc('visit_stats', { p_today: new Date().toISOString() }));
  });

  await step('performance: public lists and own data', async () => {
    const time = async (fn) => { const t = Date.now(); await fn(); return Date.now() - t; };
    const t1 = await time(async () => ok(await visitor.from('imams').select('*').eq('approval_status', 'approved')));
    const t2 = await time(async () => ok(await mosqueM.db().from('messages').select('*').contains('participants', [mosqueM.uid])));
    const t3 = await time(async () => ok(await visitor.rpc('public_counts')));
    console.log(`  approved imams ${t1} ms, inbox ${t2} ms, counts ${t3} ms`);
    assert.ok(Math.max(t1, t2, t3) < 3000);
  });

  await step('profile edit log: owner\'s change is logged for the admins, who can undo it', async () => {
    ok(await imamB.db().from('imams').update({ ramadan_note: `IT ${run}` }).eq('id', imamB.uid).select('id').single());
    assert.equal(ok(await imamB.db().from('profile_edits').select('id')).length, 0, 'owners do not read the log');
    const [edit] = ok(await adminUser.db().from('profile_edits').select('*').eq('target_id', imamB.uid).order('at', { ascending: false }).limit(1));
    assert.equal(edit.changes.ramadanNote.after, `IT ${run}`);
    ok(await adminUser.db().rpc('revert_profile_edit', { p_id: edit.id }));
    const { ramadan_note } = ok(await imamB.db().from('imams').select('ramadan_note').eq('id', imamB.uid).single());
    assert.notEqual(ramadan_note, `IT ${run}`);
  });

  // Writes back exactly what is there: this test also runs against the live site, where the handle receives money.
  await step('support settings: visitors read, only admins write', async () => {
    const current = ok(await visitor.from('site_settings').select('*').eq('id', 'support').maybeSingle());
    refused(await imamB.db().from('site_settings').upsert({ id: 'support', enabled: true, handle: 'x', people: '1', mosques: '1' }).select('id'));
    ok(await adminUser.db().from('site_settings').upsert(current ?? { id: 'support', enabled: false, handle: '', people: '5', mosques: '50' }).select('id'));
    assert.deepEqual(ok(await visitor.from('site_settings').select('*').eq('id', 'support').maybeSingle())?.handle, current?.handle ?? '');
    if (!current) await admin.remove('site_settings', 'id=eq.support');
  });

  await step('account deletion removes the account\'s rows and returns its files', async () => {
    const objects = ok(await imamA.db().rpc('delete_my_data'));
    assert.ok(objects.some((o) => o.bucket === 'recitations') && objects.some((o) => o.bucket === 'private-docs'));
    for (const o of objects) {
      const removed = ok(await imamA.db().storage.from(o.bucket).remove([o.path]));
      assert.equal(removed.length, 1, `${o.bucket}/${o.path} removed by its owner`);
    }
    assert.equal((await admin.select('imams', `select=id&id=eq.${imamA.uid}`)).length, 0);
    assert.equal((await admin.select('messages', `select=id&participants=cs.{${imamA.uid}}`)).length, 0);
  });
} finally {
  // Clean-up: every row and file of the synthetic accounts, then the accounts.
  let removed = 0;
  for (const uid of created) {
    try {
      const objects = (await admin.rpc('purge_user', { p_uid: uid })) || [];
      for (const o of objects) await admin.storage.remove(o.bucket, [o.path]).catch(() => {});
      await admin.remove('admins', `uid=eq.${uid}`);
      await admin.remove('feedback', `message=eq.${encodeURIComponent(`integration test ${run}`)}`);
      await admin.remove('profile_stats', `id=eq.imam_${uid}`);
      await fbAdmin.deleteUser(uid);
      removed++;
    } catch (err) {
      console.log(`clean-up of ${uid} failed: ${err.message}`);
    }
  }
  for (const bucket of ['photos', 'private-docs', 'recitations']) {
    const leftovers = (await admin.storage.list(bucket)).filter((o) => o.name.includes(`-${run}.`) || o.name.includes(`it-${run}`)).map((o) => o.name);
    if (leftovers.length) await admin.storage.remove(bucket, leftovers);
  }
  const failed = results.filter((r) => !r.ok);
  console.log(`\n${results.length - failed.length}/${results.length} checks passed; ${removed}/${created.length} synthetic accounts removed.`);
  process.exitCode = failed.length ? 1 : 0;
}
