import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ADMIN_INBOX, PlatformMessage, ImamProfile, MosqueJob } from '../types';
import type { NewMessage } from '../lib/db';
import {
  Send,
  ShieldCheck,
  Trash2,
  Plus,
  Calendar,
  X,
  Loader2,
  Check,
  CheckCheck,
  ArrowRight,
  MessageCircle,
} from 'lucide-react';
import { t, locale } from '../i18n';

/**
 * Message text with its web addresses as links (e.g. the guide link in the welcome message). Links to this site
 * open in the same tab; others in a new one. Plain text otherwise: nothing else is interpreted.
 */
function withLinks(text: string): React.ReactNode[] {
  return text.split(/(https?:\/\/[^\s]+)/g).map((part, i) => {
    if (i % 2 === 0) return part;
    const url = part.replace(/[.,،؛)]+$/, '');
    const rest = part.slice(url.length);
    const own = /^https:\/\/(www\.)?aemmah\.com\//.test(url);
    return (
      <React.Fragment key={i}>
        <a href={own ? url.replace(/^https:\/\/(www\.)?aemmah\.com\//, import.meta.env.BASE_URL) : url}
          {...(own ? {} : { target: '_blank', rel: 'noopener noreferrer' })}
          dir="ltr" className="underline decoration-1 underline-offset-2 font-bold text-emerald-700 break-all">
          {url.replace(/^https?:\/\//, '')}
        </a>
        {rest}
      </React.Fragment>
    );
  });
}

export interface InboxProps {
  currentUid: string;
  currentName: string;
  messages: PlatformMessage[];
  recipientImams: ImamProfile[];
  recipientMosques: MosqueJob[];
  onSendMessage: (msg: NewMessage) => Promise<boolean>;
  onMarkAsRead: (messageId: string) => void;
  onDeleteMessage: (messageId: string) => void;
  /** Admin only: sends one message to each recipient (e.g. "all imams") and reports once. */
  onBroadcast?: (msgs: NewMessage[]) => Promise<boolean>;
  /** Imams: the switch for the e-mails announcing new mosques. */
  alertEmails?: { on: boolean; onChange: (on: boolean) => void };
}

interface InboxCenterProps extends InboxProps {
  currentRole: 'imam' | 'mosque' | 'admin';
  /** Opens the compose window for this recipient; `seq` changes on every request. */
  composeRequest?: { type: 'imam' | 'mosque' | 'admin'; id: string; seq: number } | null;
  onComposeOpened?: () => void;
}

/** Recipient id meaning "everyone of this type" (admin broadcast). */
const ALL = '__all__';

type RecipientType = 'mosque' | 'imam' | 'admin';

/** All messages exchanged with one person (or with the administration). */
interface Conversation {
  key: string;
  uid: string;
  type: 'imam' | 'mosque' | 'admin';
  name: string;
  messages: PlatformMessage[];
  last: PlatformMessage;
  unread: number;
}

/** Short time for the chat: today → 14:05, otherwise 3 Dec 14:05. */
const chatTime = (iso?: string) => {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const time = d.toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit' });
  return d.toDateString() === new Date().toDateString()
    ? time
    : `${d.toLocaleDateString(locale(), { day: 'numeric', month: 'short' })} ${time}`;
};

const typeLabel = (type: 'imam' | 'mosque' | 'admin') =>
  type === 'admin' ? t('الإدارة') : type === 'mosque' ? t('مسجد') : t('إمام');

/** ✓ sent, ✓✓ read (with the time it was read). */
const ReadReceipt: React.FC<{ msg: PlatformMessage; light?: boolean }> = ({ msg, light }) =>
  msg.isRead ? (
    <span className={`inline-flex items-center gap-0.5 ${light ? 'text-sky-200' : 'text-sky-600'}`}
      title={msg.readAt ? t('قُرئت {time}', { time: chatTime(msg.readAt) }) : t('قُرئت')}>
      <CheckCheck className="w-3.5 h-3.5" aria-hidden />
      <span>{msg.readAt ? t('قُرئت {time}', { time: chatTime(msg.readAt) }) : t('قُرئت')}</span>
    </span>
  ) : (
    <span className={`inline-flex items-center gap-0.5 ${light ? 'text-white/70' : 'text-slate-400'}`}>
      <Check className="w-3.5 h-3.5" aria-hidden />
      <span>{t('أُرسلت')}</span>
    </span>
  );

export const InboxCenter: React.FC<InboxCenterProps> = ({
  currentRole,
  currentUid,
  currentName,
  messages,
  recipientImams,
  recipientMosques,
  onSendMessage,
  onMarkAsRead,
  onDeleteMessage,
  alertEmails,
  onBroadcast,
  composeRequest,
  onComposeOpened,
}) => {
  // Messages are already limited by the Firestore query to those this account may read.
  const userMessages = messages;

  const isIncoming = (m: PlatformMessage) =>
    m.receiverUid === currentUid || (currentRole === 'admin' && m.receiverUid === ADMIN_INBOX);
  const isSentByMe = (m: PlatformMessage) => m.senderUid === currentUid;

  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  /** Phones show either the list or the open conversation. */
  const [showChatOnMobile, setShowChatOnMobile] = useState(false);
  const [filterType, setFilterType] = useState<'all' | 'admin' | 'interview' | 'unread'>('all');
  const [replyText, setReplyText] = useState('');
  const [isComposing, setIsComposing] = useState(false);
  const [sending, setSending] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const defaultRecipientType: RecipientType = currentRole === 'imam' ? 'mosque' : currentRole === 'mosque' ? 'imam' : 'imam';
  const [newRecipientType, setNewRecipientType] = useState<RecipientType>(defaultRecipientType);
  const [newRecipientId, setNewRecipientId] = useState<string>('');
  const [newSubject, setNewSubject] = useState('');
  const [newContent, setNewContent] = useState('');

  // Opened from elsewhere (e.g. the "مراسلة" button in the admin panel) with a recipient already chosen.
  useEffect(() => {
    if (!composeRequest) return;
    setNewRecipientType(composeRequest.type);
    setIsComposing(true);
    // After the type effect below has run, select the requested recipient.
    if (composeRequest.type !== 'admin') window.setTimeout(() => setNewRecipientId(composeRequest.id), 0);
    onComposeOpened?.();
  }, [composeRequest?.seq]);

  // Pick a valid default recipient whenever the list or type changes.
  useEffect(() => {
    if (newRecipientType === 'mosque') setNewRecipientId(recipientMosques[0]?.id || '');
    else if (newRecipientType === 'imam') setNewRecipientId(recipientImams[0]?.id || '');
    else setNewRecipientId('');
  }, [newRecipientType, recipientMosques.length, recipientImams.length]);

  /** The other side of a message: one conversation per person (the administration counts as one person). */
  const counterpartOf = (m: PlatformMessage): Omit<Conversation, 'messages' | 'last' | 'unread'> => {
    const adminSide = { key: ADMIN_INBOX, uid: ADMIN_INBOX, type: 'admin' as const, name: t('إدارة منصة أئمة') };
    if (isIncoming(m)) {
      if (m.senderType === 'admin' && currentRole !== 'admin') return adminSide;
      return { key: m.senderUid, uid: m.senderUid, type: m.senderType, name: m.senderName };
    }
    if (m.receiverUid === ADMIN_INBOX || (m.receiverType === 'admin' && currentRole !== 'admin')) return adminSide;
    return { key: m.receiverUid, uid: m.receiverUid, type: m.receiverType, name: m.receiverName };
  };

  const conversations = useMemo(() => {
    const map = new Map<string, Conversation>();
    // Oldest first, so each conversation reads top to bottom and keeps the latest name.
    [...userMessages].sort((a, b) => a.sentAt.localeCompare(b.sentAt)).forEach((m) => {
      const c = counterpartOf(m);
      const conv = map.get(c.key) || { ...c, messages: [], last: m, unread: 0 };
      if (c.type !== 'admin' || currentRole === 'admin') conv.name = c.name || conv.name;
      conv.messages.push(m);
      conv.last = m;
      if (!m.isRead && isIncoming(m)) conv.unread += 1;
      map.set(c.key, conv);
    });
    return Array.from(map.values()).sort((a, b) => b.last.sentAt.localeCompare(a.last.sentAt));
  }, [userMessages, currentUid, currentRole]);

  const filteredConversations = conversations.filter((c) => {
    if (filterType === 'admin') return c.type === 'admin' || c.messages.some((m) => m.senderType === 'admin');
    if (filterType === 'interview') return c.messages.some((m) => m.category === 'interview');
    if (filterType === 'unread') return c.unread > 0;
    return true;
  });

  const selected = conversations.find((c) => c.key === selectedKey) || filteredConversations[0];

  // Opening a conversation marks every message received in it as read (the sender then sees «قُرئت»).
  const unreadInSelected = (selected?.messages || []).filter((m) => !m.isRead && isIncoming(m)).map((m) => m.id);
  useEffect(() => {
    if (!selected) return;
    // On phones the list is shown first: nothing is read until the conversation is opened.
    if (typeof window !== 'undefined' && window.matchMedia('(max-width: 1023px)').matches && !showChatOnMobile) return;
    unreadInSelected.forEach((id) => onMarkAsRead(id));
  }, [selected?.key, unreadInSelected.join(','), showChatOnMobile]);

  // Keep the newest message in view.
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ block: 'end' });
  }, [selected?.key, selected?.messages.length, showChatOnMobile]);

  const openConversation = (key: string) => {
    setSelectedKey(key);
    setReplyText('');
    setShowChatOnMobile(true);
  };

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim() || !selected) return;

    // Messages to the administration always go to the shared admin inbox.
    const receiverUid = selected.type === 'admin' && currentRole !== 'admin' ? ADMIN_INBOX : selected.uid;
    if (!receiverUid || receiverUid === currentUid) return;
    const last = selected.last;
    const baseSubject = last.subject.replace(/^رد: /, '');

    setSending(true);
    const ok = await onSendMessage({
      senderUid: currentUid,
      senderType: currentRole,
      senderName: currentName,
      receiverUid,
      receiverType: selected.type,
      receiverName: selected.type === 'admin' && currentRole !== 'admin' ? 'إدارة منصة أئمة' : selected.name,
      subject: `رد: ${baseSubject}`.slice(0, 200),
      content: replyText,
      category: last.category,
      relatedMosqueId: last.relatedMosqueId,
      relatedImamId: last.relatedImamId,
    });
    setSending(false);
    if (ok) setReplyText('');
  };

  const handleSendNewMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubject.trim() || !newContent.trim()) return;

    let receiverUid = ADMIN_INBOX;
    let receiverName = 'إدارة منصة أئمة';
    let relatedMosqueId: string | undefined;
    let relatedImamId: string | undefined;

    // Admin broadcast: one message per account (an owner of several mosques gets it once).
    if (currentRole === 'admin' && newRecipientId === ALL && onBroadcast && newRecipientType !== 'admin') {
      const targets = new Map<string, { uid: string; name: string; imamId?: string; mosqueId?: string }>();
      if (newRecipientType === 'imam') recipientImams.forEach((im) => targets.set(im.ownerUid, { uid: im.ownerUid, name: im.name, imamId: im.id }));
      else recipientMosques.forEach((m) => targets.set(m.ownerUid, { uid: m.ownerUid, name: m.mosqueName, mosqueId: m.id }));
      targets.delete(currentUid);
      if (targets.size === 0) return;
      setSending(true);
      const ok = await onBroadcast(
        Array.from(targets.values()).map((t) => ({
          senderUid: currentUid,
          senderType: 'admin',
          senderName: currentName,
          receiverUid: t.uid,
          receiverType: newRecipientType,
          receiverName: t.name,
          subject: newSubject,
          content: newContent,
          category: 'admin_alert',
          relatedMosqueId: t.mosqueId,
          relatedImamId: t.imamId,
        }))
      );
      setSending(false);
      if (ok) {
        setIsComposing(false);
        setNewSubject('');
        setNewContent('');
      }
      return;
    }

    if (newRecipientType === 'mosque') {
      const m = recipientMosques.find((x) => x.id === newRecipientId);
      if (!m) return;
      receiverUid = m.ownerUid;
      receiverName = m.mosqueName;
      relatedMosqueId = m.id;
    } else if (newRecipientType === 'imam') {
      const im = recipientImams.find((x) => x.id === newRecipientId);
      if (!im) return;
      receiverUid = im.ownerUid;
      receiverName = im.name;
      relatedImamId = im.id;
    }
    if (receiverUid === currentUid) return;

    setSending(true);
    const ok = await onSendMessage({
      senderUid: currentUid,
      senderType: currentRole,
      senderName: currentName,
      receiverUid,
      receiverType: newRecipientType,
      receiverName,
      subject: newSubject,
      content: newContent,
      category: currentRole === 'admin' ? 'admin_alert' : 'direct_inquiry',
      relatedMosqueId,
      relatedImamId,
    });
    setSending(false);
    if (ok) {
      setIsComposing(false);
      setNewSubject('');
      setNewContent('');
      openConversation(newRecipientType === 'admin' ? ADMIN_INBOX : receiverUid);
    }
  };

  const unreadCount = userMessages.filter((m) => !m.isRead && isIncoming(m)).length;

  // Which recipient types this role may write to.
  const recipientOptions: { type: RecipientType; label: string }[] =
    currentRole === 'imam'
      ? [{ type: 'mosque', label: t('🕌 إلى مسجد') }, { type: 'admin', label: t('🛡️ إدارة منصة أئمة') }]
      : currentRole === 'mosque'
      ? [{ type: 'imam', label: t('🎙️ إلى إمام') }, { type: 'admin', label: t('🛡️ إدارة منصة أئمة') }]
      : [{ type: 'imam', label: t('🎙️ إلى إمام') }, { type: 'mosque', label: t('🕌 إلى مسجد') }];

  return (
    <div className="bg-white border border-slate-200 rounded-3xl p-5 md:p-7 shadow-sm space-y-6">
      
      {/* Header of Inbox */}
      <div className="flex flex-wrap justify-between items-center gap-4 pb-4 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-amber-500/20 text-amber-900 border border-amber-400/40 flex items-center justify-center text-xl font-bold">
            📬
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-black text-slate-900 font-amiri">
                {t('علبة الرسائل والمراسلات الرسمية')}
              </h3>
              {unreadCount > 0 && (
                <span className="bg-red-500 text-white text-xs font-black px-2 py-0.5 rounded-full animate-pulse">
                  {t('{n} رسائل جديدة', { n: unreadCount })}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500">
              {t('التواصل المباشر بين الأئمة وإدارات المساجد، وإشعارات التوثيق من إدارة منصة أئمة')}
            </p>
            {currentRole !== 'admin' && (
              <p className="text-[11px] text-slate-400 mt-0.5">
                {t('حرصاً على سلامة الطرفين، قد تطّلع إدارة المنصة على المراسلات بين الأئمة والمساجد.')}{' '}
                <a href="#/privacy" className="underline hover:text-slate-600">{t('سياسة الخصوصية')}</a>
              </p>
            )}
            {alertEmails && (
              <label className="mt-1.5 inline-flex items-center gap-2 text-xs font-bold text-slate-600 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={alertEmails.on}
                  onChange={(e) => alertEmails.onChange(e.target.checked)}
                  className="w-4 h-4 accent-emerald-600 cursor-pointer"
                />
                {t('المساجد الجديدة بالبريد')}
                <span className="font-normal text-slate-400">{t('(رسالة إلى بريدك كلما انضمّ مسجد جديد)')}</span>
              </label>
            )}
          </div>
        </div>

        {/* Top actions */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsComposing(true)}
            className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-black px-4 py-2 rounded-xl text-xs shadow flex items-center gap-1.5 transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{t('كتابة رسالة جديدة')}</span>
          </button>
        </div>
      </div>

      {/* Filter toolbar */}
      <div className="flex flex-wrap gap-2 text-xs">
        <button
          onClick={() => setFilterType('all')}
          className={`px-3.5 py-1.5 rounded-xl font-bold transition cursor-pointer ${
            filterType === 'all'
              ? 'bg-slate-900 text-white'
              : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
          }`}
        >
          {t('جميع المحادثات ({n})', { n: conversations.length })}
        </button>

        <button
          onClick={() => setFilterType('unread')}
          className={`px-3.5 py-1.5 rounded-xl font-bold transition cursor-pointer flex items-center gap-1.5 ${
            filterType === 'unread'
              ? 'bg-red-600 text-white'
              : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
          }`}
        >
          <span>{t('غير المقروءة')}</span>
          {unreadCount > 0 && (
            <span className="bg-red-200 text-red-950 text-xs px-1.5 py-0.2 rounded-full font-black">
              {unreadCount}
            </span>
          )}
        </button>

        <button
          onClick={() => setFilterType('admin')}
          className={`px-3.5 py-1.5 rounded-xl font-bold transition cursor-pointer flex items-center gap-1 ${
            filterType === 'admin'
              ? 'bg-emerald-800 text-white'
              : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
          <span>{t('رسائل إدارة منصة أئمة')}</span>
        </button>

        <button
          onClick={() => setFilterType('interview')}
          className={`px-3.5 py-1.5 rounded-xl font-bold transition cursor-pointer flex items-center gap-1 ${
            filterType === 'interview'
              ? 'bg-purple-800 text-white'
              : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
          }`}
        >
          <Calendar className="w-3.5 h-3.5 text-purple-300" />
          <span>{t('دعوات المقابلات')}</span>
        </button>
      </div>

      {/* Conversations (one per person) + the open conversation as a chat */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 min-h-[460px]">

        {/* Conversation list */}
        <div className={`lg:col-span-5 border border-slate-200 rounded-2xl overflow-hidden flex-col bg-slate-50 ${showChatOnMobile ? 'hidden lg:flex' : 'flex'}`}>
          <div className="p-3 bg-white border-b border-slate-200 text-slate-600 font-bold text-xs flex justify-between items-center">
            <span>{t('المحادثات ({n})', { n: filteredConversations.length })}</span>
            <span className="text-xs text-slate-400">{t('مرتبة حسب الأحدث')}</span>
          </div>

          <div className="flex-1 overflow-y-auto max-h-[560px] divide-y divide-slate-200">
            {filteredConversations.length === 0 ? (
              <div className="p-8 text-center text-slate-400 text-xs">
                {t('لا توجد رسائل في هذا التبويب.')}
              </div>
            ) : (
              filteredConversations.map((c) => {
                const isSelected = selected?.key === c.key;
                const lastMine = isSentByMe(c.last);
                return (
                  <button
                    type="button"
                    key={c.key}
                    onClick={() => openConversation(c.key)}
                    className={`w-full text-start p-3.5 flex items-center gap-3 transition cursor-pointer ${
                      isSelected ? 'bg-amber-50 border-s-4 border-amber-500' : c.unread ? 'bg-white' : 'hover:bg-white'
                    }`}
                  >
                    <span className={`w-11 h-11 rounded-full shrink-0 flex items-center justify-center font-black text-base ${
                      c.type === 'admin' ? 'bg-emerald-900 text-amber-300' : c.type === 'mosque' ? 'bg-sky-100 text-sky-800' : 'bg-emerald-100 text-emerald-800'
                    }`} aria-hidden>
                      {c.type === 'admin' ? <ShieldCheck className="w-5 h-5" /> : (c.name || '؟').trim().charAt(0)}
                    </span>
                    <span className="flex-1 min-w-0 space-y-1">
                      <span className="flex items-center justify-between gap-2">
                        <span dir="auto" className={`truncate text-sm ${c.unread ? 'font-black text-slate-900' : 'font-bold text-slate-800'}`}>
                          {c.name}
                        </span>
                        <span className={`text-[11px] shrink-0 ${c.unread ? 'text-emerald-700 font-black' : 'text-slate-400'}`}>
                          {chatTime(c.last.sentAt)}
                        </span>
                      </span>
                      <span className="flex items-center justify-between gap-2">
                        <span dir="auto" className="truncate text-xs text-slate-500 flex items-center gap-1">
                          {lastMine && (c.last.isRead
                            ? <CheckCheck className="w-3.5 h-3.5 text-sky-600 shrink-0" aria-label={t('قُرئت')} />
                            : <Check className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-label={t('أُرسلت')} />)}
                          <span className="truncate">{c.last.content}</span>
                        </span>
                        {c.unread > 0 && (
                          <span className="bg-emerald-600 text-white text-[11px] font-black min-w-5 h-5 px-1.5 rounded-full flex items-center justify-center shrink-0">
                            {c.unread}
                          </span>
                        )}
                      </span>
                      <span className="text-[11px] text-slate-400">{typeLabel(c.type)}</span>
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Open conversation */}
        <div className={`lg:col-span-7 border border-slate-200 rounded-2xl overflow-hidden flex-col bg-white ${showChatOnMobile ? 'flex' : 'hidden lg:flex'}`}>
          {selected ? (
            <>
              {/* Who I am talking to */}
              <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-200 bg-slate-50">
                <button type="button" onClick={() => setShowChatOnMobile(false)} className="lg:hidden p-1.5 -ms-1 rounded-lg hover:bg-slate-200 cursor-pointer" aria-label={t('رجوع إلى المحادثات')}>
                  <ArrowRight className="w-5 h-5 rtl:rotate-0 ltr:rotate-180" />
                </button>
                <span className={`w-10 h-10 rounded-full shrink-0 flex items-center justify-center font-black ${
                  selected.type === 'admin' ? 'bg-emerald-900 text-amber-300' : selected.type === 'mosque' ? 'bg-sky-100 text-sky-800' : 'bg-emerald-100 text-emerald-800'
                }`} aria-hidden>
                  {selected.type === 'admin' ? <ShieldCheck className="w-5 h-5" /> : (selected.name || '؟').trim().charAt(0)}
                </span>
                <div className="min-w-0">
                  <h4 dir="auto" className="font-black text-slate-900 truncate">{selected.name}</h4>
                  <p className="text-[11px] text-slate-500">
                    {typeLabel(selected.type)} · {t('{n} رسالة', { n: selected.messages.length })}
                  </p>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto max-h-[480px] min-h-[300px] px-3 sm:px-5 py-4 space-y-3 bg-[#f4f1ea]">
                {selected.messages.map((m) => {
                  const mine = isSentByMe(m);
                  const showSubject = !m.subject.startsWith('رد: ');
                  return (
                    <div key={m.id} className={`group flex ${mine ? 'justify-end' : 'justify-start'}`}>
                      <div className={`relative max-w-[85%] sm:max-w-[75%] rounded-2xl px-3.5 py-2.5 shadow-sm text-sm leading-relaxed ${
                        mine ? 'bg-emerald-700 text-white rounded-ee-md' : 'bg-white text-slate-800 border border-slate-200 rounded-es-md'
                      }`}>
                        {m.category === 'interview' && (
                          <span className={`inline-flex items-center gap-1 text-[11px] font-black mb-1 ${mine ? 'text-amber-200' : 'text-purple-700'}`}>
                            <Calendar className="w-3 h-3" /> {t('دعوة لمقابلة')}
                          </span>
                        )}
                        {showSubject && (
                          <p dir="auto" className={`font-black text-[13px] mb-0.5 ${mine ? 'text-amber-200' : 'text-emerald-900'}`}>{m.subject}</p>
                        )}
                        <p dir="auto" className="whitespace-pre-line break-words">{withLinks(m.content)}</p>
                        <div className={`mt-1.5 flex items-center justify-end gap-2 text-[11px] ${mine ? 'text-white/75' : 'text-slate-400'}`}>
                          <button
                            type="button"
                            onClick={() => onDeleteMessage(m.id)}
                            title={t('حذف الرسالة')}
                            aria-label={t('حذف الرسالة')}
                            className={`opacity-60 sm:opacity-0 group-hover:opacity-100 focus:opacity-100 transition cursor-pointer ${mine ? 'hover:text-white' : 'hover:text-red-600'}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                          <span>{chatTime(m.sentAt)}</span>
                          {mine && <ReadReceipt msg={m} light />}
                        </div>
                      </div>
                    </div>
                  );
                })}
                <div ref={chatEndRef} />
              </div>

              {/* Reply to this person only */}
              <form onSubmit={handleSendReply} className="border-t border-slate-200 bg-white p-3 flex items-end gap-2">
                <textarea
                  rows={2}
                  maxLength={5000}
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) handleSendReply(e as unknown as React.FormEvent);
                  }}
                  placeholder={t('اكتب ردك إلى {name}...', { name: selected.name })}
                  aria-label={t('الرد')}
                  className="flex-1 border border-slate-300 rounded-2xl px-4 py-2.5 text-sm bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600 leading-relaxed resize-none"
                />
                <button
                  type="submit"
                  disabled={!replyText.trim() || sending}
                  aria-label={t('إرسال الرد')}
                  className="w-11 h-11 rounded-full bg-emerald-700 hover:bg-emerald-600 text-white flex items-center justify-center shadow shrink-0 transition cursor-pointer disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed"
                >
                  {sending ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5 rtl:-scale-x-100" />}
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center gap-2 text-slate-400 text-xs p-10">
              <MessageCircle className="w-10 h-10" />
              {t('اختر محادثة من القائمة.')}
            </div>
          )}
        </div>

      </div>

      {/* Compose Message Modal */}
      {isComposing && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-start sm:items-center justify-center z-50 p-4 pt-[max(1rem,env(safe-area-inset-top))] overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 md:p-7 shadow-2xl my-8 text-xs space-y-5 animate-fadeIn">
            
            <div className="flex justify-between items-center border-b pb-3">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center text-lg font-bold">
                  ✉️
                </span>
                <h4 className="text-base font-black text-slate-900 font-amiri">
                  {t('كتابة رسالة جديدة')}
                </h4>
              </div>
              <button
                onClick={() => setIsComposing(false)}
                className="text-slate-400 hover:text-slate-700 text-xl font-bold cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSendNewMessage} className="space-y-4">
              
              {/* Recipient Selection */}
              <div className="space-y-2">
                <label className="block font-bold text-slate-700">{t('إلى من تريد إرسال الرسالة؟ *')}</label>
                <div className="grid grid-cols-2 gap-2">
                  {recipientOptions.map((opt) => (
                    <button
                      key={opt.type}
                      type="button"
                      onClick={() => setNewRecipientType(opt.type)}
                      className={`p-2.5 rounded-xl border text-center font-bold transition cursor-pointer ${
                        newRecipientType === opt.type ? 'border-amber-500 bg-amber-50 text-slate-900' : 'border-slate-200'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Recipient Dropdown (if mosque or imam) */}
              {newRecipientType === 'mosque' && (
                <div>
                  <label className="block font-bold text-slate-700 mb-1">{t('اختر المسجد المستقبل *')}</label>
                  <select
                    value={newRecipientId}
                    onChange={(e) => setNewRecipientId(e.target.value)}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 bg-white font-bold"
                  >
                    {recipientMosques.length === 0 && <option value="">{t('لا توجد مساجد متاحة')}</option>}
                    {currentRole === 'admin' && recipientMosques.length > 1 && (
                      <option value={ALL}>{t('📢 جميع المساجد ({n})', { n: recipientMosques.length })}</option>
                    )}
                    {recipientMosques.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.mosqueName} ({m.city} — {m.country})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {newRecipientType === 'imam' && (
                <div>
                  <label className="block font-bold text-slate-700 mb-1">{t('اختر الإمام المستقبل *')}</label>
                  <select
                    value={newRecipientId}
                    onChange={(e) => setNewRecipientId(e.target.value)}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 bg-white font-bold"
                  >
                    {recipientImams.length === 0 && <option value="">{t('لا يوجد أئمة متاحون')}</option>}
                    {currentRole === 'admin' && recipientImams.length > 1 && (
                      <option value={ALL}>{t('📢 جميع الأئمة ({n})', { n: recipientImams.length })}</option>
                    )}
                    {recipientImams.map((im) => (
                      <option key={im.id} value={im.id}>
                        {im.name} ({im.country}) - {im.riwaya}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Subject */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">{t('موضوع الرسالة *')}</label>
                <input
                  type="text"
                  required
                  maxLength={200}
                  value={newSubject}
                  onChange={(e) => setNewSubject(e.target.value)}
                  placeholder={t('مثال: استفسار عن موعد المقابلة / طلب أوراق إضافية...')}
                  className="w-full border border-slate-300 rounded-xl px-3 py-2 bg-white"
                />
              </div>

              {/* Content */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">{t('نص الرسالة بالتفصيل *')}</label>
                <textarea
                  required
                  rows={4}
                  maxLength={5000}
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                  placeholder={t('اكتب رسالتك واستفسارك هنا...')}
                  className="w-full border border-slate-300 rounded-xl p-3 bg-white leading-relaxed"
                ></textarea>
              </div>

              {/* Form buttons */}
              <div className="flex justify-end items-center gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsComposing(false)}
                  className="px-4 py-2 border border-slate-300 rounded-xl font-bold text-slate-600 cursor-pointer"
                >
                  {t('إلغاء')}
                </button>
                <button
                  type="submit"
                  disabled={sending || (newRecipientType !== 'admin' && !newRecipientId)}
                  className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-black px-6 py-2 rounded-xl shadow cursor-pointer flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {sending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                  <span>{t('إرسال الرسالة الآن')}</span>
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
};
