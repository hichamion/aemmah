// Gives the signed-in Firebase account the custom claim role = "authenticated", without which Supabase treats
// its ID token as a visitor's (third-party auth). Called by the site once, at the first sign-in of an account
// that does not have the claim yet (src/lib/auth.ts → ensureSupabaseRole); existing accounts got it from
// scripts/ensure-role-claims.mjs, which the hourly job also runs as a safety net.
//
// Safety:
//  - only the caller's own account is changed: the uid comes from the Firebase ID token, verified here against
//    Google's keys (issuer and audience of this Firebase project, signature, expiry);
//  - the account's other custom claims are kept; an account already using "role" for something else is refused;
//  - Google access: keyless Workload Identity Federation. The function signs a short assertion with its own key
//    (secret WIF_PRIVATE_KEY), Google exchanges it for a token of a service account whose only rights are to read
//    and update Firebase accounts (custom role, see scripts/setup/firebase-role.mjs).
//
// Deployed with JWT verification off (the caller's token is a Firebase token, checked above).

import { createRemoteJWKSet, importPKCS8, jwtVerify, SignJWT } from 'npm:jose@5.9.6';

const PROJECT_ID = 'applied-sunspot-701dl';
const FIREBASE_KEYS = createRemoteJWKSet(new URL('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com'));
const env = (name: string) => {
  const value = Deno.env.get(name);
  if (!value) throw new Error(`${name} is not set`);
  return value;
};
const ALLOWED_ORIGINS = (Deno.env.get('ALLOWED_ORIGINS') ?? 'https://aemmah.com,https://www.aemmah.com,http://localhost:3000').split(',');

function cors(origin: string | null): Record<string, string> {
  return {
    'Access-Control-Allow-Origin': origin && ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0],
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info',
    Vary: 'Origin',
  };
}

let googleToken: { token: string; expires: number } | null = null;

/** Access token of the service account, through Workload Identity Federation (cached until shortly before expiry). */
async function serviceAccountToken(): Promise<string> {
  if (googleToken && googleToken.expires > Date.now() + 60_000) return googleToken.token;
  const audience = env('WIF_AUDIENCE');
  const key = await importPKCS8(env('WIF_PRIVATE_KEY'), 'RS256');
  const assertion = await new SignJWT({})
    .setProtectedHeader({ alg: 'RS256', kid: env('WIF_KEY_ID'), typ: 'JWT' })
    .setIssuer(env('WIF_ISSUER'))
    .setSubject('firebase-role')
    .setAudience(audience)
    .setIssuedAt()
    .setExpirationTime('5m')
    .sign(key);
  const sts = await fetch('https://sts.googleapis.com/v1/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      grantType: 'urn:ietf:params:oauth:grant-type:token-exchange',
      audience,
      scope: 'https://www.googleapis.com/auth/cloud-platform',
      requestedTokenType: 'urn:ietf:params:oauth:token-type:access_token',
      subjectTokenType: 'urn:ietf:params:oauth:token-type:jwt',
      subjectToken: assertion,
    }),
  });
  if (!sts.ok) throw new Error(`sts: HTTP ${sts.status} ${(await sts.text()).slice(0, 200)}`);
  const federated = (await sts.json()).access_token as string;
  const res = await fetch(`https://iamcredentials.googleapis.com/v1/projects/-/serviceAccounts/${env('GOOGLE_SERVICE_ACCOUNT')}:generateAccessToken`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${federated}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ scope: ['https://www.googleapis.com/auth/cloud-platform'], lifetime: '3600s' }),
  });
  if (!res.ok) throw new Error(`generateAccessToken: HTTP ${res.status} ${(await res.text()).slice(0, 200)}`);
  const out = await res.json();
  googleToken = { token: out.accessToken, expires: Date.parse(out.expireTime) };
  return googleToken.token;
}

// The service account belongs to the project, which is therefore its quota project (no x-goog-user-project:
// that would need an extra permission).
async function identityToolkit(path: string, body: unknown) {
  const res = await fetch(`https://identitytoolkit.googleapis.com/v1/projects/${PROJECT_ID}${path}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${await serviceAccountToken()}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`identitytoolkit${path}: HTTP ${res.status} ${(await res.text()).slice(0, 200)}`);
  return res.json();
}

Deno.serve(async (req) => {
  const headers = { ...cors(req.headers.get('Origin')), 'Content-Type': 'application/json' };
  const reply = (status: number, body: Record<string, unknown>) => new Response(JSON.stringify(body), { status, headers });
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers });
  if (req.method !== 'POST') return reply(405, { error: 'method not allowed' });

  const token = req.headers.get('Authorization')?.match(/^Bearer (.+)$/)?.[1];
  let uid: string;
  try {
    if (!token) throw new Error('no token');
    const { payload } = await jwtVerify(token, FIREBASE_KEYS, { issuer: `https://securetoken.google.com/${PROJECT_ID}`, audience: PROJECT_ID });
    if (typeof payload.sub !== 'string' || !payload.sub) throw new Error('no subject');
    if (payload.role === 'authenticated') return reply(200, { changed: false });
    uid = payload.sub;
  } catch {
    return reply(401, { error: 'a valid Firebase ID token is required' });
  }

  try {
    const lookup = await identityToolkit('/accounts:lookup', { localId: [uid] });
    const account = lookup.users?.[0];
    if (!account) return reply(404, { error: 'account not found' });
    const claims = account.customAttributes ? JSON.parse(account.customAttributes) : {};
    if (claims.role === 'authenticated') return reply(200, { changed: false });
    if ('role' in claims) return reply(409, { error: 'the account already has another "role" claim' });
    await identityToolkit('/accounts:update', { localId: uid, customAttributes: JSON.stringify({ ...claims, role: 'authenticated' }) });
    return reply(200, { changed: true });
  } catch (err) {
    console.error('firebase-role:', (err as Error).message);
    return reply(502, { error: 'could not update the account, try again later' });
  }
});
