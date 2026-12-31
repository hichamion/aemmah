import { doc, runTransaction, type Firestore } from 'firebase/firestore';

export const defaults = {
  enabled: false,
  handle: '',
  people: '5,10,20,50',
  mosques: '50,100,150,250',
};
export type Settings = typeof defaults;

export function parseAmounts(raw: string) {
  const values = raw.split(/[,،]/).map(s => s.trim());
  if (values.length > 6 || values.some(s => !/^[1-9]\d{0,3}$/.test(s))) return [];
  return [...new Set(values.map(Number))];
}

export function normalizeSettings(s: Settings): Settings {
  return { enabled: s.enabled, handle: s.handle.trim(),
    people: parseAmounts(s.people).join(','), mosques: parseAmounts(s.mosques).join(',') };
}

export function validSettings(s: Settings) {
  return typeof s?.enabled === 'boolean' && typeof s.handle === 'string'
    && ((!s.enabled && !s.handle) || /^[a-zA-Z0-9]{1,20}$/.test(s.handle))
    && [s.people, s.mosques].every(v => typeof v === 'string' && /^[1-9][0-9]{0,3}(,[1-9][0-9]{0,3}){0,5}$/.test(v));
}

export function paymentLink(s: Settings, value: string) {
  if (!validSettings(s) || !s.enabled || !/^[1-9]\d{0,3}$/.test(value)) return '';
  return 'https://paypal.me/' + s.handle + '/' + value + 'EUR';
}

// Called after closure succeeds. A transaction prevents duplicate invitations across devices.
export function claimSupportPrompt(db: Firestore, uid: string) {
  return runTransaction(db, async tx => {
    const profile = doc(db, 'users', uid);
    const account = await tx.get(profile);
    if (account.get('role') !== 'mosque' || account.get('supportPromptShown')) return false;
    const settings = (await tx.get(doc(db, 'siteSettings', 'support'))).data() as Settings | undefined;
    if (!settings?.enabled || !validSettings(settings)) return false;
    tx.update(profile, { supportPromptShown: true });
    return true;
  });
}
