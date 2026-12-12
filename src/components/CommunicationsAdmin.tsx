import React, { useEffect, useMemo, useState } from 'react';
import { CalendarClock, ChevronDown, Eye, Loader2, MessageSquare, RefreshCw, Search, ShieldCheck, Users } from 'lucide-react';
import { Application, ApplicationStatus, ImamProfile, MosqueJob, PlatformMessage } from '../types';
import { loadMemberConversations } from '../lib/db';
import { formatDate } from '../utils/helpers';
import { MosqueIcon } from './MosqueIcon';

/*
 * Admin tab «متابعة التواصل» (Arabic only, like the rest of the admin panel): who applied to which mosque, and
 * the conversations between imams and mosques (interview requests included), so the administration can follow
 * up and settle problems. Read only: nothing can be changed or deleted from here. Users are told about it in the
 * inbox and in the privacy policy.
 */

const STATUS: Record<ApplicationStatus, { text: string; cls: string }> = {
  pending: { text: 'جديد', cls: 'bg-sky-100 text-sky-900' },
  accepted: { text: 'مقبول', cls: 'bg-emerald-100 text-emerald-900' },
  interview_scheduled: { text: 'تم طلب التواصل', cls: 'bg-amber-100 text-amber-900' },
  declined: { text: 'غير مقبول', cls: 'bg-slate-200 text-slate-700' },
};

const CATEGORY: Record<PlatformMessage['category'], string> = {
  interview: 'طلب تواصل / مقابلة',
  application: 'ترشيح',
  admin_alert: 'تنبيه',
  direct_inquiry: 'رسالة',
};

const norm = (s: string) => (s || '').toLowerCase();

interface Conversation {
  key: string;
  imamName: string;
  mosqueName: string;
  imamUid: string;
  messages: PlatformMessage[];
  last: string;
  hasInterview: boolean;
}

export const CommunicationsAdmin: React.FC<{
  applications: Application[];
  imams: ImamProfile[];
  mosques: MosqueJob[];
  onViewImamFull: (imam: ImamProfile) => void;
  onError: (msg: string) => void;
}> = ({ applications, imams, mosques, onViewImamFull, onError }) => {
  const [view, setView] = useState<'applications' | 'messages'>('applications');
  const [q, setQ] = useState('');
  const [messages, setMessages] = useState<PlatformMessage[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      setMessages(await loadMemberConversations());
    } catch (e) {
      onError('تعذّر تحميل المراسلات: ' + (e instanceof Error ? e.message : String(e)));
    } finally {
      setLoading(false);
    }
  };

  // Loaded the first time the «المراسلات» view is opened (not live, to save reads).
  useEffect(() => {
    if (view === 'messages' && messages === null && !loading) void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view]);

  const imamByUid = useMemo(() => new Map(imams.map((i) => [i.ownerUid, i])), [imams]);
  const mosqueById = useMemo(() => new Map(mosques.map((m) => [m.id, m])), [mosques]);

  // Applications grouped by mosque, newest activity first.
  const byMosque = useMemo(() => {
    const groups = new Map<string, Application[]>();
    for (const a of applications) {
      const hay = norm(`${a.imamName} ${a.mosqueName} ${a.imamCountry}`);
      if (q && !hay.includes(norm(q))) continue;
      groups.set(a.mosqueId, [...(groups.get(a.mosqueId) || []), a]);
    }
    return [...groups.entries()]
      .map(([mosqueId, apps]) => ({ mosqueId, apps: apps.sort((x, y) => y.appliedAt.localeCompare(x.appliedAt)) }))
      .sort((x, y) => y.apps[0].appliedAt.localeCompare(x.apps[0].appliedAt));
  }, [applications, q]);

  // Messages grouped into conversations between one imam and one mosque account.
  const conversations = useMemo(() => {
    const map = new Map<string, Conversation>();
    for (const m of messages || []) {
      const key = [...m.participants].sort().join('|');
      const imamSide = m.senderType === 'imam' ? { uid: m.senderUid, name: m.senderName } : { uid: m.receiverUid, name: m.receiverName };
      const mosqueSide = m.senderType === 'mosque' ? m.senderName : m.receiverName;
      const c = map.get(key) || { key, imamName: imamSide.name, imamUid: imamSide.uid, mosqueName: mosqueSide, messages: [], last: '', hasInterview: false };
      c.messages.push(m);
      if (m.sentAt > c.last) c.last = m.sentAt;
      if (m.category === 'interview') c.hasInterview = true;
      map.set(key, c);
    }
    return [...map.values()]
      .filter((c) => !q || norm(`${c.imamName} ${c.mosqueName} ${c.messages.map((m) => m.subject + ' ' + m.content).join(' ')}`).includes(norm(q)))
      .map((c) => ({ ...c, messages: c.messages.sort((x, y) => x.sentAt.localeCompare(y.sentAt)) }))
      .sort((x, y) => y.last.localeCompare(x.last));
  }, [messages, q]);

  const tab = (id: typeof view, label: string, icon: React.ReactNode) => (
    <button type="button" onClick={() => setView(id)} aria-pressed={view === id}
      className={`px-4 py-2 rounded-xl text-sm font-black flex items-center gap-2 cursor-pointer ${view === id ? 'bg-slate-900 text-white' : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'}`}>
      {icon}
      {label}
    </button>
  );

  const imamButton = (uid: string, name: string) => {
    const imam = imamByUid.get(uid);
    return imam ? (
      <button type="button" onClick={() => onViewImamFull(imam)} className="font-black text-slate-900 hover:text-emerald-700 underline-offset-2 hover:underline cursor-pointer text-start">
        {name}
      </button>
    ) : (
      <span className="font-black text-slate-900">{name}</span>
    );
  };

  return (
    <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 space-y-5">
      <header className="space-y-2">
        <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
          <Users className="w-5 h-5 text-emerald-700" />
          متابعة التواصل بين الأئمة والمساجد
        </h2>
        <p className="text-xs text-slate-500 flex items-start gap-1.5">
          <ShieldCheck className="w-4 h-4 shrink-0 text-emerald-600" />
          للاطلاع فقط: من تقدّم لأي مسجد، وما دار بين الأئمة والمساجد من رسائل وطلبات تواصل. لا يمكن تعديل شيء أو حذفه من هنا،
          ويُعلَم المستخدمون في علبة الرسائل وسياسة الخصوصية أن الإدارة قد تطّلع على المراسلات لحماية الطرفين.
        </p>
      </header>

      <div className="flex flex-wrap items-center gap-2">
        {tab('applications', `طلبات التقديم (${applications.length})`, <MosqueIcon className="w-4 h-4" />)}
        {tab('messages', `المراسلات${messages ? ` (${conversations.length})` : ''}`, <MessageSquare className="w-4 h-4" />)}
        <label className="flex-1 min-w-52 flex items-center gap-2 border border-slate-200 rounded-xl px-3 py-2">
          <Search className="w-4 h-4 text-slate-400" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="ابحث باسم الإمام أو المسجد…" className="flex-1 bg-transparent outline-none text-sm" />
        </label>
        {view === 'messages' && (
          <button type="button" onClick={() => void load()} disabled={loading}
            className="px-3 py-2 rounded-xl border border-slate-200 text-slate-700 text-sm font-bold flex items-center gap-1.5 hover:bg-slate-50 cursor-pointer disabled:opacity-60">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
            تحديث
          </button>
        )}
      </div>

      {view === 'applications' && (
        byMosque.length === 0 ? (
          <p className="text-sm text-slate-500 text-center py-8">{q ? 'لا نتائج لهذا البحث.' : 'لم يتقدّم أي إمام لأي مسجد بعد.'}</p>
        ) : (
          <div className="space-y-4">
            {byMosque.map(({ mosqueId, apps }) => {
              const m = mosqueById.get(mosqueId);
              return (
                <section key={mosqueId} className="border border-slate-200 rounded-2xl overflow-hidden" aria-label={apps[0].mosqueName}>
                  <header className="bg-slate-50 px-4 py-3 flex flex-wrap items-center gap-2">
                    <MosqueIcon className="w-5 h-5 text-sky-700" />
                    <span className="font-black text-slate-900">{apps[0].mosqueName}</span>
                    {m && <span className="text-xs text-slate-500">{m.city}، {m.country} · {m.lookingType}</span>}
                    <span className="ms-auto text-xs font-black bg-white border border-slate-200 rounded-full px-2.5 py-0.5">{apps.length} متقدّم</span>
                  </header>
                  <ul className="divide-y divide-slate-100">
                    {apps.map((a) => (
                      <li key={a.id} className="px-4 py-3 text-sm space-y-1.5">
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                          {imamButton(a.imamUid, a.imamName)}
                          <span className="text-xs text-slate-500">{a.imamCountry} · {a.imamRiwaya}</span>
                          <span className={`text-xs font-black rounded-full px-2.5 py-0.5 ${STATUS[a.status]?.cls || ''}`}>{STATUS[a.status]?.text || a.status}</span>
                          <span className="ms-auto text-xs text-slate-400">{formatDate(a.appliedAt)}</span>
                        </div>
                        {a.note && <p className="text-slate-600 bg-slate-50 rounded-xl px-3 py-2 whitespace-pre-line">{a.note}</p>}
                      </li>
                    ))}
                  </ul>
                </section>
              );
            })}
          </div>
        )
      )}

      {view === 'messages' && (
        messages === null ? (
          <p className="text-sm text-slate-500 text-center py-8 flex items-center justify-center gap-2"><Loader2 className="w-4 h-4 animate-spin" /> جاري تحميل المراسلات…</p>
        ) : conversations.length === 0 ? (
          <p className="text-sm text-slate-500 text-center py-8">{q ? 'لا نتائج لهذا البحث.' : 'لا توجد مراسلات بين الأئمة والمساجد بعد.'}</p>
        ) : (
          <div className="space-y-3">
            {conversations.map((c) => (
              <section key={c.key} className="border border-slate-200 rounded-2xl overflow-hidden">
                <button type="button" onClick={() => setOpen(open === c.key ? null : c.key)} aria-expanded={open === c.key}
                  className="w-full px-4 py-3 bg-slate-50 hover:bg-slate-100 flex flex-wrap items-center gap-2 text-start cursor-pointer">
                  <MosqueIcon className="w-4 h-4 text-sky-700" />
                  <span className="font-black text-slate-900">{c.mosqueName}</span>
                  <span className="text-slate-400">↔</span>
                  <span className="font-black text-slate-900">{c.imamName}</span>
                  {c.hasInterview && (
                    <span className="text-xs font-black bg-amber-100 text-amber-900 rounded-full px-2 py-0.5 flex items-center gap-1"><CalendarClock className="w-3 h-3" /> طلب تواصل</span>
                  )}
                  <span className="ms-auto text-xs text-slate-500">{c.messages.length} رسالة · آخرها {formatDate(c.last)}</span>
                  <ChevronDown className={`w-4 h-4 text-slate-500 transition ${open === c.key ? 'rotate-180' : ''}`} />
                </button>
                {open === c.key && (
                  <div className="p-4 space-y-3 bg-white">
                    {imamByUid.get(c.imamUid) && (
                      <button type="button" onClick={() => onViewImamFull(imamByUid.get(c.imamUid)!)} className="text-xs font-bold text-emerald-700 flex items-center gap-1 cursor-pointer">
                        <Eye className="w-3.5 h-3.5" /> ملف الإمام
                      </button>
                    )}
                    {c.messages.map((m) => (
                      <article key={m.id} className={`rounded-2xl p-3 text-sm border ${m.senderType === 'mosque' ? 'bg-sky-50 border-sky-100 me-8' : 'bg-emerald-50 border-emerald-100 ms-8'}`}>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-1">
                          <span className="font-black text-slate-800">{m.senderName}</span>
                          <span>({m.senderType === 'mosque' ? 'مسجد' : 'إمام'})</span>
                          <span className="bg-white rounded-full px-2 py-0.5 border border-slate-200">{CATEGORY[m.category] || m.category}</span>
                          <span className="ms-auto">{formatDate(m.sentAt)} · {m.isRead ? 'قُرئت' : 'لم تُقرأ'}</span>
                        </div>
                        {m.subject && <p className="font-black text-slate-900">{m.subject}</p>}
                        <p dir="auto" className="whitespace-pre-line break-words text-slate-700">{m.content}</p>
                      </article>
                    ))}
                  </div>
                )}
              </section>
            ))}
            {messages.length >= 500 && <p className="text-xs text-slate-400 text-center">تظهر آخر 500 رسالة فقط.</p>}
          </div>
        )
      )}
    </div>
  );
};
