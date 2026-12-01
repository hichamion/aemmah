import React from 'react';
import { Award, BookOpenText, Briefcase, Camera, CheckCircle2, Circle, Image as ImageIcon, Languages, Megaphone, Mic } from 'lucide-react';
import { ImamProfile } from '../types';
import { t } from '../i18n';

/*
 * «Complete your profile»: what a mosque looks at first, with what is still missing in the imam's own
 * profile. Shown in his account until everything is filled in; then a short «complete» note with the
 * invitation to share his CV image.
 */

type Item = { key: string; done: boolean; label: string; hint: string; icon: React.ReactNode; action: 'edit' | 'recitation' };

export const profileItems = (imam: ImamProfile): Item[] => [
  { key: 'photo', done: !!(imam.photo || '').trim(), label: 'صورة شخصية واضحة', hint: 'الملف بصورة حقيقية يلفت انتباه المساجد أكثر.', icon: <Camera className="w-4 h-4" />, action: 'edit' },
  { key: 'recitation', done: !!imam.recitationMeta || !!(imam.youtubeUrl || '').trim(), label: 'عيّنة تلاوة أو خطبة', hint: 'تسجيل قصير من هاتفك يكفي، وهو أول ما تسمعه المساجد.', icon: <Mic className="w-4 h-4" />, action: 'recitation' },
  { key: 'certs', done: (imam.certificates?.length ?? 0) > 0, label: 'الشواهد والإجازات', hint: 'اذكر إجازاتك وشهاداتك وسنواتها.', icon: <Award className="w-4 h-4" />, action: 'edit' },
  { key: 'experience', done: (imam.experiences?.length ?? 0) > 0 || !!(imam.currentJob || '').trim(), label: 'الخبرات (الإمامة والخطابة والتحفيظ)', hint: 'أين أممت أو خطبت أو درّست، ومتى.', icon: <Briefcase className="w-4 h-4" />, action: 'edit' },
  { key: 'cv', done: (imam.cvText || '').trim().length >= 60, label: 'نبذة قصيرة في السيرة الذاتية', hint: 'بضعة أسطر تعرّف بك وبما تقدّمه.', icon: <BookOpenText className="w-4 h-4" />, action: 'edit' },
  { key: 'languages', done: (imam.languageList?.length ?? 0) > 0, label: 'اللغات ومستواك فيها', hint: 'لغة البلد مهمة كثيراً للمساجد في أوروبا.', icon: <Languages className="w-4 h-4" />, action: 'edit' },
];

export const ProfileChecklist: React.FC<{
  imam: ImamProfile;
  onEdit: () => void;
  onRecitation: () => void;
  onViewCv: () => void;
}> = ({ imam, onEdit, onRecitation, onViewCv }) => {
  const items = profileItems(imam);
  const done = items.filter((i) => i.done).length;
  const pct = Math.round((done / items.length) * 100);
  const complete = done === items.length;

  const shareBtn = (
    <button type="button" onClick={onViewCv}
      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-black cursor-pointer">
      <ImageIcon className="w-4 h-4" /> {t('معاينة سيرتي وتحميلها صورة')}
    </button>
  );

  if (complete)
    return (
      <div className="flex flex-wrap items-center gap-3 bg-emerald-50 border border-emerald-200 rounded-3xl p-4 sm:p-5 text-emerald-950">
        <CheckCircle2 className="w-7 h-7 text-emerald-600 shrink-0" />
        <div className="flex-1 min-w-48">
          <p className="font-black">{t('ملفك مكتمل، بارك الله فيك')}</p>
          <p className="text-xs text-emerald-900/80">{t('حمّل سيرتك الذاتية صورةً جميلة وانشرها على وسائل التواصل، فهذا يعرّف المساجد بك وبالمنصة.')}</p>
        </div>
        {shareBtn}
      </div>
    );

  return (
    <section className="bg-white border-2 border-amber-300 rounded-3xl p-5 sm:p-6 space-y-4 shadow-sm text-slate-800" aria-label={t('أكمل ملفك')}>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h3 className="text-lg font-black text-slate-900">{t('أكمل ملفك ليصل إلى المساجد بأفضل صورة')}</h3>
          <p className="text-xs text-slate-500">{t('الملفات المكتملة تراها المساجد أولاً وتثق بها أكثر.')}</p>
        </div>
        <span className="text-2xl font-black text-amber-600 tabular-nums">{pct}%</span>
      </div>
      <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
        <div className="h-full bg-gradient-to-l from-amber-400 to-emerald-600 transition-all" style={{ width: `${pct}%` }} />
      </div>
      <ul className="grid sm:grid-cols-2 gap-2">
        {items.map((it) => (
          <li key={it.key} className={`flex items-start gap-3 rounded-2xl border p-3 ${it.done ? 'bg-emerald-50/60 border-emerald-100' : 'bg-amber-50/60 border-amber-200'}`}>
            <span className={`mt-0.5 shrink-0 ${it.done ? 'text-emerald-600' : 'text-amber-500'}`}>{it.done ? <CheckCircle2 className="w-5 h-5" /> : <Circle className="w-5 h-5" />}</span>
            <span className="flex-1 min-w-0">
              <span className="flex items-center gap-1.5 font-black text-sm text-slate-900">{it.icon} {t(it.label)}</span>
              {!it.done && <span className="block text-xs text-slate-600 mt-0.5">{t(it.hint)}</span>}
            </span>
            {!it.done && (
              <button type="button" onClick={it.action === 'recitation' ? onRecitation : onEdit}
                className="shrink-0 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black cursor-pointer">
                {t('أضف')}
              </button>
            )}
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-center gap-3 bg-slate-50 border border-slate-100 rounded-2xl p-3 text-xs text-slate-600">
        <Megaphone className="w-5 h-5 text-sky-600 shrink-0" />
        <p className="flex-1 min-w-48">{t('حين يكتمل عدد مهم من الأئمة سنطلق حملة إعلانية لتصل المنصة إلى أغلب المساجد بإذن الله. ويمكنك تحميل سيرتك صورةً جميلة ونشرها على وسائل التواصل.')}</p>
        {shareBtn}
      </div>
    </section>
  );
};
