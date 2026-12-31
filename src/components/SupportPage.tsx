import React, { useState } from 'react';
import { ArrowRight, Check, Copy, HeartHandshake, Landmark, Wallet } from 'lucide-react';
import { useSupport } from './SupportSettings';
import { parseAmounts, paymentLink } from '../lib/support';
import { SUPPORT } from '../config';
import { t } from '../i18n';

/** Optional support page: bank transfer and/or PayPal, as configured in src/config.ts. */
export const SupportPage: React.FC<{ onBack: () => void; mosque: boolean }> = ({ onBack, mosque }) => {
  const [copied, setCopied] = useState('');
  const settings = useSupport();
  const [group, setGroup] = useState(mosque);
  const [value, choose] = useState('');
  const paypalUrl = settings && paymentLink(settings, value);
  const { bank } = SUPPORT;

  const copy = async (label: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value.replace(/\s+/g, label === 'iban' ? '' : ' '));
      setCopied(label);
      window.setTimeout(() => setCopied(''), 2000);
    } catch {
      // Clipboard not available: the value is visible and selectable anyway.
    }
  };

  const bankRows = [
    { key: 'holder', label: t('صاحب الحساب'), value: bank.holder },
    { key: 'iban', label: 'IBAN', value: bank.iban, ltr: true },
    { key: 'bic', label: 'BIC', value: bank.bic, ltr: true },
    { key: 'bankName', label: t('البنك'), value: bank.bankName },
    { key: 'reference', label: t('سبب التحويل'), value: bank.reference },
  ].filter((r) => r.value);

  return (
    <section className="flex-1 py-8 px-4 sm:px-6 lg:px-8 max-w-2xl mx-auto w-full space-y-4">
      <button onClick={onBack} className="text-brass-300 hover:text-brass-200 font-bold text-sm flex items-center gap-1 cursor-pointer">
        <ArrowRight className="w-4 h-4" />
        <span>{t('العودة للرئيسية')}</span>
      </button>

      <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-6">
        <header className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 font-amiri flex items-center gap-2">
            <HeartHandshake className="w-7 h-7 text-emerald-700" />
            {t('دعم اختياري للمنصة')}
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            {t('المنصة مجانية للأئمة والمساجد. الدعم اختياري تماماً، ويساعد على تغطية تكاليف التشغيل والتطوير. جزاكم الله خيراً.')}
          </p>
        </header>

        {settings?.enabled && bank.iban && (
          <div className="border border-slate-200 rounded-2xl p-5 space-y-3">
            <h2 className="font-black text-slate-900 flex items-center gap-2">
              <Landmark className="w-5 h-5 text-emerald-700" />
              {t('التحويل البنكي')}
            </h2>
            <dl className="space-y-2 text-sm">
              {bankRows.map((r) => (
                <div key={r.key} className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 rounded-xl px-3.5 py-2.5">
                  <dt className="text-slate-500 font-bold">{r.label}</dt>
                  <dd className="flex items-center gap-2">
                    <span dir={r.ltr ? 'ltr' : undefined} className="font-bold text-slate-900 select-all">
                      {r.value}
                    </span>
                    <button
                      onClick={() => copy(r.key, r.value)}
                      aria-label={t('نسخ {x}', { x: r.label })}
                      className="text-slate-400 hover:text-emerald-700 p-1 cursor-pointer"
                    >
                      {copied === r.key ? <Check className="w-4 h-4 text-emerald-700" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        )}

        <p className="text-sm leading-7 text-slate-700">{t('أئمة مبادرة فردية. يمكنك دعمها بمشاركة الموقع مع الأئمة ومسؤولي المساجد. لا تترتب على الاتفاق أي رسوم. الدعم لا يمنح أي مزايا إضافية.')}</p>
        {!settings?.enabled ? <p className="bg-slate-50 p-4 rounded-xl text-sm text-slate-600">{t('الدعم المالي غير متاح حالياً')}</p> : (
          <div className="border border-slate-200 rounded-2xl p-5 space-y-3">
            <h2 className="font-black text-slate-900 flex items-center gap-2">
              <Wallet className="w-5 h-5 text-sky-700" />
              PayPal
            </h2>
            <div className="flex flex-wrap gap-2">
              {[false, true].map(g => <button key={String(g)} aria-pressed={group === g}
                onClick={() => { setGroup(g); choose(''); }}
                className="rounded-full px-4 py-2 text-sm border aria-pressed:bg-emerald-800 aria-pressed:text-white">
                {g ? t('مبالغ المساجد باليورو') : t('مبالغ الأفراد باليورو')}
              </button>)}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2" dir="ltr">
              {parseAmounts(group ? settings.mosques : settings.people).map(n =>
                <button key={n} aria-pressed={String(n) === value} onClick={() => choose(String(n))}
                  className="rounded-xl border py-3 font-bold aria-pressed:bg-sky-100 aria-pressed:border-sky-700">{n} €</button>)}
            </div>
            <label className="block text-sm">{t('المبلغ باليورو (1–9999)')}
              <input dir="ltr" inputMode="numeric" maxLength={4} value={value}
                onChange={e => choose(e.target.value)} aria-invalid={!!value && !paypalUrl}
                className="w-full border rounded-xl p-3 mt-2" />
            </label>
            {paypalUrl ? <a
              href={paypalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-[#0070ba] hover:bg-[#005ea6] text-white font-black px-6 py-3 rounded-xl text-sm"
            >
              {t('الدعم عبر PayPal')} <bdi>{value} €</bdi>
            </a> : <button disabled className="rounded-xl bg-slate-200 px-6 py-3">{t('الدعم عبر PayPal')}</button>}
          </div>
        )}
      </div>
    </section>
  );
};
