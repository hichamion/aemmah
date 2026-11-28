import React, { useState } from 'react';
import { Loader2, X } from 'lucide-react';
import { QUESTIONS, Testimonial, TESTIMONIAL_MAX, TESTIMONIAL_ROLES, TestimonialRole, updateTestimonial } from '../lib/testimonials';
import { useDialog } from '../lib/useDialog';

/** Admin: correct an opinion (name, role, short introduction, answers). Admin screens stay in Arabic. */
export const TestimonialEditor: React.FC<{
  item: Testimonial;
  onClose: () => void;
  onToast: (msg: string, kind?: 'success' | 'error') => void;
}> = ({ item, onClose, onToast }) => {
  const dialogRef = useDialog<HTMLFormElement>(true, onClose);
  const [f, setF] = useState({
    name: item.name || '',
    role: item.role,
    bio: item.bio || '',
    idea: item.idea || '',
    design: item.design || '',
    suggestions: item.suggestions || '',
    text: item.text,
  });
  const [busy, setBusy] = useState(false);
  const field = 'w-full border border-slate-300 rounded-xl px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500';
  const set = (k: keyof typeof f, v: string) => setF((x) => ({ ...x, [k]: v }));

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!f.name.trim()) return onToast('الاسم مطلوب.', 'error');
    setBusy(true);
    try {
      await updateTestimonial(item.id, f);
      onToast('حُفظت التعديلات.');
      onClose();
    } catch (err) {
      onToast((err as { code?: string })?.code || 'تعذر الحفظ.', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[80] bg-black/70 backdrop-blur-sm flex items-start sm:items-center justify-center p-3 sm:p-4 overflow-y-auto" dir="rtl">
      <form ref={dialogRef} role="dialog" aria-modal="true" aria-label="تعديل الرأي" tabIndex={-1} onSubmit={save}
        className="keep-light bg-white text-slate-800 rounded-3xl w-full max-w-2xl p-5 sm:p-6 space-y-3 shadow-2xl my-6">
        <div className="flex items-center justify-between">
          <h2 className="font-black text-lg">تعديل الرأي</h2>
          <button type="button" onClick={onClose} aria-label="إغلاق" className="w-9 h-9 rounded-full hover:bg-slate-100 flex items-center justify-center cursor-pointer"><X className="w-5 h-5" /></button>
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          <label className="block text-sm"><span className="block font-bold mb-1">الاسم</span>
            <input className={field} value={f.name} maxLength={80} onChange={(e) => set('name', e.target.value)} /></label>
          <label className="block text-sm"><span className="block font-bold mb-1">الصفة</span>
            <select className={field} value={f.role} onChange={(e) => set('role', e.target.value as TestimonialRole)}>
              {TESTIMONIAL_ROLES.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
            </select></label>
          <label className="block text-sm sm:col-span-2"><span className="block font-bold mb-1">التعريف القصير (تحت الاسم)</span>
            <input className={field} value={f.bio} maxLength={120} onChange={(e) => set('bio', e.target.value)} /></label>
        </div>
        {QUESTIONS.map((q) => (
          <label key={q.key} className="block text-sm"><span className="block font-bold mb-1">{q.label}</span>
            <textarea dir="auto" className={`${field} min-h-20`} value={f[q.key]} maxLength={TESTIMONIAL_MAX} onChange={(e) => set(q.key, e.target.value)} /></label>
        ))}
        {f.text !== undefined && (
          <label className="block text-sm"><span className="block font-bold mb-1">النص (رأي قديم دون أسئلة)</span>
            <textarea dir="auto" className={`${field} min-h-20`} value={f.text} maxLength={800} onChange={(e) => set('text', e.target.value)} /></label>
        )}
        <p className="text-xs text-slate-500">اترك الجواب فارغاً لإخفاء سؤاله من البطاقة.</p>
        <div className="flex justify-end gap-2 pt-1">
          <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl border border-slate-300 font-bold text-sm cursor-pointer">إلغاء</button>
          <button type="submit" disabled={busy} className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-black text-sm cursor-pointer disabled:opacity-60">
            {busy && <Loader2 className="w-4 h-4 animate-spin" />} حفظ التعديلات
          </button>
        </div>
      </form>
    </div>
  );
};
