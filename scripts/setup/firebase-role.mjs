#!/usr/bin/env node
/**
 * One-time setup of supabase/functions/firebase-role (idempotent: safe to run again, e.g. to rotate its key).
 *
 * Google Cloud (project applied-sunspot-701dl) — keyless, as the organisation forbids service-account keys:
 *   1. custom role "supabaseRoleClaims": only firebaseauth.users.get and firebaseauth.users.update;
 *   2. service account supabase-role-claims@…, with only that role on the project;
 *   3. Workload Identity pool "supabase" with an OIDC provider "firebase-role" that trusts one public key, and only
 *      the subject "firebase-role" (attribute condition); that subject may act as the service account.
 * Supabase (project pzpluhzagtfzjeuxmcgl):
 *   4. a new RSA key pair: the private key goes straight into the function's secrets (never printed or written to
 *      disk), the public key into the Google provider above (rotation = run this again);
 *   5. deploy the function without Supabase JWT verification (it verifies the Firebase token itself).
 *
 * Environment: GOOGLE_ACCESS_TOKEN (project owner; e.g. from the firebase-tools login), SUPABASE_ACCESS_TOKEN
 * (Supabase CLI login), SUPABASE_CLI (path of the supabase CLI). Run from the repository root.
 */
import { execFileSync } from 'node:child_process';
import { generateKeyPairSync, randomUUID } from 'node:crypto';

const PROJECT = 'applied-sunspot-701dl';
const PROJECT_NUMBER = '946962887047';
const SUPABASE_REF = 'pzpluhzagtfzjeuxmcgl';
const ROLE_ID = 'supabaseRoleClaims';
const SA_ID = 'supabase-role-claims';
const SA = `${SA_ID}@${PROJECT}.iam.gserviceaccount.com`;
const POOL = 'supabase';
const PROVIDER = 'firebase-role';
const ISSUER = `https://${SUPABASE_REF}.supabase.co/functions/v1/firebase-role`;
const AUDIENCE = `//iam.googleapis.com/projects/${PROJECT_NUMBER}/locations/global/workloadIdentityPools/${POOL}/providers/${PROVIDER}`;
const PRINCIPAL = `principal://iam.googleapis.com/projects/${PROJECT_NUMBER}/locations/global/workloadIdentityPools/${POOL}/subject/firebase-role`;

const google = process.env.GOOGLE_ACCESS_TOKEN;
const supabaseToken = process.env.SUPABASE_ACCESS_TOKEN;
if (!google || !supabaseToken) throw new Error('GOOGLE_ACCESS_TOKEN and SUPABASE_ACCESS_TOKEN are required');

async function g(method, url, body, okStatuses = []) {
  const res = await fetch(url, {
    method,
    headers: { Authorization: `Bearer ${google}`, 'Content-Type': 'application/json', 'x-goog-user-project': PROJECT },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  if (!res.ok && !okStatuses.includes(res.status)) throw new Error(`${method} ${url.split('?')[0]} → ${res.status} ${text.slice(0, 300)}`);
  return { status: res.status, body: text ? JSON.parse(text) : null };
}

/** Waits for a long-running Google operation (WIF pools and providers are created asynchronously). */
async function wait(op, base) {
  for (let i = 0; op && !op.done && op.name && i < 30; i++) {
    await new Promise((r) => setTimeout(r, 2000));
    op = (await g('GET', `${base}/${op.name}`)).body;
  }
  if (op?.error) throw new Error(`operation failed: ${JSON.stringify(op.error)}`);
}

async function addBinding(getUrl, setUrl, role, member) {
  const policy = (await g('POST', getUrl, { options: { requestedPolicyVersion: 3 } })).body;
  policy.bindings ??= [];
  let binding = policy.bindings.find((b) => b.role === role && !b.condition);
  if (binding?.members.includes(member)) return false;
  if (!binding) policy.bindings.push((binding = { role, members: [] }));
  binding.members.push(member);
  await g('POST', setUrl, { policy });
  return true;
}

const iam = 'https://iam.googleapis.com/v1';
const log = (s) => console.log(s);

// 0. APIs used by Workload Identity Federation (free).
for (const api of ['sts.googleapis.com', 'iamcredentials.googleapis.com', 'iam.googleapis.com']) {
  const svc = (await g('GET', `https://serviceusage.googleapis.com/v1/projects/${PROJECT}/services/${api}`)).body;
  if (svc.state !== 'ENABLED') {
    await wait((await g('POST', `https://serviceusage.googleapis.com/v1/projects/${PROJECT}/services/${api}:enable`, {})).body, 'https://serviceusage.googleapis.com/v1');
    log(`enabled ${api}`);
  }
}

// 1. custom role
const roleName = `projects/${PROJECT}/roles/${ROLE_ID}`;
const role = await g('GET', `${iam}/${roleName}`, null, [404]);
if (role.status === 404) {
  await g('POST', `${iam}/projects/${PROJECT}/roles`, {
    roleId: ROLE_ID,
    role: { title: 'Supabase role claim', description: 'Read and update Firebase Auth accounts (custom claim role for Supabase)', includedPermissions: ['firebaseauth.users.get', 'firebaseauth.users.update'], stage: 'GA' },
  });
  log(`created role ${roleName}`);
} else if (role.body.deleted) {
  await g('POST', `${iam}/${roleName}:undelete`, {});
  log(`restored role ${roleName}`);
} else log(`role ${roleName} exists`);

// 2. service account and its project role
const sa = await g('GET', `${iam}/projects/${PROJECT}/serviceAccounts/${SA}`, null, [404]);
if (sa.status === 404) {
  await g('POST', `${iam}/projects/${PROJECT}/serviceAccounts`, { accountId: SA_ID, serviceAccount: { displayName: 'Supabase firebase-role function', description: 'Adds the Supabase role claim to Firebase accounts (no keys; used through Workload Identity Federation)' } });
  log(`created service account ${SA}`);
  await new Promise((r) => setTimeout(r, 5000)); // a new account takes a moment to be usable in policies
} else log(`service account ${SA} exists`);
const crm = `https://cloudresourcemanager.googleapis.com/v1/projects/${PROJECT}`;
if (await addBinding(`${crm}:getIamPolicy`, `${crm}:setIamPolicy`, roleName, `serviceAccount:${SA}`)) log('granted the role to the service account');

// 3 + 4. key pair, pool, provider
const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
const kid = randomUUID();
const jwk = { ...publicKey.export({ format: 'jwk' }), kid, alg: 'RS256', use: 'sig' };
const poolBase = `${iam}/projects/${PROJECT_NUMBER}/locations/global/workloadIdentityPools`;
const pool = await g('GET', `${poolBase}/${POOL}`, null, [404]);
if (pool.status === 404) {
  await wait((await g('POST', `${poolBase}?workloadIdentityPoolId=${POOL}`, { displayName: 'Supabase', description: 'Supabase Edge Functions of the Aemmah project' })).body, iam);
  log(`created pool ${POOL}`);
} else if (pool.body.state === 'DELETED') {
  await wait((await g('POST', `${poolBase}/${POOL}:undelete`, {})).body, iam);
}
const provider = {
  displayName: 'firebase-role function',
  attributeMapping: { 'google.subject': 'assertion.sub' },
  attributeCondition: "assertion.sub == 'firebase-role'",
  oidc: { issuerUri: ISSUER, allowedAudiences: [AUDIENCE], jwksJson: JSON.stringify({ keys: [jwk] }) },
};
const providerUrl = `${poolBase}/${POOL}/providers/${PROVIDER}`;
const existing = await g('GET', providerUrl, null, [404]);
if (existing.status === 404) {
  await wait((await g('POST', `${poolBase}/${POOL}/providers?workloadIdentityPoolProviderId=${PROVIDER}`, provider)).body, iam);
  log(`created provider ${PROVIDER}`);
} else {
  if (existing.body.state === 'DELETED') await wait((await g('POST', `${providerUrl}:undelete`, {})).body, iam);
  await wait((await g('PATCH', `${providerUrl}?updateMask=displayName,attributeMapping,attributeCondition,oidc`, provider)).body, iam);
  log(`updated provider ${PROVIDER} (new key ${kid})`);
}
const saUrl = `${iam}/projects/${PROJECT}/serviceAccounts/${SA}`;
if (await addBinding(`${saUrl}:getIamPolicy`, `${saUrl}:setIamPolicy`, 'roles/iam.workloadIdentityUser', PRINCIPAL)) log('allowed the function to act as the service account');

// 4. secrets of the function (the private key is sent directly, never shown)
const secrets = [
  { name: 'WIF_PRIVATE_KEY', value: privateKey.export({ type: 'pkcs8', format: 'pem' }) },
  { name: 'WIF_KEY_ID', value: kid },
  { name: 'WIF_ISSUER', value: ISSUER },
  { name: 'WIF_AUDIENCE', value: AUDIENCE },
  { name: 'GOOGLE_SERVICE_ACCOUNT', value: SA },
  { name: 'ALLOWED_ORIGINS', value: 'https://aemmah.com,https://www.aemmah.com,https://hichamion.github.io,http://localhost:3000,http://127.0.0.1:3000' },
];
const res = await fetch(`https://api.supabase.com/v1/projects/${SUPABASE_REF}/secrets`, {
  method: 'POST',
  headers: { Authorization: `Bearer ${supabaseToken}`, 'Content-Type': 'application/json' },
  body: JSON.stringify(secrets),
});
if (!res.ok) throw new Error(`Supabase secrets → ${res.status}`);
log(`stored ${secrets.length} function secrets`);

// 5. deploy
execFileSync(process.env.SUPABASE_CLI || 'supabase', ['functions', 'deploy', 'firebase-role', '--no-verify-jwt', '--use-api', `--remote=${SUPABASE_REF}`, '--yes'], {
  stdio: 'inherit', env: { ...process.env, SUPABASE_ACCESS_TOKEN: supabaseToken },
});
log('deployed firebase-role');
