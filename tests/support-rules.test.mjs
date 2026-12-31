// Start Firestore emulator with firestore.rules and project demo-aemmah.
// FIRESTORE_EMULATOR_HOST=127.0.0.1:8898 node --test tests/support-rules.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { initializeApp, deleteApp } from 'firebase/app';
import { connectFirestoreEmulator, getFirestore, doc, setDoc, deleteDoc, updateDoc, getDoc, setLogLevel } from 'firebase/firestore';
import { defaults, claimSupportPrompt } from '../src/lib/support.ts';

const host = process.env.FIRESTORE_EMULATOR_HOST;
test('support access, server validation and one-time prompt', { skip: !host }, async t => {
  assert.match(host, /^127\.0\.0\.1:\d+$/);
  setLogLevel('silent');
  function client(sub, claims = {}) {
    const app = initializeApp({projectId:'demo-aemmah'}, sub || 'anonymous');
    t.after(() => deleteApp(app));
    const db = getFirestore(app);
    connectFirestoreEmulator(db, '127.0.0.1', Number(host.split(':')[1]),
      sub ? {mockUserToken:{sub, ...claims}} : {});
    return db;
  }
  const admin = client('admin', {email:'admin@aemmah.com',email_verified:true});
  const owner = client('mosque' + Date.now());
  const ref = db => doc(db, 'siteSettings/support');
  const deny = promise => assert.rejects(promise, {code:'permission-denied'});
  for (const db of [client(), owner, client('fake',{email:'admin@aemmah.com',email_verified:false})]) {
    await deny(setDoc(ref(db),defaults));
  }
  await setDoc(ref(admin),defaults);
  await updateDoc(ref(admin),{enabled:true,handle:'Example',people:'1,2,3,4,5,9999'});
  for (const patch of [{enabled:false},{handle:'Other'},{people:'10'},{mosques:'100'}]) {
    await deny(updateDoc(ref(owner),patch));
  }
  for (const patch of [{enabled:'true'}, {handle:''},{handle:'a@example.org'}, {handle:'x/10'}, {handle:'a'.repeat(21)}, {url:'x'}]) {
    await deny(updateDoc(ref(admin),patch));
  }
  for (const key of ['people','mosques']) {
    for (const value of ['','0','01','-10','10.5','10000','10,','1,2,3,4,5,6,7','bad',100,null]) {
      await deny(updateDoc(ref(admin),{[key]:value}));
    }
  }
  await deny(setDoc(ref(admin),{enabled:false}));
  await deny(deleteDoc(ref(admin)));
  await setDoc(ref(admin),defaults);
  const uid = owner.app.name;
  const profile = doc(owner,'users',uid);
  await setDoc(profile,{uid,role:'mosque',privacyAcceptedAt:new Date().toISOString(),displayName:'Test',email:'test@example.org'});
  const claim = () => claimSupportPrompt(owner, uid);
  assert.equal(await claim(), false);
  await updateDoc(ref(admin), {enabled:true,handle:'Example'});
  assert.deepEqual((await Promise.all([claim(),claim()])).sort(),[false,true]);
  assert.equal(await claim(), false);
  await setDoc(ref(admin),defaults);
  await deny(updateDoc(profile,{supportPromptShown:false}));
  assert.equal((await getDoc(profile)).get('supportPromptShown'), true);
});
