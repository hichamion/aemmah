import React, { useEffect, useState } from 'react';
import { BookOpen, Briefcase, Home, Languages, Loader2, MapPin, RefreshCw, TriangleAlert, Users } from 'lucide-react';
import { loadFallback, type Fallback, type FallbackImam, type FallbackMosque } from '../lib/fallback';
import { imamLanguages, imamTitle } from '../utils/helpers';
import { availabilityShort } from './MiniCards';
import { locale, t } from '../i18n';

/*
 * Shown instead of a list that Supabase failed to deliver (outage, download limit, paused project):
 * the daily copy as plain text. Nothing here can be opened, contacted or saved.
 */

const Line: React.FC<{ icon: React.ReactNode; children?: string }> = ({ icon, children }) =>
  children?.trim() ? (
    <p className="flex items-start gap-1.5 text-xs text-slate-600 leading-relaxed">
      <span className="text-amber-500 mt-0.5 shrink-0">{icon}</span>
      <span dir="auto" className="min-w-0">{children}</span>
    </p>
  ) : null;

const cardCls = 'bg-white rounded-2xl border border-slate-200 p-4 space-y-1.5';

const Imam: React.FC<{ imam: FallbackImam }> = ({ imam }) => {
  const av = availabilityShort(imam);
  return (
    <li className={cardCls}>
      <h3 dir="auto" className="text-lg font-arabswell text-slate-900">{imam.name}</h3>
      <p className="text-xs font-black text-emerald-800">{imamTitle(imam.titles)}</p>
      <Line icon={<Briefcase className="w-3.5 h-3.5" />}>{imam.currentJob}</Line>
      <Line icon={<MapPin className="w-3.5 h-3.5" />}>{[imam.country, imam.nationality].filter(Boolean).join(' • ')}</Line>
      <Line icon={<BookOpen className="w-3.5 h-3.5" />}>{imam.riwaya && t(imam.riwaya)}</Line>
      <Line icon={<Languages className="w-3.5 h-3.5" />}>{imamLanguages(imam).map((l) => t(l.name)).join(t('، '))}</Line>
      <span className={`inline-block text-[11px] font-black px-2 py-0.5 rounded-full border ${av.cls}`}>{av.label}</span>
    </li>
  );
};

const Mosque: React.FC<{ mosque: FallbackMosque }> = ({ mosque }) => (
  <li className={cardCls}>
    <h3 dir="auto" className="text-lg font-black font-amiri text-slate-900">{mosque.mosqueName}</h3>
    <p className="text-xs font-black text-emerald-800">{t(mosque.lookingType)}</p>
    <Line icon={<MapPin className="w-3.5 h-3.5" />}>{[mosque.city, mosque.country].filter(Boolean).join(t('، '))}</Line>
    <Line icon={<BookOpen className="w-3.5 h-3.5" />}>{mosque.riwayaRequired && t(mosque.riwayaRequired)}</Line>
    <Line icon={<Home className="w-3.5 h-3.5" />}>{`${t('السكن')}: ${mosque.housingProvided ? t('متوفر') : t('غير متوفر')}`}</Line>
    <Line icon={<Users className="w-3.5 h-3.5" />}>{mosque.salaryAndBenefits}</Line>
    {mosque.details?.trim() && <p dir="auto" className="text-xs text-slate-600 leading-relaxed whitespace-pre-line">{mosque.details}</p>}
  </li>
);

export const FallbackLists: React.FC<{ kind: 'imams' | 'mosques' }> = ({ kind }) => {
  // undefined: loading; null: no recent copy either.
  const [copy, setCopy] = useState<Fallback | null | undefined>(undefined);
  useEffect(() => {
    let cancelled = false;
    loadFallback()
      .then((c) => !cancelled && setCopy(c))
      .catch((err) => {
        console.warn('[fallback]', err);
        if (!cancelled) setCopy(null);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (copy === undefined) {
    return (
      <div className="flex-1 flex items-center justify-center py-24 text-slate-500 text-sm gap-2">
        <Loader2 className="w-5 h-5 animate-spin" />
        <span>{t('جاري تحميل البيانات…')}</span>
      </div>
    );
  }

  return (
    <section className="flex-1 py-6 px-4 sm:px-6 max-w-5xl mx-auto w-full space-y-4">
      <div role="status" className="rounded-2xl border border-amber-300 bg-amber-50 text-amber-950 p-4 text-sm leading-relaxed space-y-3">
        <p className="flex items-start gap-2">
          <TriangleAlert className="w-5 h-5 shrink-0 text-amber-600" />
          <span>
            {copy
              ? t('تعذر الوصول إلى قاعدة البيانات حالياً. هذه نسخة للقراءة فقط محفوظة بتاريخ {d}، دون صور ولا تلاوة ولا وسائل تواصل.', {
                  d: new Date(copy.generatedAt).toLocaleString(locale(), { dateStyle: 'long', timeStyle: 'short' }),
                })
              : t('تعذر الوصول إلى قاعدة البيانات حالياً. حاول مرة أخرى لاحقاً.')}
          </span>
        </p>
        <button type="button" onClick={() => window.location.reload()}
          className="inline-flex items-center gap-1.5 text-xs font-black px-4 py-2 rounded-full border border-amber-700 hover:bg-amber-100 cursor-pointer">
          <RefreshCw className="w-3.5 h-3.5" />
          {t('إعادة المحاولة')}
        </button>
      </div>
      {copy && (
        <>
          <h2 className="font-black text-slate-900">{kind === 'imams' ? t('قائمة الأئمة') : t('إعلانات المساجد')}</h2>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {kind === 'imams'
              ? copy.imams.map((imam, i) => <Imam key={i} imam={imam} />)
              : copy.mosques.map((mosque, i) => <Mosque key={i} mosque={mosque} />)}
          </ul>
        </>
      )}
    </section>
  );
};
