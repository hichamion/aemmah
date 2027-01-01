import { useEffect, useState } from 'react';
import { supabase } from '../supabase';
import { maybe, must } from '../lib/errors';
import { subscribeLive } from '../lib/live';
import { t } from '../i18n';
import { defaults, Settings, validSettings } from '../lib/support';

export function useSupport() {
  const [settings, setSettings] = useState<Settings | null>(null);
  useEffect(() => subscribeLive(
    [{ table: 'site_settings', filter: 'id=eq.support' }],
    async () => (await maybe(supabase.from('site_settings').select('enabled, handle, people, mosques').eq('id', 'support').maybeSingle())) ?? defaults,
    data => setSettings(validSettings(data as Settings) ? data as Settings : null),
    () => setSettings(null),
  ), []);
  return settings;
}

export function SupportAdmin() {
  const saved = useSupport();
  const [draft, edit] = useState<Settings | null>(null);
  const [busy, setBusy] = useState(false);
  const [status, report] = useState('');
  const s = draft ?? saved ?? defaults;
  function change(patch: Partial<Settings>) {
    report('');
    edit({ ...s, ...patch });
  }
  async function save() {
    setBusy(true);
    try {
      await must(supabase.from('site_settings').upsert({ id: 'support', ...s }).select('id'));
      edit(null);
      report('تم حفظ إعدادات الدعم');
    } catch {
      report('تعذر حفظ إعدادات الدعم');
    } finally { setBusy(false); }
  }
  return <details className="bg-white rounded-2xl p-5 border border-slate-200 text-slate-800">
    <summary className="font-bold cursor-pointer">{t('إعدادات الدعم')}</summary>
    <fieldset disabled={busy || !saved} className="mt-4 grid gap-4 text-sm">
      <p>{t('فعّل الدفع فقط بعد التأكد من أهلية الحساب والوضع الضريبي. اسم PayPal.Me علني.')}</p>
      {(['handle','people','mosques'] as const).map(key =>
        <label key={key}>{key === 'handle' ? 'PayPal.Me/' : key === 'people' ? t('مبالغ الأفراد باليورو') : t('مبالغ المساجد باليورو')}
          <input dir="ltr" className="block border rounded-lg p-2 w-full" value={s[key]}
            maxLength={key === 'handle' ? 20 : 40} onChange={e => change({[key]: e.target.value})} />
        </label>)}
      <label><input type="checkbox" checked={s.enabled} onChange={e => change({enabled:e.target.checked})} /> {t('تفعيل الدفع عبر PayPal')}</label>
      {!validSettings(s) && <p role="alert">{t('تحقق من اسم PayPal.Me وأدخل حتى 6 مبالغ صحيحة بين 1 و9999 مفصولة بفواصل.')}</p>}
      <button type="button" className="bg-emerald-800 text-white rounded-xl py-2 disabled:opacity-50" disabled={!draft || !validSettings(s)} onClick={save}>{t('حفظ إعدادات الدعم')}</button>
    </fieldset>
    <p role="status">{status ? t(status) : !saved ? t('بانتظار الاتصال بالخادم') : ''}</p>
  </details>;
}
