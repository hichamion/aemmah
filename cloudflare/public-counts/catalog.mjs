import firebaseConfig from '../../src/firebase-applet-config.json' with { type: 'json' };

export const CATALOG_KEY = 'public-catalog-v2';
export const HOME_KEY = 'public-home-v1';
export const MAX_CATALOG_AGE_MS = 60 * 60 * 1000;

const fields = {
  imams: ['ownerUid', 'name', 'age', 'country', 'nationality', 'titles', 'currentJob', 'experiences',
    'certificates', 'preferredLocations', 'languageList', 'maritalStatus', 'khateeb', 'livesInEurope',
    'recitationMeta', 'hasVisa', 'hasCerts', 'degree', 'riwaya', 'languages', 'germanLevel', 'youtubeUrl',
    'cvText', 'availabilityState', 'ramadanNote', 'availableAfterDate', 'photo', 'approvalStatus',
    'isVerified', 'createdAt', 'updatedAt'],
  mosques: ['ownerUid', 'mosqueName', 'legalName', 'country', 'city', 'fullAddress', 'lookingType',
    'riwayaRequired', 'activeState', 'requirements', 'details', 'salaryAndBenefits', 'housingProvided',
    'photo', 'approvalStatus', 'approvedAt', 'createdAt', 'updatedAt'],
  testimonials: ['name', 'role', 'bio', 'city', 'idea', 'design', 'suggestions', 'text', 'createdAt', 'status', 'pinned'],
  announcements: ['chip', 'title', 'text', 'cta', 'target', 'url', 'image', 'order', 'active', 'createdAt', 'updatedAt'],
  home: ['showDefaultSlides'],
};

const nestedFields = {
  experiences: ['title', 'place', 'from', 'to'],
  certificates: ['name', 'issuer', 'year'],
  preferredLocations: ['country', 'area'],
  languageList: ['name', 'level'],
  khateeb: ['term', 'mode', 'regions', 'radiusKm', 'hasCar'],
  recitationMeta: ['kind', 'title', 'durationSec', 'visibility', 'createdAt'],
};

function decode(value) {
  if ('stringValue' in value) return value.stringValue;
  if ('booleanValue' in value) return value.booleanValue;
  if ('integerValue' in value) return Number(value.integerValue);
  if ('doubleValue' in value) return value.doubleValue;
  if ('nullValue' in value) return null;
  if ('arrayValue' in value) return (value.arrayValue.values || []).map(decode);
  if ('mapValue' in value) return Object.fromEntries(Object.entries(value.mapValue.fields || {}).map(([key, item]) => [key, decode(item)]));
  throw new Error('Unsupported Firestore field type');
}

function pick(value, allowed) {
  const result = {};
  for (const key of allowed) if (Object.hasOwn(value, key)) result[key] = value[key];
  return result;
}

function publicDocument(document, kind) {
  const output = {};
  for (const key of fields[kind]) {
    if (Object.hasOwn(document.fields || {}, key)) output[key] = decode(document.fields[key]);
  }
  for (const [key, allowed] of Object.entries(nestedFields)) {
    if (Array.isArray(output[key])) output[key] = output[key].map((item) => pick(item, allowed));
    else if (output[key] && typeof output[key] === 'object') output[key] = pick(output[key], allowed);
  }
  return { ...output, id: decodeURIComponent(document.name.split('/').pop()) };
}

async function queryDocuments(kind, filter, fetchImpl) {
  const { projectId, firestoreDatabaseId, apiKey } = firebaseConfig;
  const root = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}/databases/${encodeURIComponent(firestoreDatabaseId)}/documents`;
  const structuredQuery = { from: [{ collectionId: kind }], select: { fields: fields[kind].map((fieldPath) => ({ fieldPath })) } };
  if (filter) structuredQuery.where = { fieldFilter: { field: { fieldPath: filter[0] }, op: 'EQUAL', value: { stringValue: filter[1] } } };
  const response = await fetchImpl(`${root}:runQuery`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Goog-Api-Key': apiKey },
    body: JSON.stringify({ structuredQuery }),
  });
  if (!response.ok) throw new Error(`Firestore ${kind} query failed: HTTP ${response.status}`);
  const result = await response.json();
  if (!Array.isArray(result) || result.some((item) => item.error)) throw new Error(`Invalid Firestore ${kind} response`);
  return result.filter((item) => item.document).map((item) => publicDocument(item.document, kind));
}

async function homeSettings(fetchImpl) {
  const { projectId, firestoreDatabaseId, apiKey } = firebaseConfig;
  const root = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}/databases/${encodeURIComponent(firestoreDatabaseId)}/documents`;
  const response = await fetchImpl(`${root}/siteSettings/home`, { headers: { 'X-Goog-Api-Key': apiKey } });
  if (response.status === 404) return true;
  if (!response.ok) throw new Error(`Firestore home settings failed: HTTP ${response.status}`);
  const home = publicDocument(await response.json(), 'home');
  return home.showDefaultSlides !== false;
}

export async function refreshCatalog(env, fetchImpl = fetch, now = Date.now()) {
  const [imams, mosques, testimonials, announcements, showDefaults] = await Promise.all([
    queryDocuments('imams', ['approvalStatus', 'approved'], fetchImpl),
    queryDocuments('mosques', ['approvalStatus', 'approved'], fetchImpl),
    queryDocuments('testimonials', ['status', 'approved'], fetchImpl),
    queryDocuments('announcements', null, fetchImpl),
    homeSettings(fetchImpl),
  ]);
  if (imams.some((item) => item.approvalStatus !== 'approved')
    || mosques.some((item) => item.approvalStatus !== 'approved')
    || testimonials.some((item) => item.status !== 'approved')) {
    throw new Error('Firestore returned an unapproved public record');
  }
  const snapshot = {
    generatedAt: now,
    imams: imams.filter((item) => item.availabilityState !== 'paused'),
    mosques: mosques.filter((item) => item.activeState !== 'closed'),
    testimonials,
    announcements: announcements.filter((item) => item.active),
    showDefaults,
    counts: {
      imams: imams.filter((item) => item.availabilityState !== 'paused').length,
      mosques: mosques.filter((item) => item.activeState !== 'closed').length,
      approvedImams: imams.length,
      approvedMosques: mosques.length,
    },
  };
  const { generatedAt, counts } = snapshot;
  const options = { expiration: Math.floor((now + MAX_CATALOG_AGE_MS) / 1000), metadata: { generatedAt } };
  await Promise.all([
    env.PUBLIC_COUNTS.put(CATALOG_KEY, JSON.stringify({ generatedAt, imams: snapshot.imams, mosques: snapshot.mosques }), options),
    env.PUBLIC_COUNTS.put(HOME_KEY, JSON.stringify({ generatedAt, testimonials: snapshot.testimonials, announcements: snapshot.announcements, showDefaults, counts }), options),
  ]);
  return snapshot;
}
