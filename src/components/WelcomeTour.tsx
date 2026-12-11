import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, X } from 'lucide-react';
import { t } from '../i18n';

/*
 * Short welcome tour, shown once per account and browser after signing in as an imam or a mosque: four cards
 * with a screenshot each (the same pictures as the guide, public/guide/*.webp), then a button to the first real
 * step and one to the full guide (GuidePage). «Skip» or Escape closes it for good on this browser.
 */

const doneKey = (uid: string) => `aemmah-tour-${uid}`;

export function shouldShowTour(uid: string | null): boolean {
  if (!uid) return false;
  try {
    // 'aemmah-tour-done' turns it off for the whole browser (used by the end-to-end tests).
    return !localStorage.getItem(doneKey(uid)) && !localStorage.getItem('aemmah-tour-done');
  } catch {
    return false; // storage blocked: better never than on every visit
  }
}

type Card = { title: string; text: string; img: string };

const cards = (kind: 'imam' | 'mosque'): Card[] =>
  kind === 'imam'
    ? [
        { title: t('أهلاً بك في منصة أئمة'), text: t('هنا تعرض علمك وتلاوتك ومؤهلاتك على مساجد أوروبا وجمعياتها، ومجاناً.'), img: 'imam-cv' },
        { title: t('أكمل ملفك'), text: t('صورة، ونبذة، وشواهد، وحالة تفرغ: كلما اكتمل ملفك وثقت به المساجد أكثر. وتجد في حسابك قائمة بما ينقصه.'), img: 'imam-checklist' },
        { title: t('سجّل عيّنة من تلاوتك'), text: t('دقيقة من تلاوتك تسجّلها بهاتفك، فتسمع المساجد صوتك قبل أن تلقاك.'), img: 'imam-recitation' },
        { title: t('تقدّم إلى إعلانات المساجد'), text: t('تصفّح ما تحتاجه المساجد، وتقدّم برسالة قصيرة، وتابع الردود في علبة رسائلك.'), img: 'imam-ads' },
      ]
    : [
        { title: t('أهلاً بكم في منصة أئمة'), text: t('أئمة وقرّاء وخطباء بسيرهم ومؤهلاتهم وتلاواتهم في مكان واحد، ومجاناً.'), img: 'mosque-imams' },
        { title: t('انشروا إعلان مسجدكم'), text: t('نوع الحاجة، والرواية، والشروط، والسكن والمقابل… ليتقدّم إليكم الأئمة المناسبون.'), img: 'mosque-need' },
        { title: t('استمعوا قبل أن تختاروا'), text: t('افتحوا ملف الإمام، واطّلعوا على مؤهلاته وخبراته، واستمعوا لعيّنة تلاوته.'), img: 'mosque-imam' },
        { title: t('تابعوا الطلبات وتواصلوا'), text: t('طلبات الأئمة تصلكم في «طلبات الترشيح»، ومنها تحددون موعداً للتواصل أو المقابلة.'), img: 'mosque-applications' },
      ];

export const WelcomeTour: React.FC<{
  uid: string;
  kind: 'imam' | 'mosque';
  onStart: () => void;
  onOpenGuide: () => void;
  onClose: () => void;
}> = ({ uid, kind, onStart, onOpenGuide, onClose }) => {
  const list = cards(kind);
  const [i, setI] = useState(0);
  const last = i === list.length - 1;

  const finish = (then?: () => void) => {
    try {
      localStorage.setItem(doneKey(uid), new Date().toISOString());
    } catch {
      // ignore
    }
    onClose();
    then?.();
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') finish();
      // RTL: the left arrow goes forward.
      if (e.key === 'ArrowLeft') setI((n) => Math.min(n + 1, list.length - 1));
      if (e.key === 'ArrowRight') setI((n) => Math.max(n - 1, 0));
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const card = list[i];
  return (
    <div className="fixed inset-0 z-[70] bg-slate-950/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-3 sm:p-6" role="dialog" aria-modal="true" aria-labelledby="tour-title">
      <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden">
        <button type="button" onClick={() => finish()} className="absolute top-3 start-3 z-10 text-xs font-bold text-slate-600 bg-white/90 hover:bg-white rounded-full px-3 py-1.5 flex items-center gap-1 cursor-pointer">
          <X className="w-3.5 h-3.5" />
          {t('تخطَّ')}
        </button>
        <div className="bg-gradient-to-b from-[#0c2f3a] to-[#0e4d64] pt-6 px-6 flex justify-center h-64 sm:h-72 overflow-hidden">
          <img key={card.img} src={`${import.meta.env.BASE_URL}guide/${card.img}.webp`} alt="" className="w-48 sm:w-52 h-auto self-start rounded-t-[1.4rem] border-[5px] border-b-0 border-slate-900 shadow-2xl" />
        </div>
        <div className="p-6 space-y-3 text-center">
          <h2 id="tour-title" className="text-xl font-black text-slate-900">{card.title}</h2>
          <p className="text-sm text-slate-600 leading-relaxed min-h-[4.5rem]">{card.text}</p>
          <div className="flex justify-center gap-1.5" aria-hidden>
            {list.map((_, n) => (
              <span key={n} className={`h-2 rounded-full transition-all ${n === i ? 'w-6 bg-amber-500' : 'w-2 bg-slate-300'}`} />
            ))}
          </div>
          <p className="sr-only">{t('الخطوة {n} من {total}', { n: i + 1, total: list.length })}</p>
          {last ? (
            <div className="space-y-2 pt-1">
              <button type="button" onClick={() => finish(onStart)} className="w-full py-3 rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white font-black cursor-pointer">
                {kind === 'imam' ? t('أكمل ملفي الآن') : t('انشر إعلان مسجدي')}
              </button>
              <button type="button" onClick={() => finish(onOpenGuide)} className="w-full py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-sm flex items-center justify-center gap-1.5 cursor-pointer">
                <BookOpen className="w-4 h-4" />
                {t('دليل الاستعمال خطوة بخطوة')}
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-between pt-1">
              <button type="button" onClick={() => setI(i - 1)} disabled={i === 0} className="px-4 py-2.5 rounded-2xl text-slate-600 font-bold text-sm flex items-center gap-1 disabled:opacity-0 cursor-pointer">
                <ArrowRight className="w-4 h-4" />
                {t('السابق')}
              </button>
              <button type="button" onClick={() => setI(i + 1)} className="px-6 py-2.5 rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white font-black text-sm flex items-center gap-1 cursor-pointer">
                {t('التالي')}
                <ArrowLeft className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
