import React, { useState } from 'react';
import { CheckCircle2, RotateCcw, Eye } from 'lucide-react';
import { ProfileEdit, ImamProfile } from '../types';
import { markProfileEditReviewed, revertProfileEdit } from '../lib/db';
import { formatDate } from '../utils/helpers';

const FIELD_LABELS: Record<string, string> = {
  name: 'الاسم', country: 'مكان الإقامة', nationality: 'الجنسية', titles: 'الألقاب', age: 'العمر',
  currentJob: 'الوظيفة الحالية', experiences: 'الخبرات', preferredLocations: 'الدول المفضلة',
  languageList: 'اللغات', languages: 'اللغات (نص)', youtubeUrl: 'رابط اليوتيوب', visaDetails: 'تفاصيل التأشيرة',
  hasVisa: 'لديه تأشيرة', hasCerts: 'لديه شواهد', degree: 'المؤهل', riwaya: 'الرواية',
  certificates: 'الشهادات', availabilityState: 'حالة التفرغ', ramadanNote: 'ملاحظة رمضان',
  availableAfterDate: 'متاح من', cvText: 'السيرة الذاتية', khateeb: 'تفاصيل الخطابة',
  livesInEurope: 'مقيم في أوروبا', germanLevel: 'مستوى الألمانية', recitationMeta: 'عينة الصوت',
  mosqueName: 'اسم المسجد', legalName: 'الاسم القانوني', city: 'المدينة', fullAddress: 'العنوان',
  activeState: 'حالة النشر', details: 'التفاصيل', requirements: 'المتطلبات', salaryAndBenefits: 'الراتب والمزايا',
  riwayaRequired: 'الرواية المطلوبة', housingProvided: 'السكن', contactName: 'اسم المسؤول',
};

const show = (v: unknown): string => {
  if (v === null || v === undefined || v === '') return '—';
  const text = typeof v === 'string' ? v : JSON.stringify(v);
  return text.length > 220 ? `${text.slice(0, 220)}…` : text;
};

const EditCard: React.FC<{ edit: ProfileEdit; onViewImam: (edit: ProfileEdit) => void; onError: (m: string) => void; onToast: (m: string) => void }> = ({ edit, onViewImam, onError, onToast }) => {
  const [busy, setBusy] = useState(false);
  const reviewed = !!edit.reviewedAt || !!edit.revertedAt;
  const run = async (fn: () => Promise<void>, ok: string) => {
    setBusy(true);
    try {
      await fn();
      onToast(ok);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'تعذر تنفيذ العملية.');
    } finally {
      setBusy(false);
    }
  };
  const revert = () => {
    if (!window.confirm('إرجاع الملف إلى ما كان عليه قبل هذا التعديل؟')) return;
    void run(() => revertProfileEdit(edit), 'تم إرجاع الملف إلى ما قبل التعديل.');
  };
  const typeLabel = edit.targetType === 'imam' ? 'إمام' : 'مسجد';
  return (
    <div className={`p-4 rounded-2xl border space-y-3 ${reviewed ? 'bg-slate-50 border-slate-200' : 'bg-amber-50 border-amber-300'}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-black text-slate-900 text-sm">{edit.targetName || '(بدون اسم)'} <span className="text-xs font-bold text-slate-500">— {typeLabel}</span></p>
          <p className="text-xs text-slate-500">{formatDate(edit.at)}</p>
        </div>
        <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${edit.revertedAt ? 'bg-red-100 text-red-900' : reviewed ? 'bg-emerald-100 text-emerald-900' : 'bg-amber-200 text-amber-950'}`}>
          {edit.revertedAt ? 'تم الإرجاع' : reviewed ? 'تمت المراجعة' : 'جديد'}
        </span>
      </div>

      <div className="space-y-2">
        {Object.entries(edit.changes).map(([k, c]) => (
          <div key={k} className="bg-white rounded-xl border border-slate-200 p-2.5 text-xs">
            <p className="font-black text-slate-800 mb-1">{FIELD_LABELS[k] ?? k}</p>
            <p className="text-red-800 line-through break-words">قبل: {show(c.had ? c.before : '—')}</p>
            <p className="text-emerald-900 break-words">بعد: {show(c.after)}</p>
          </div>
        ))}
        {edit.photoChanged && <p className="text-xs font-bold text-slate-700">تغيّرت الصورة الشخصية (لا تُحفظ نسختها القديمة في السجل، فلا يمكن إرجاعها من هنا).</p>}
      </div>

      <div className="flex flex-wrap gap-2">
        {edit.targetType === 'imam' && (
          <button type="button" disabled={busy} onClick={() => onViewImam(edit)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-white border border-slate-300 hover:bg-slate-50 cursor-pointer disabled:opacity-50">
            <Eye className="w-4 h-4" /> عرض الملف
          </button>
        )}
        {!reviewed && (
          <button type="button" disabled={busy}
            onClick={() => void run(() => markProfileEditReviewed(edit.id), 'تم تسجيل المراجعة.')}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-500 cursor-pointer disabled:opacity-50">
            <CheckCircle2 className="w-4 h-4" /> تمت المراجعة
          </button>
        )}
        {!edit.revertedAt && (
          <button type="button" disabled={busy} onClick={revert}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-red-600 text-white hover:bg-red-500 cursor-pointer disabled:opacity-50">
            <RotateCcw className="w-4 h-4" /> إرجاع إلى ما قبل التعديل
          </button>
        )}
      </div>
    </div>
  );
};

interface ProfileEditsAdminProps {
  edits: ProfileEdit[];
  unreviewed: number;
  loading: boolean;
  imams: ImamProfile[];
  onViewImamFull: (imam: ImamProfile) => void;
  onError: (m: string) => void;
  onToast: (m: string) => void;
}

export const ProfileEditsAdmin: React.FC<ProfileEditsAdminProps> = ({ edits, unreviewed, loading, imams, onViewImamFull, onError, onToast }) => {
  const [onlyNew, setOnlyNew] = useState(true);
  const shown = onlyNew ? edits.filter((e) => !e.reviewedAt && !e.revertedAt) : edits;

  const viewImam = (edit: ProfileEdit) => {
    const imam = imams.find((i) => i.id === edit.targetId);
    if (imam) onViewImamFull(imam);
    else onError('هذا الإمام غير موجود في القائمة.');
  };

  return (
    <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200 shadow-sm space-y-4">
      <div className="flex flex-wrap justify-between items-center gap-2 border-b pb-3">
        <div>
          <h3 className="font-black text-base text-slate-900">تعديلات الأئمة والمساجد على ملفاتهم</h3>
          <p className="text-xs text-slate-500">كل تعديل يقوم به إمام أو مسجد على ملفه يظهر هنا. غير المراجعة: {unreviewed}</p>
        </div>
        <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
          <input type="checkbox" checked={onlyNew} onChange={(e) => setOnlyNew(e.target.checked)} className="w-4 h-4" />
          إظهار الجديد فقط
        </label>
      </div>

      {loading && <p className="text-sm text-slate-500">جارٍ التحميل…</p>}
      {!loading && shown.length === 0 && <p className="text-sm text-slate-500">لا توجد تعديلات {onlyNew ? 'جديدة' : ''}.</p>}

      <div className="grid grid-cols-1 gap-4">
        {shown.map((e) => (
          <EditCard key={e.id} edit={e} onViewImam={viewImam} onError={onError} onToast={onToast} />
        ))}
      </div>
    </div>
  );
};
