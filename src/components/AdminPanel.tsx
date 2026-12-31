import { SupportAdmin } from './SupportSettings';
import React, { useState } from 'react';
import { MosqueIcon } from './MosqueIcon';
import { Application, AvailabilityState, FeedbackItem, ImamProfile, MosqueJob, ReportItem } from '../types';
import { formatDate, getSafeImamAvatar } from '../utils/helpers';
import { ContactBlock } from './ContactBlock';
import { InboxCenter, InboxProps } from './InboxCenter';
import { VisitStatsPanel } from './VisitStatsPanel';
import { AnnouncementsAdmin } from './AnnouncementsAdmin';
import { WhatsAppPanel } from './WhatsAppPanel';
import { TestimonialsAdmin } from './TestimonialsAdmin';
import { CommunicationsAdmin } from './CommunicationsAdmin';
import { ProfileEditsAdmin } from './ProfileEditsAdmin';
import { useProfileEdits } from '../lib/db';
import { useTestimonials } from '../lib/testimonials';
import { ProfileStat, useProfileStats } from '../lib/profileStats';
import { CheckCircle2, XCircle, Edit3, Trash2, Eye, Flag, Mic, Clock, Mail, Plus, MessageSquare, BarChart3, Headphones, Megaphone, MessageCircle, Quote, Pause, Play, Users, ArrowRight } from 'lucide-react';

type ActionTone = 'emerald' | 'sky' | 'amber' | 'slate' | 'red';
interface AdminAction {
  label: string;
  icon: React.ReactNode;
  onClick: () => void;
  tone: ActionTone;
}

const ACTION_TONES: Record<ActionTone, string> = {
  emerald: 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100',
  sky: 'bg-sky-50 text-sky-800 border-sky-200 hover:bg-sky-100',
  amber: 'bg-amber-50 text-amber-900 border-amber-200 hover:bg-amber-100',
  slate: 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100',
  red: 'bg-red-50 text-red-700 border-red-200 hover:bg-red-100',
};

const PRIMARY_TONES: Partial<Record<ActionTone, string>> = {
  emerald: 'bg-emerald-600 hover:bg-emerald-500',
  sky: 'bg-sky-600 hover:bg-sky-500',
};

/**
 * The buttons under each card in the admin panel: the main decision (approve / publish) as one wide
 * button, then the other actions as equal tiles (icon above a short label) in a single tidy row.
 */
const AdminActions: React.FC<{ primary?: AdminAction; actions: AdminAction[] }> = ({ primary, actions }) => (
  <div className="pt-3 border-t border-slate-200/80 space-y-2">
    {primary && (
      <button
        type="button"
        onClick={primary.onClick}
        className={`w-full h-10 rounded-xl text-white text-sm font-black shadow-sm flex items-center justify-center gap-2 transition cursor-pointer ${PRIMARY_TONES[primary.tone] || PRIMARY_TONES.emerald}`}
      >
        {primary.icon}
        <span>{primary.label}</span>
      </button>
    )}
    <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${actions.length}, minmax(0, 1fr))` }}>
      {actions.map((a) => (
        <button
          key={a.label}
          type="button"
          onClick={a.onClick}
          title={a.label}
          className={`h-14 rounded-xl border flex flex-col items-center justify-center gap-1 text-[11px] font-bold leading-none transition cursor-pointer ${ACTION_TONES[a.tone]}`}
        >
          {a.icon}
          <span className="truncate max-w-full px-1">{a.label}</span>
        </button>
      ))}
    </div>
  </div>
);

interface AdminPanelProps {
  imams: ImamProfile[];
  mosques: MosqueJob[];
  reports: ReportItem[];
  onSetImamApproval: (id: string, status: 'approved' | 'rejected') => void;
  /** Publish again (available_now) or pause a profile, also one the imam paused himself. */
  onSetImamAvailability: (id: string, state: AvailabilityState) => void;
  onEditImam: (imam: ImamProfile) => void;
  onDeleteImam: (imam: ImamProfile) => void;
  onViewImamFull: (imam: ImamProfile) => void;
  onSetMosqueApproval: (mosque: MosqueJob, status: 'approved' | 'rejected') => void;
  onEditMosque: (mosque: MosqueJob) => void;
  onDeleteMosque: (mosque: MosqueJob) => void;
  onToggleMosqueActive: (mosque: MosqueJob) => void;
  onResolveReport: (reportId: string) => void;
  feedback: FeedbackItem[];
  onFeedbackHandled: (id: string) => void;
  onDeleteFeedback: (id: string) => void;
  onOpenImamAdd: () => void;
  onOpenMosqueAdd: () => void;
  inbox: InboxProps;
  /** Every application (admins subscribe to the whole collection), for the «متابعة التواصل» tab. */
  applications: Application[];
  /** Messages of the announcements editor. */
  onToast: (msg: string, kind?: 'success' | 'error') => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  imams,
  mosques,
  reports,
  onSetImamApproval,
  onSetImamAvailability,
  onEditImam,
  onDeleteImam,
  onViewImamFull,
  onSetMosqueApproval,
  onEditMosque,
  onDeleteMosque,
  onToggleMosqueActive,
  onResolveReport,
  feedback,
  onFeedbackHandled,
  onDeleteFeedback,
  onOpenImamAdd,
  onOpenMosqueAdd,
  inbox,
  applications,
  onToast,
}) => {
  // Opens the inbox compose window for one imam / mosque ("مراسلة" buttons).
  const [composeRequest, setComposeRequest] = useState<{ type: 'imam' | 'mosque'; id: string; seq: number } | null>(null);
  const messageTo = (type: 'imam' | 'mosque', id: string) => {
    setComposeRequest((prev) => ({ type, id, seq: (prev?.seq ?? 0) + 1 }));
    openTab('inbox');
  };
  // Views of each profile and plays of each recitation (admins only, see lib/profileStats).
  const profileStats = useProfileStats(true);
  const [imamFilter, setImamFilter] = useState<'all' | 'published' | 'paused' | 'pending' | 'rejected'>('all');
  type AdminTab = 'pending' | 'all_imams' | 'all_mosques' | 'reports' | 'feedback' | 'inbox' | 'visits' | 'ads' | 'whatsapp' | 'testimonials' | 'communications' | 'profile_edits';
  const [activeTab, setActiveTab] = useState<AdminTab>('pending');
  // The dashboard home (grouped tiles) is shown until one tile is opened.
  const [showHome, setShowHome] = useState(true);
  const openTab = (tab: AdminTab) => {
    setActiveTab(tab);
    setShowHome(false);
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const profileEdits = useProfileEdits(true);
  const unreadAdmin = inbox.messages.filter(
    (m) => !m.isRead && (m.receiverUid === 'admin' || m.receiverUid === inbox.currentUid)
  ).length;

  const pendingImams = imams.filter((i) => i.approvalStatus === 'pending');
  const pendingMosques = mosques.filter((m) => m.approvalStatus === 'pending');
  const pendingReports = reports.filter((r) => r.status === 'pending');
  const allTestimonials = useTestimonials(true);
  const pendingTestimonials = allTestimonials.items.filter((x) => x.status === 'pending').length;
  const newFeedback = feedback.filter((f) => f.status === 'new');
  const totalPendingCount = pendingImams.length + pendingMosques.length;
  const counts: AdminCounts = {
    pending: totalPendingCount,
    imams: imams.length,
    mosques: mosques.length,
    reports: pendingReports.length,
    feedback: newFeedback.length,
    unread: unreadAdmin,
    testimonials: pendingTestimonials,
    edits: profileEdits.unreviewed,
  };

  return (
    <section className="flex-1 py-6 sm:py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full space-y-6">
      
      {/* Admin Header Banner */}
      <div className="bg-gradient-to-r from-slate-950 via-emerald-950 to-slate-900 text-white p-5 sm:p-7 rounded-3xl shadow-xl border-b-4 border-amber-400 flex flex-wrap justify-between items-center gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-amber-500 text-slate-950 flex items-center justify-center text-2xl font-black shadow-lg">
            🛡️
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-black font-amiri">
                لوحة تحكم الإدارة
              </h1>
              <span className="bg-amber-400/20 text-amber-300 border border-amber-400/40 text-xs font-black px-2.5 py-0.5 rounded-full">
                صلاحيات كاملة: مراجعة • تعديل • موافقة
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-1">
              هذه النسخة خاصة بك كمدير للمنصة: يمكنك مراجعة الطلبات الجديدة للأئمة والمساجد، تعديل أي بيانات، والموافقة عليها لتظهر للزوار.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={onOpenImamAdd}
            className="bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs px-3.5 py-2.5 rounded-xl shadow transition flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>إضافة إمام (معتمد فوراً)</span>
          </button>
          <button
            onClick={onOpenMosqueAdd}
            className="bg-sky-600 hover:bg-sky-500 text-white font-black text-xs px-3.5 py-2.5 rounded-xl shadow transition flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>إضافة مسجد (معتمد فوراً)</span>
          </button>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 text-xs">
        <div className="bg-white p-4 rounded-2xl border-2 border-amber-300 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-slate-500 font-bold">طلبات جديدة تنتظر موافقتك</p>
            <p className="text-2xl font-black text-amber-600 mt-1">{totalPendingCount}</p>
          </div>
          <span className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center text-lg font-black">
            ⏳
          </span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-slate-500 font-bold">إجمالي ملفات الأئمة</p>
            <p className="text-2xl font-black text-emerald-700 mt-1">{imams.length}</p>
          </div>
          <span className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center text-lg font-black">
            🎙️
          </span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-slate-500 font-bold">إجمالي إعلانات المساجد</p>
            <p className="text-2xl font-black text-sky-700 mt-1">{mosques.length}</p>
          </div>
          <span className="w-10 h-10 rounded-xl bg-sky-100 text-sky-800 flex items-center justify-center text-lg font-black">
            🕌
          </span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-slate-500 font-bold">بلاغات التفرغ والرقابة</p>
            <p className="text-2xl font-black text-red-600 mt-1">{pendingReports.length}</p>
          </div>
          <span className="w-10 h-10 rounded-xl bg-red-100 text-red-800 flex items-center justify-center text-lg font-black">
            🚩
          </span>
        </div>
      </div>

      {/* Dashboard home: tiles grouped by purpose. Each tile opens one tab below. */}
      {showHome ? (
        <div className="space-y-5">
          {ADMIN_GROUPS.map((g) => (
            <div key={g.title} className={`rounded-3xl border-2 p-4 sm:p-5 space-y-3 ${g.box}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className={`font-black text-base ${g.heading}`}>{g.title}</h3>
                <span className="text-xs font-bold text-slate-500">{g.hint}</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {g.items.map((it) => {
                  const count = it.count ? it.count(counts) : undefined;
                  return (
                    <button
                      key={it.tab}
                      type="button"
                      onClick={() => openTab(it.tab)}
                      className="bg-white hover:bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-3 flex items-center gap-3 text-start cursor-pointer shadow-sm transition"
                    >
                      <span className={`w-9 h-9 rounded-xl flex items-center justify-center text-white shrink-0 ${it.icon}`}>
                        {it.glyph}
                      </span>
                      <span className="flex-1 font-black text-sm text-slate-900">{it.label}</span>
                      {it.isNew && <span className="text-[11px] font-black text-amber-800 bg-amber-100 rounded-full px-2 py-0.5">جديد</span>}
                      {count !== undefined && (
                        <span className={`min-w-[1.75rem] h-6 px-2 rounded-full inline-flex items-center justify-center text-xs font-black text-white ${count > 0 ? it.badge : 'bg-slate-400'}`}>
                          {count}
                        </span>
                      )}
                      <span className="text-slate-400 text-lg">‹</span>
                    </button>
                  );
                })}
              </div>
              {g.note && <p className="text-xs text-slate-600">{g.note}</p>}
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-3 bg-white border border-slate-200 rounded-2xl px-4 py-3 shadow-sm">
          <button
            type="button"
            onClick={() => setShowHome(true)}
            className="inline-flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white font-black text-xs px-3.5 py-2 rounded-xl cursor-pointer"
          >
            <ArrowRight className="w-4 h-4" /> رجوع إلى اللوحة
          </button>
          <span className="font-black text-sm text-slate-800">{ADMIN_TAB_TITLES[activeTab]}</span>
        </div>
      )}

      {!showHome && (<>
      {activeTab === 'pending' && (
        <div className="space-y-6">
          {totalPendingCount === 0 ? (
            <div className="bg-white rounded-3xl p-10 text-center border border-slate-200 space-y-2">
              <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
              <h3 className="text-base font-black text-slate-900">لا توجد طلبات معلقة حالياً</h3>
              <p className="text-xs text-slate-500">
                جميع طلبات الأئمة والمساجد تمت مراجعتها والموافقة عليها. يمكنك استعراض وتعديل جميع الملفات من التبويبات المجاورة.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* Pending Imams */}
              <div className="bg-white rounded-3xl p-5 sm:p-6 border-2 border-emerald-300 shadow-sm space-y-4">
                <h3 className="font-black text-base text-emerald-950 flex items-center justify-between border-b pb-3">
                  <span>🎙️ طلبات تسجيل أئمة جدد ({pendingImams.length})</span>
                  <span className="bg-amber-100 text-amber-900 text-xs px-2.5 py-0.5 rounded-full">
                    مخفية عن الزوار حتى توافق عليها
                  </span>
                </h3>

                {pendingImams.length === 0 ? (
                  <p className="text-xs text-slate-400 py-4 text-center">لا توجد طلبات أئمة معلقة.</p>
                ) : (
                  <div className="space-y-4">
                    {pendingImams.map((imam) => (
                      <div
                        key={imam.id}
                        className="bg-emerald-50/60 border border-emerald-200 rounded-2xl p-4 space-y-3 text-xs"
                      >
                        <div className="flex items-start gap-3">
                          <img
                            src={getSafeImamAvatar(imam.photo)}
                            alt={imam.name}
                            className="w-14 h-14 rounded-2xl object-cover border-2 border-emerald-600 shrink-0"
                          />
                          <div className="space-y-1 flex-1">
                            <div className="flex items-center justify-between">
                              <h4 className="font-black text-sm text-slate-900 font-amiri">{imam.name}</h4>
                              <span className="bg-amber-200 text-amber-950 text-xs font-black px-2 py-0.5 rounded-full">
                                قيد المراجعة
                              </span>
                            </div>
                            <p className="text-slate-600 text-xs">
                              📍 {imam.country} • العمر: {imam.age} سنة • الرواية: {imam.riwaya}
                            </p>
                            <p className="text-slate-700 text-xs">
                              🎓 {imam.degree}
                            </p>
                            <ContactBlock kind="imam" id={imam.id} canView variant="inline" lockedText="—" />
                          </div>
                        </div>

                        <AdminActions
                          primary={{ label: 'موافقة واعتماد النشر', icon: <CheckCircle2 className="w-4 h-4" />, onClick: () => onSetImamApproval(imam.id, 'approved'), tone: 'emerald' }}
                          actions={[
                            { label: 'معاينة', icon: <Eye className="w-4 h-4" />, onClick: () => onViewImamFull(imam), tone: 'slate' },
                            { label: 'مراسلة', icon: <Mail className="w-4 h-4" />, onClick: () => messageTo('imam', imam.id), tone: 'sky' },
                            { label: 'تعديل', icon: <Edit3 className="w-4 h-4" />, onClick: () => onEditImam(imam), tone: 'amber' },
                            { label: 'رفض', icon: <XCircle className="w-4 h-4" />, onClick: () => onSetImamApproval(imam.id, 'rejected'), tone: 'slate' },
                            { label: 'حذف', icon: <Trash2 className="w-4 h-4" />, onClick: () => onDeleteImam(imam), tone: 'red' },
                          ]}
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Pending Mosques */}
              <div className="bg-white rounded-3xl p-5 sm:p-6 border-2 border-sky-300 shadow-sm space-y-4">
                <h3 className="font-black text-base text-sky-950 flex items-center justify-between border-b pb-3">
                  <span>🕌 طلبات نشر مساجد وجمعيات جديدة ({pendingMosques.length})</span>
                  <span className="bg-amber-100 text-amber-900 text-xs px-2.5 py-0.5 rounded-full">
                    مخفية عن الزوار حتى توافق عليها
                  </span>
                </h3>

                {pendingMosques.length === 0 ? (
                  <p className="text-xs text-slate-400 py-4 text-center">لا توجد طلبات مساجد معلقة.</p>
                ) : (
                  <div className="space-y-4">
                    {pendingMosques.map((m) => (
                      <div
                        key={m.id}
                        className="bg-sky-50/60 border border-sky-200 rounded-2xl p-4 space-y-3 text-xs"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center justify-between">
                            <h4 className="font-black text-sm text-slate-900 font-amiri">{m.mosqueName}</h4>
                            <span className="bg-amber-200 text-amber-950 text-xs font-black px-2 py-0.5 rounded-full">
                              قيد المراجعة
                            </span>
                          </div>
                          <p className="text-slate-500 text-xs">{m.legalName}</p>
                          <p className="text-slate-700 font-bold text-xs">
                            📍 {m.country} - {m.city} | 📖 الرواية: {m.riwayaRequired}
                          </p>
                          <ContactBlock kind="mosque" id={m.id} canView variant="inline" lockedText="—" />
                          <p className="text-slate-600 text-xs pt-1">{m.details}</p>
                        </div>

                        <AdminActions
                          primary={{ label: 'موافقة واعتماد النشر', icon: <CheckCircle2 className="w-4 h-4" />, onClick: () => onSetMosqueApproval(m, 'approved'), tone: 'sky' }}
                          actions={[
                            { label: 'مراسلة', icon: <Mail className="w-4 h-4" />, onClick: () => messageTo('mosque', m.id), tone: 'sky' },
                            { label: 'تعديل', icon: <Edit3 className="w-4 h-4" />, onClick: () => onEditMosque(m), tone: 'amber' },
                            { label: 'رفض', icon: <XCircle className="w-4 h-4" />, onClick: () => onSetMosqueApproval(m, 'rejected'), tone: 'slate' },
                            { label: 'حذف', icon: <Trash2 className="w-4 h-4" />, onClick: () => onDeleteMosque(m), tone: 'red' },
                          ]}
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>
          )}
        </div>
      )}

      {/* TAB 2: ALL IMAMS MANAGEMENT */}
      {activeTab === 'all_imams' && (
        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200 shadow-sm space-y-4">
          <div className="flex flex-wrap justify-between items-center gap-2 border-b pb-3">
            <h3 className="font-black text-base text-slate-900">
              جميع الأئمة المسجلين ({imams.length}) — تحكم كامل للمدير
            </h3>
            <button
              onClick={onOpenImamAdd}
              className="bg-emerald-700 hover:bg-emerald-600 text-white font-bold px-4 py-2 rounded-xl text-xs cursor-pointer"
            >
              ➕ إضافة إمام جديد
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {([
              ['all', 'الكل', imams.length],
              ['published', '✅ منشورة', imams.filter((i) => i.approvalStatus === 'approved' && i.availabilityState !== 'paused').length],
              ['paused', '⏸️ موقوفة', imams.filter((i) => i.availabilityState === 'paused').length],
              ['pending', '⏳ بانتظار الموافقة', imams.filter((i) => i.approvalStatus === 'pending').length],
              ['rejected', '✖ مرفوضة', imams.filter((i) => i.approvalStatus === 'rejected').length],
            ] as const).map(([f, label, n]) => (
              <button key={f} type="button" onClick={() => setImamFilter(f)} aria-pressed={imamFilter === f}
                className={`px-3 py-1.5 rounded-full border text-xs font-black cursor-pointer ${imamFilter === f ? 'bg-emerald-800 text-white border-emerald-800' : 'bg-white text-slate-700 border-slate-200'}`}>
                {label} ({n})
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {imams.filter((i) =>
              imamFilter === 'all' ? true
              : imamFilter === 'published' ? i.approvalStatus === 'approved' && i.availabilityState !== 'paused'
              : imamFilter === 'paused' ? i.availabilityState === 'paused'
              : i.approvalStatus === imamFilter
            ).map((imam) => (
              <div
                key={imam.id}
                className="p-4 rounded-2xl border border-slate-200 bg-slate-50 flex flex-col justify-between gap-3 text-xs"
              >
                <div className="flex items-start gap-3">
                  <img
                    src={getSafeImamAvatar(imam.photo)}
                    alt={imam.name}
                    className="w-14 h-14 rounded-2xl object-cover border border-emerald-600 shrink-0"
                  />
                  <div className="space-y-1 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-1">
                      <h4 className="font-black text-sm text-slate-900 font-amiri">{imam.name}</h4>
                      <StatBadges stat={profileStats.get(`imam_${imam.id}`)} hasRecitation={!!imam.recitationMeta} />
                      <span
                        className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                          imam.approvalStatus === 'pending'
                            ? 'bg-amber-200 text-amber-950'
                            : imam.approvalStatus === 'rejected'
                            ? 'bg-red-100 text-red-900'
                            : imam.availabilityState === 'paused'
                            ? 'bg-slate-200 text-slate-800'
                            : 'bg-emerald-100 text-emerald-900'
                        }`}
                      >
                        {imam.approvalStatus === 'pending'
                          ? '⏳ بانتظار الموافقة'
                          : imam.approvalStatus === 'rejected'
                          ? '✖ مرفوض'
                          : imam.availabilityState === 'paused'
                          ? '⏸️ موقوف — لا يراه الزوار'
                          : '✅ معتمد ومنشور'}
                      </span>
                    </div>
                    <p className="text-slate-600 text-xs">
                      📍 {imam.country} • الرواية: {imam.riwaya}
                    </p>
                    <ContactBlock kind="imam" id={imam.id} canView variant="inline" lockedText="—" />
                  </div>
                </div>

                <AdminActions
                  primary={
                    imam.approvalStatus !== 'approved'
                      ? { label: 'موافقة واعتماد', icon: <CheckCircle2 className="w-4 h-4" />, onClick: () => onSetImamApproval(imam.id, 'approved'), tone: 'emerald' }
                      : imam.availabilityState === 'paused'
                      ? { label: 'تفعيل ونشر الملف', icon: <Play className="w-4 h-4" />, onClick: () => onSetImamAvailability(imam.id, 'available_now'), tone: 'emerald' }
                      : undefined
                  }
                  actions={[
                    { label: 'عرض الملف', icon: <Eye className="w-4 h-4" />, onClick: () => onViewImamFull(imam), tone: 'slate' },
                    { label: 'مراسلة', icon: <Mail className="w-4 h-4" />, onClick: () => messageTo('imam', imam.id), tone: 'sky' },
                    { label: 'تعديل', icon: <Edit3 className="w-4 h-4" />, onClick: () => onEditImam(imam), tone: 'amber' },
                    ...(imam.approvalStatus !== 'approved' && imam.availabilityState === 'paused'
                      ? [{ label: 'تفعيل', icon: <Play className="w-4 h-4" />, onClick: () => onSetImamAvailability(imam.id, 'available_now'), tone: 'emerald' as const }]
                      : imam.approvalStatus === 'approved' && imam.availabilityState !== 'paused'
                      ? [{ label: 'إيقاف النشر', icon: <Pause className="w-4 h-4" />, onClick: () => onSetImamAvailability(imam.id, 'paused'), tone: 'slate' as const }]
                      : []),
                    { label: 'حذف', icon: <Trash2 className="w-4 h-4" />, onClick: () => onDeleteImam(imam), tone: 'red' },
                  ]}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: ALL MOSQUES MANAGEMENT */}
      {activeTab === 'all_mosques' && (
        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200 shadow-sm space-y-4">
          <div className="flex flex-wrap justify-between items-center gap-2 border-b pb-3">
            <h3 className="font-black text-base text-slate-900">
              جميع المساجد والجمعيات المسجلة ({mosques.length}) — تحكم كامل للمدير
            </h3>
            <button
              onClick={onOpenMosqueAdd}
              className="bg-sky-600 hover:bg-sky-500 text-white font-bold px-4 py-2 rounded-xl text-xs cursor-pointer"
            >
              ➕ إضافة مسجد جديد
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {mosques.map((m) => (
              <div
                key={m.id}
                className="p-4 rounded-2xl border border-slate-200 bg-slate-50 flex flex-col justify-between gap-3 text-xs"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-1">
                    <h4 className="font-black text-sm text-slate-900 font-amiri">{m.mosqueName}</h4>
                    <StatBadges stat={profileStats.get(`mosque_${m.id}`)} />
                    <span
                      className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                        m.approvalStatus === 'pending'
                          ? 'bg-amber-200 text-amber-950'
                          : m.approvalStatus === 'rejected'
                          ? 'bg-red-100 text-red-900'
                          : m.activeState === 'closed'
                          ? 'bg-slate-200 text-slate-700'
                          : 'bg-sky-100 text-sky-900'
                      }`}
                    >
                      {m.approvalStatus === 'pending'
                        ? '⏳ بانتظار الموافقة'
                        : m.approvalStatus === 'rejected'
                        ? '✖ مرفوض'
                        : m.activeState === 'closed'
                        ? '⏸️ متوقف'
                        : '✅ معتمد ونشط'}
                    </span>
                  </div>
                  <p className="text-slate-500 text-xs">
                    📍 {m.country} - {m.city} | 📖 {m.riwayaRequired}
                  </p>
                  <ContactBlock kind="mosque" id={m.id} canView variant="inline" lockedText="—" />
                </div>

                <AdminActions
                  primary={
                    m.approvalStatus !== 'approved'
                      ? { label: 'موافقة واعتماد', icon: <CheckCircle2 className="w-4 h-4" />, onClick: () => onSetMosqueApproval(m, 'approved'), tone: 'sky' }
                      : undefined
                  }
                  actions={[
                    { label: 'مراسلة', icon: <Mail className="w-4 h-4" />, onClick: () => messageTo('mosque', m.id), tone: 'sky' },
                    { label: 'تعديل', icon: <Edit3 className="w-4 h-4" />, onClick: () => onEditMosque(m), tone: 'amber' },
                    m.activeState === 'closed'
                      ? { label: 'تفعيل', icon: <Play className="w-4 h-4" />, onClick: () => onToggleMosqueActive(m), tone: 'emerald' }
                      : { label: 'إيقاف', icon: <Pause className="w-4 h-4" />, onClick: () => onToggleMosqueActive(m), tone: 'slate' },
                    { label: 'حذف', icon: <Trash2 className="w-4 h-4" />, onClick: () => onDeleteMosque(m), tone: 'red' },
                  ]}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: REPORTS */}
      {activeTab === 'reports' && (
        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200 shadow-sm space-y-4">
          <h3 className="font-black text-base text-slate-900 border-b pb-3">
            بلاغات عدم التفرغ والملاحظات الواردة للإدارة ({reports.length})
          </h3>
          {reports.length === 0 ? (
            <p className="text-xs text-slate-400 py-8 text-center">لا توجد بلاغات مسجلة حتى الآن.</p>
          ) : (
            <div className="space-y-3">
              {reports.map((rep) => (
                <div
                  key={rep.id}
                  className="p-4 rounded-2xl border border-red-200 bg-red-50/50 flex flex-wrap justify-between items-center gap-3 text-xs"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="bg-red-600 text-white text-xs font-black px-2 py-0.5 rounded-full">
                        {rep.targetType === 'imam' ? 'بلاغ عن إمام' : rep.targetType === 'mosque' ? 'بلاغ عن مسجد' : rep.targetType === 'post' ? 'بلاغ عن منشور' : 'بلاغ عن تعليق'}
                      </span>
                      {rep.targetType === 'post' || rep.targetType === 'comment' ? (
                        <a href={`#/community/post/${rep.targetId.split('/')[0]}`} className="font-black text-emerald-800 underline">{rep.targetName}</a>
                      ) : (
                        <h4 className="font-black text-slate-900">{rep.targetName}</h4>
                      )}
                      <span className="text-xs text-slate-400">{formatDate(rep.reportedAt, true)}</span>
                    </div>
                    <p className="font-bold text-red-900">السبب: {rep.reason}</p>
                    {rep.details && <p className="text-slate-600">{rep.details}</p>}
                  </div>
                  <div>
                    {rep.status === 'pending' ? (
                      <button
                        onClick={() => onResolveReport(rep.id)}
                        className="bg-emerald-700 hover:bg-emerald-600 text-white font-bold px-3.5 py-2 rounded-xl text-xs cursor-pointer"
                      >
                        ✓ تأكيد المراجعة والمعالجة
                      </button>
                    ) : (
                      <span className="bg-emerald-100 text-emerald-800 font-bold px-3 py-1 rounded-full text-xs">
                        تمت المعالجة ✓
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB: VISITOR MESSAGES & SUGGESTIONS */}
      {activeTab === 'feedback' && (
        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200 shadow-sm space-y-4">
          <h3 className="font-black text-base text-slate-900 border-b pb-3">
            رسائل الزوار والاقتراحات ({feedback.length})
          </h3>
          {feedback.length === 0 ? (
            <p className="text-sm text-slate-400 py-8 text-center">لا توجد رسائل بعد.</p>
          ) : (
            <div className="space-y-3">
              {feedback.map((f) => (
                <div
                  key={f.id}
                  className={`p-4 rounded-2xl border text-sm space-y-2 ${
                    f.status === 'new' ? 'border-sky-300 bg-sky-50/60' : 'border-slate-200 bg-slate-50'
                  }`}
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="bg-sky-700 text-white text-xs font-black px-2 py-0.5 rounded-full">
                      {f.kind === 'suggestion' ? 'اقتراح' : f.kind === 'problem' ? 'مشكلة تقنية' : 'رسالة'}
                    </span>
                    <span className="font-black text-slate-900">{f.name || 'زائر بدون اسم'}</span>
                    {f.email && (
                      <a href={`mailto:${f.email}`} dir="ltr" className="text-sky-800 underline">
                        {f.email}
                      </a>
                    )}
                    <span className="text-xs text-slate-400">{formatDate(f.createdAt, true)}</span>
                    {f.senderUid && <span className="text-xs text-emerald-700 font-bold">(مستخدم مسجل)</span>}
                  </div>
                  <p className="text-slate-700 whitespace-pre-wrap leading-relaxed">{f.message}</p>
                  <div className="flex gap-2">
                    {f.status === 'new' ? (
                      <button
                        onClick={() => onFeedbackHandled(f.id)}
                        className="bg-emerald-700 hover:bg-emerald-600 text-white font-bold px-3.5 py-1.5 rounded-xl text-xs cursor-pointer"
                      >
                        ✓ تمت المعالجة
                      </button>
                    ) : (
                      <span className="bg-emerald-100 text-emerald-800 font-bold px-3 py-1 rounded-full text-xs">تمت المعالجة ✓</span>
                    )}
                    <button
                      onClick={() => onDeleteFeedback(f.id)}
                      className="text-red-600 hover:bg-red-50 font-bold px-3 py-1.5 rounded-xl text-xs cursor-pointer flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      حذف
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 5: ADMIN INBOX */}
      {/* TAB 6: VISIT STATISTICS (admins only) */}
      {activeTab === 'visits' && <VisitStatsPanel />}

      {activeTab === 'communications' && (
        <CommunicationsAdmin applications={applications} imams={imams} mosques={mosques} onViewImamFull={onViewImamFull} onError={(m) => onToast(m, 'error')} />
      )}

      {activeTab === 'profile_edits' && (
        <ProfileEditsAdmin
          edits={profileEdits.edits}
          unreviewed={profileEdits.unreviewed}
          loading={profileEdits.loading}
          imams={imams}
          onViewImamFull={onViewImamFull}
          onError={(m) => onToast(m, 'error')}
          onToast={(m) => onToast(m)}
        />
      )}
      {activeTab === 'whatsapp' && <WhatsAppPanel imams={imams} />}

      {activeTab === 'testimonials' && <TestimonialsAdmin onToast={onToast} />}

      {/* TAB 7: HOME BANNER ANNOUNCEMENTS (admins only) */}
      {activeTab === 'ads' && <SupportAdmin />}
      {activeTab === 'ads' && <AnnouncementsAdmin onDone={(m) => onToast(m)} onError={(m) => onToast(m, 'error')} />}

      {activeTab === 'inbox' && <InboxCenter currentRole="admin" {...inbox} composeRequest={composeRequest} onComposeOpened={() => setComposeRequest(null)} />}

      </>)}
    </section>
  );
};

/** Numbers shown on the dashboard tiles. */
interface AdminCounts {
  pending: number;
  imams: number;
  mosques: number;
  reports: number;
  feedback: number;
  unread: number;
  testimonials: number;
  edits: number;
}

type AdminTabKey = keyof AdminTabTitles;
type AdminTabTitles = {
  pending: string; all_imams: string; all_mosques: string; reports: string; feedback: string; inbox: string;
  visits: string; ads: string; whatsapp: string; testimonials: string; communications: string; profile_edits: string;
};

const ADMIN_TAB_TITLES: AdminTabTitles = {
  pending: 'الطلبات الجديدة بانتظار الموافقة',
  all_imams: 'إدارة وتعديل الأئمة',
  all_mosques: 'إدارة وتعديل المساجد',
  reports: 'مراجعة البلاغات',
  feedback: 'رسائل الزوار والاقتراحات',
  inbox: 'رسائل الإدارة',
  visits: 'إحصاءات الزيارات',
  ads: 'إعلانات الواجهة',
  whatsapp: 'رسائل واتساب',
  testimonials: 'آراء الزوار',
  communications: 'متابعة التواصل',
  profile_edits: 'تعديلات الملفات',
};

interface AdminGroupItem {
  tab: AdminTabKey;
  label: string;
  glyph: React.ReactNode;
  /** Tailwind background of the icon square. */
  icon: string;
  /** Tailwind background of the count badge. */
  badge: string;
  count?: (c: AdminCounts) => number;
  isNew?: boolean;
}

interface AdminGroup {
  title: string;
  hint: string;
  note?: string;
  box: string;
  heading: string;
  items: AdminGroupItem[];
}

const ADMIN_GROUPS: AdminGroup[] = [
  {
    title: 'المحتوى والبيانات',
    hint: 'تعديل الملفات',
    box: 'bg-emerald-50 border-emerald-300',
    heading: 'text-emerald-900',
    items: [
      { tab: 'all_imams', label: 'إدارة وتعديل الأئمة', glyph: <Mic className="w-4 h-4" />, icon: 'bg-emerald-600', badge: 'bg-emerald-600', count: (c) => c.imams },
      { tab: 'all_mosques', label: 'إدارة وتعديل المساجد', glyph: <MosqueIcon className="w-4 h-4" />, icon: 'bg-sky-600', badge: 'bg-sky-600', count: (c) => c.mosques },
      { tab: 'profile_edits', label: 'تعديلات الملفات', glyph: <Edit3 className="w-4 h-4" />, icon: 'bg-amber-600', badge: 'bg-amber-600', count: (c) => c.edits, isNew: true },
    ],
  },
  {
    title: 'الطلبات والرقابة',
    hint: 'ما يحتاج قراراً',
    box: 'bg-red-50 border-red-300',
    heading: 'text-red-900',
    items: [
      { tab: 'pending', label: 'الطلبات الجديدة بانتظار الموافقة', glyph: <Clock className="w-4 h-4" />, icon: 'bg-amber-500', badge: 'bg-amber-500', count: (c) => c.pending },
      { tab: 'reports', label: 'مراجعة البلاغات', glyph: <Flag className="w-4 h-4" />, icon: 'bg-red-600', badge: 'bg-red-600', count: (c) => c.reports },
      { tab: 'communications', label: 'متابعة التواصل', glyph: <Users className="w-4 h-4" />, icon: 'bg-teal-700', badge: 'bg-teal-700' },
    ],
  },
  {
    title: 'التواصل وصندوق الوارد',
    hint: 'الرسائل',
    box: 'bg-indigo-50 border-indigo-300',
    heading: 'text-indigo-900',
    items: [
      { tab: 'inbox', label: 'رسائل الإدارة', glyph: <Mail className="w-4 h-4" />, icon: 'bg-indigo-700', badge: 'bg-indigo-700', count: (c) => c.unread },
      { tab: 'feedback', label: 'رسائل الزوار والاقتراحات', glyph: <MessageSquare className="w-4 h-4" />, icon: 'bg-blue-600', badge: 'bg-blue-600', count: (c) => c.feedback },
      { tab: 'whatsapp', label: 'رسائل واتساب', glyph: <MessageCircle className="w-4 h-4" />, icon: 'bg-[#25D366]', badge: 'bg-[#25D366]' },
      { tab: 'testimonials', label: 'آراء الزوار', glyph: <Quote className="w-4 h-4" />, icon: 'bg-amber-500', badge: 'bg-amber-600', count: (c) => c.testimonials },
    ],
  },
  {
    title: 'التقارير والإعلانات',
    hint: 'العرض والنشر',
    box: 'bg-yellow-50 border-yellow-400',
    heading: 'text-yellow-900',
    items: [
      { tab: 'visits', label: 'إحصاءات الزيارات', glyph: <BarChart3 className="w-4 h-4" />, icon: 'bg-yellow-700', badge: 'bg-yellow-700' },
      { tab: 'ads', label: 'إعلانات الواجهة', glyph: <Megaphone className="w-4 h-4" />, icon: 'bg-yellow-600', badge: 'bg-yellow-600' },
    ],
  },
];

/** «👁 12 · 🎧 5»: opens of the profile card and plays of the recitation (since counting started). */
const StatBadges: React.FC<{ stat?: ProfileStat; hasRecitation?: boolean }> = ({ stat, hasRecitation }) => (
  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-500" title="عدد مرات فتح الملف وعدد مرات الاستماع إلى التلاوة">
    <span className="inline-flex items-center gap-0.5 bg-slate-100 rounded-full px-2 py-0.5">
      <Eye className="w-3 h-3" /> <span className="tabular-nums">{stat?.views ?? 0}</span> زيارة
    </span>
    {hasRecitation !== undefined && (
      <span className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 ${hasRecitation ? 'bg-emerald-50 text-emerald-800' : 'bg-slate-100 text-slate-400'}`}>
        <Headphones className="w-3 h-3" /> <span className="tabular-nums">{hasRecitation ? stat?.plays ?? 0 : '—'}</span> استماع
      </span>
    )}
  </span>
);
