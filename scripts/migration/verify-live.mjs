#!/usr/bin/env node
/**
 * Which version is live on aemmah.com? Prints NEW (Supabase) or OLD (Firestore), and for NEW checks that the
 * public data loads. Exit 0 = the expected version (argument: new|old) is live and works, 1 otherwise.
 *   node scripts/migration/verify-live.mjs new|old
 */
const expect = process.argv[2];
const site = 'https://aemmah.com/';
const html = await (await fetch(`${site}?v=${Date.now()}`, { cache: 'no-store' })).text();
const bundle = html.match(/assets\/index-[\w-]+\.js/)?.[0];
if (!bundle) {
  console.log('could not find the site bundle');
  process.exit(1);
}
const js = await (await fetch(site + bundle)).text();
const live = js.includes('pzpluhzagtfzjeuxmcgl.supabase.co') ? 'NEW' : js.includes('firestore.googleapis.com') ? 'OLD' : 'UNKNOWN';
console.log(`live version: ${live} (${bundle})`);
let ok = live === expect?.toUpperCase();
if (live === 'NEW') {
  const res = await fetch('https://pzpluhzagtfzjeuxmcgl.supabase.co/rest/v1/rpc/public_counts', {
    method: 'POST', headers: { apikey: 'sb_publishable_OGrFVgZAWgFQLpvl2VuhgQ__U4AvvsE', 'Content-Type': 'application/json' }, body: '{}',
  });
  const counts = res.ok ? await res.json() : null;
  console.log(`public data: ${res.ok ? `${counts.approvedImams} approved imams, ${counts.approvedMosques} approved mosques` : `HTTP ${res.status}`}`);
  ok = ok && res.ok && counts.approvedImams > 0;
}
console.log(ok ? 'RESULT: OK' : 'RESULT: NOT OK');
process.exit(ok ? 0 : 1);
