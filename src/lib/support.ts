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

export function validSettings(s: Settings) {
  return typeof s?.enabled === 'boolean' && typeof s.handle === 'string'
    && ((!s.enabled && !s.handle) || /^[a-zA-Z0-9]{1,20}$/.test(s.handle))
    && [s.people, s.mosques].every(v => typeof v === 'string' && parseAmounts(v).length > 0);
}

export function paymentLink(s: Settings, value: string) {
  if (!validSettings(s) || !s.enabled || !/^[1-9]\d{0,3}$/.test(value)) return '';
  return 'https://paypal.me/' + s.handle + '/' + value + 'EUR';
}
