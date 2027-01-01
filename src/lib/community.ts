import { useEffect, useState } from 'react';
import { supabase } from '../supabase';
import { compressImage } from './image';
import { dataUrlToBlob, randomName, removeObjects, uploadObject } from './db';
import { maybe, must } from './errors';
import { fromRow, fromRows, Row, toRow } from './rows';
import { subscribeLive } from './live';
import {
  CommunityNotification,
  CommunityPost,
  CommunitySettings,
  PostComment,
  PostFile,
  PostTemplate,
  PostType,
} from '../types/community';
import { t } from '../i18n';


// ---------------------------------------------------------------------------
// Defaults (an admin can change them in community_settings)
// ---------------------------------------------------------------------------

export const POST_TYPES: { value: PostType; label: string; icon: string }[] = [
  { value: 'khutba', label: 'خطبة أو درس', icon: '🕌' },
  { value: 'article', label: 'مقال علمي أو دعوي', icon: '📜' },
  { value: 'question', label: 'سؤال أو موضوع للنقاش', icon: '💬' },
  { value: 'field', label: 'صورة أو تجربة ميدانية', icon: '📷' },
  { value: 'poll', label: 'استطلاع رأي', icon: '📊' },
  { value: 'event', label: 'إعلان عن نشاط أو دورة', icon: '📣' },
];
export const postTypeLabel = (pt: PostType) => t(POST_TYPES.find((x) => x.value === pt)?.label ?? pt);
export const postTypeIcon = (t: PostType) => POST_TYPES.find((x) => x.value === t)?.icon ?? '•';

export const DEFAULT_CATEGORIES = ['خطب الجمعة', 'دروس وتفسير', 'فقه وفتاوى', 'تجارب دعوية', 'العمل في أوروبا', 'أنشطة ودورات', 'عام'];
export const DEFAULT_LIBRARY_CATEGORIES = ['الخطب', 'الدروس', 'البحوث', 'التجارب الدعوية'];

export const DEFAULT_TEMPLATES: Record<PostType, PostTemplate> = {
  khutba: {
    title: 'خطبة قصيرة: فضل الكلمة الطيبة وأثرها',
    body:
      'الحمد لله رب العالمين، والصلاة والسلام على رسول الله.\n\n' +
      'أيها الإخوة الفضلاء، إن من أعظم ما يقرّب العبد إلى ربه طهارة اللسان وحسن المنطق. يقول الله تعالى: {وَقُولُوا لِلنَّاسِ حُسْنًا}. وقد بيّن نبينا ﷺ فضل ذلك بقوله في الحديث المتفق عليه: «والكلمة الطيبة صدقة».\n\n' +
      '## من أهم ثمرات الكلمة الطيبة\n' +
      '- تأليف القلوب وجمع شمل المسلمين.\n' +
      '- دفع الخصومات ووأد الفتن.\n' +
      '- نيل الأجر العظيم من الله بأيسر الأعمال.\n\n' +
      'نسأل الله أن يطهّر ألسنتنا، ويوفقنا للقول السديد. أقول قولي هذا وأستغفر الله لي ولكم.',
  },
  article: {
    title: 'مقال: تذكير بأهم آداب المساجد',
    body:
      'المساجد بيوت الله في الأرض، ومكانتها في الإسلام عظيمة. ومن فقه المسلم أن يراعي آدابها عند ارتيادها، ومن أبرزها:\n\n' +
      '- **الدعاء عند الدخول:** تقديم الرجل اليمنى وقول: «اللهم افتح لي أبواب رحمتك».\n' +
      '- **تحية المسجد:** صلاة ركعتين قبل الجلوس، لقوله ﷺ: «إذا دخل أحدكم المسجد فلا يجلس حتى يصلي ركعتين».\n' +
      '- **السكينة والوقار:** تجنّب رفع الصوت أو التشويش على المصلين وقرّاء القرآن.\n\n' +
      'جعلنا الله وإياكم ممن تعلّقت قلوبهم بالمساجد.',
  },
  question: {
    title: 'نقاش: وسائل ترغيب الناشئة في صلاة الفجر',
    body:
      'الإخوة الأئمة والخطباء الفضلاء، السلام عليكم ورحمة الله.\n\n' +
      'من خلال مسيرتكم الدعوية وتجاربكم الميدانية في مساجدكم، ما هي أنجح الوسائل التربوية والتحفيزية لربط الشباب والناشئة بصلاة الفجر في جماعة؟\n\n' +
      '> ننتظر مشاركة تجاربكم النافعة لنستفيد منها جميعاً في مساجدنا.',
  },
  field: {
    title: 'تجربة: [عنوان التجربة]',
    body: '## المكان والمناسبة\n…\n\n## ماذا فعلنا\n- \n\n## النتائج والدروس المستفادة\n- ',
  },
  poll: {
    title: 'استطلاع: الوقت الأنسب لدرس الفقه الأسبوعي',
    body:
      'الإخوة الكرام، استعداداً لإطلاق سلسلة دروس فقهية مبسّطة (في فقه العبادات)، نودّ معرفة الوقت الأنسب للأغلبية لضمان حضور واستفادة أكبر عدد ممكن. نرجو اختيار الوقت المناسب لكم:',
    pollOptions: ['بعد صلاة العصر', 'بعد صلاة المغرب', 'بعد صلاة العشاء'],
  },
  event: {
    title: 'إعلان: دورة تأسيسية في أحكام التجويد',
    body:
      'يعلن مسجد [اسم المسجد] عن بدء التسجيل في الدورة التأسيسية لأحكام تلاوة القرآن الكريم.\n\n' +
      '- **المقرر:** شرح متدرّج لأحكام النون الساكنة والتنوين والمدود.\n' +
      '- **الموعد:** كل يوم اثنين وأربعاء بعد صلاة العصر مباشرة.\n' +
      '- **الفئة المستهدفة:** للشباب والكبار.\n\n' +
      'الدعوة عامة لمن أحب تقويم لسانه بكتاب الله.',
  },
};

export const DEFAULT_SETTINGS: CommunitySettings = {
  postingEnabled: true,
  categories: DEFAULT_CATEGORIES,
  libraryCategories: DEFAULT_LIBRARY_CATEGORIES,
  templates: {},
};

/** The template to offer for a type: the admin's version, the built-in one, or none if an admin deleted it. */
export function templateFor(settings: CommunitySettings, type: PostType): PostTemplate | null {
  const t = settings.templates?.[type];
  if (t === null) return null;
  return t ?? DEFAULT_TEMPLATES[type];
}

// ---------------------------------------------------------------------------
// Live data
// ---------------------------------------------------------------------------

const toSettings = (row: Row | null): CommunitySettings => {
  if (!row) return DEFAULT_SETTINGS;
  const { extra, ...rest } = fromRow<Partial<CommunitySettings> & { extra?: Record<string, unknown> }>(row);
  return { ...DEFAULT_SETTINGS, ...(extra ?? {}), ...rest };
};

export function useCommunitySettings(enabled: boolean): CommunitySettings {
  const [settings, setSettings] = useState<CommunitySettings>(DEFAULT_SETTINGS);
  useEffect(() => {
    if (!enabled) return;
    return subscribeLive(
      [{ table: 'community_settings' }],
      async () => toSettings(await maybe(supabase.from('community_settings').select('*').eq('id', 'main').maybeSingle())),
      setSettings,
      (err) => console.warn('[community settings]', err)
    );
  }, [enabled]);
  return settings;
}

export async function saveCommunitySettings(patch: Partial<CommunitySettings>) {
  await must(supabase.from('community_settings').upsert({ id: 'main', ...toRow(patch) }));
}

const toPost = (row: Row): CommunityPost => {
  const post = fromRow<CommunityPost>(row);
  return { ...post, publishedAt: post.publishedAt ?? '', poll: post.poll ?? null };
};

/** Published posts and the viewer's drafts. */
export function useCommunityPosts(uid: string | null, enabled: boolean) {
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!enabled || !uid) {
      setLoading(false);
      return;
    }
    return subscribeLive(
      [{ table: 'posts' }],
      async () =>
        (await must(supabase.from('posts').select('*').or(`status.eq.published,and(author_uid.eq.${uid},status.eq.draft)`))).map(toPost),
      (items) => {
        setPosts(items);
        setLoading(false);
      },
      (err) => {
        console.error('[posts]', err);
        setError((err as { code?: string }).code || err.message);
        setLoading(false);
      }
    );
  }, [uid, enabled]);

  return { posts, loading, error };
}

export function useComments(postId: string | null) {
  const [comments, setComments] = useState<PostComment[]>([]);
  useEffect(() => {
    if (!postId) return;
    return subscribeLive(
      [{ table: 'post_comments', filter: `post_id=eq.${postId}` }],
      async () => fromRows<PostComment>(await must(supabase.from('post_comments').select('*').eq('post_id', postId).order('created_at'))),
      setComments,
      (err) => console.warn('[comments]', err)
    );
  }, [postId]);
  return comments;
}

/**
 * The viewer's own votes (like / dislike and poll choice), one live query for all posts shown: post id → value.
 * Votes are not in the Realtime publication (a deletion would reveal who voted); live_signals says when they changed.
 * Others' votes are never readable; the counters on the posts are kept by the database.
 */
type VoteStore = { uid: string; votes: Map<string, number>; poll: Map<string, number>; listeners: Set<() => void>; stop: () => void };
let voteStore: VoteStore | null = null;
function useVoteStore(uid: string | null) {
  const [, setTick] = useState(0);
  useEffect(() => {
    if (!uid) return;
    if (!voteStore || voteStore.uid !== uid) {
      voteStore?.stop();
      const store: VoteStore = { uid, votes: new Map(), poll: new Map(), listeners: new Set(), stop: () => {} };
      const notify = () => store.listeners.forEach((l) => l());
      const a = subscribeLive(
        [{ table: 'live_signals', filter: `uid=eq.${uid}` }],
        async () => must(supabase.from('post_votes').select('post_id, value').eq('uid', uid)),
        (rows) => {
          store.votes = new Map(rows.map((r) => [r.post_id as string, r.value as number]));
          notify();
        },
        () => {}
      );
      const b = subscribeLive(
        [{ table: 'live_signals', filter: `uid=eq.${uid}` }],
        async () => must(supabase.from('post_poll_votes').select('post_id, option').eq('uid', uid)),
        (rows) => {
          store.poll = new Map(rows.map((r) => [r.post_id as string, r.option as number]));
          notify();
        },
        () => {}
      );
      store.stop = () => {
        a();
        b();
      };
      voteStore = store;
    }
    const store = voteStore;
    const listener = () => setTick((n) => n + 1);
    store.listeners.add(listener);
    return () => {
      store.listeners.delete(listener);
      // Keep the subscription while another component still uses it.
      setTimeout(() => {
        if (voteStore === store && !store.listeners.size) {
          store.stop();
          voteStore = null;
        }
      }, 1000);
    };
  }, [uid]);
  return uid && voteStore?.uid === uid ? voteStore : null;
}

/** The viewer's own like (1) / dislike (-1) / none (0) on a post. */
export function useMyVote(postId: string, uid: string | null) {
  return useVoteStore(uid)?.votes.get(postId) ?? 0;
}

export function useMyPollVote(postId: string, uid: string | null, enabled: boolean) {
  const store = useVoteStore(enabled ? uid : null);
  return store?.poll.get(postId) ?? -1;
}

export function useSaved(uid: string | null, enabled: boolean) {
  const [saved, setSaved] = useState<Set<string>>(new Set());
  useEffect(() => {
    if (!uid || !enabled) return;
    return subscribeLive(
      [{ table: 'live_signals', filter: `uid=eq.${uid}` }], // saved_posts is not in the Realtime publication
      async () => new Set((await must(supabase.from('saved_posts').select('post_id').eq('uid', uid))).map((r) => r.post_id as string)),
      setSaved,
      () => {}
    );
  }, [uid, enabled]);
  return saved;
}

export function useNotifications(uid: string | null, enabled: boolean, mode: 'unread' | 'history' = 'history', historyLimit = 30) {
  const [items, setItems] = useState<CommunityNotification[]>([]);
  useEffect(() => {
    if (!uid || !enabled) {
      setItems([]);
      return;
    }
    return subscribeLive(
      [{ table: 'notifications', filter: `uid=eq.${uid}` }],
      async () => {
        const q = supabase.from('notifications').select('*').eq('uid', uid);
        const rows = await must(mode === 'unread' ? q.eq('read', false) : q.order('created_at', { ascending: false }).limit(historyLimit));
        return fromRows<CommunityNotification>(rows).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      },
      setItems,
      (error) => console.error('[notifications]', error)
    );
  }, [uid, enabled, mode, historyLimit]);
  return items;
}

// ---------------------------------------------------------------------------
// Media: post images and PDF attachments in the private "community" bucket (members only)
// ---------------------------------------------------------------------------

export const MAX_POST_IMAGES = 6;
export const MAX_POST_FILES = 3;
export const MAX_PDF_BYTES = 2 * 1024 * 1024;

const mediaCache = new Map<string, string>();

/** A post image: a local address of the downloaded picture ('' if it cannot be shown). */
export function useMediaImage(id: string | null) {
  const [src, setSrc] = useState<string | null>(id ? mediaCache.get(id) ?? null : null);
  useEffect(() => {
    if (!id || mediaCache.has(id)) {
      if (id) setSrc(mediaCache.get(id) ?? null);
      return;
    }
    let cancelled = false;
    (async () => {
      const row = await maybe(supabase.from('media').select('storage_path, mime').eq('id', id).maybeSingle());
      if (!row) return '';
      const blob = await must(supabase.storage.from('community').download(row.storage_path));
      return URL.createObjectURL(new Blob([blob], { type: row.mime }));
    })()
      .then((url) => {
        mediaCache.set(id, url);
        if (!cancelled) setSrc(url);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [id]);
  return src;
}

/** Compresses the picked images (max 1280 px, ~330 KB each) — returns data URLs ready to upload. */
export async function prepareImages(files: File[]): Promise<string[]> {
  const out: string[] = [];
  for (const f of files) out.push(await compressImage(f, 1280, 330_000));
  return out;
}

async function uploadImages(dataUrls: string[], uid: string): Promise<string[]> {
  const ids: string[] = [];
  for (const data of dataUrls) {
    const blob = await dataUrlToBlob(data);
    const mime = ['image/png', 'image/webp'].includes(blob.type) ? blob.type : 'image/jpeg';
    const path = await uploadObject('community', `images/${uid}/${randomName()}.${mime === 'image/png' ? 'png' : mime === 'image/webp' ? 'webp' : 'jpg'}`, blob, mime);
    const row = await must(supabase.from('media').insert({ owner_uid: uid, storage_path: path, mime, size: blob.size }).select('id').single());
    mediaCache.set(row.id, URL.createObjectURL(blob));
    ids.push(row.id);
  }
  return ids;
}

export function checkPdf(file: File): string | null {
  if (file.type !== 'application/pdf' && !/\.pdf$/i.test(file.name)) return t('الملف يجب أن يكون بصيغة PDF.');
  if (file.size > MAX_PDF_BYTES) return t('حجم ملف PDF يتجاوز 2 ميغابايت.');
  return null;
}

async function uploadPdf(file: File, uid: string): Promise<PostFile> {
  const name = file.name.slice(0, 150);
  const path = await uploadObject('community', `files/${uid}/${randomName()}.pdf`, new Blob([file], { type: 'application/pdf' }), 'application/pdf');
  const row = await must(supabase.from('files').insert({ owner_uid: uid, name, size: file.size, mime: 'application/pdf', storage_path: path }).select('id').single());
  return { id: row.id, name, size: file.size };
}

/** Downloads a PDF attachment and opens it. */
export async function openPdf(f: PostFile) {
  const meta = await maybe(supabase.from('files').select('storage_path').eq('id', f.id).maybeSingle());
  if (!meta) throw new Error('missing');
  const blob = await must(supabase.storage.from('community').download(meta.storage_path));
  const url = URL.createObjectURL(new Blob([blob], { type: 'application/pdf' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = /\.pdf$/i.test(f.name) ? f.name.replace(/[^\w.\-]+/g, '_') : 'document.pdf';
  a.target = '_blank';
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

async function deleteMedia(imageIds: string[], files: PostFile[]) {
  const fileIds = files.map((f) => f.id);
  const [images, pdfs] = await Promise.all([
    imageIds.length ? must(supabase.from('media').delete().in('id', imageIds).select('storage_path')).catch(() => []) : [],
    fileIds.length ? must(supabase.from('files').delete().in('id', fileIds).select('storage_path')).catch(() => []) : [],
  ]);
  await removeObjects([...images, ...pdfs].map((r) => ({ bucket: 'community', path: r.storage_path as string })));
}

// ---------------------------------------------------------------------------
// Posts
// ---------------------------------------------------------------------------

export interface PostDraft {
  type: PostType;
  category: string;
  title: string;
  body: string;
  /** Images already uploaded (when editing). */
  keepImages: string[];
  /** New images as compressed data URLs. */
  newImages: string[];
  keepFiles: PostFile[];
  newFiles: File[];
  pollOptions: string[];
}

export async function savePost(params: {
  existing: CommunityPost | null;
  draft: PostDraft;
  status: 'draft' | 'published';
  author: { uid: string; name: string; imamId: string };
}): Promise<string> {
  const { existing, draft, status, author } = params;
  const images = [...draft.keepImages, ...(await uploadImages(draft.newImages, author.uid))].slice(0, MAX_POST_IMAGES);
  const uploaded: PostFile[] = [];
  for (const f of draft.newFiles) uploaded.push(await uploadPdf(f, author.uid));
  const files = [...draft.keepFiles, ...uploaded].slice(0, MAX_POST_FILES);
  const options = draft.type === 'poll' ? draft.pollOptions.map((o) => o.trim()).filter(Boolean).slice(0, 6) : [];

  // Publication date, counters and (when the options change) the poll totals are set by the database.
  const content = {
    type: draft.type,
    category: draft.category,
    title: draft.title.trim().slice(0, 200),
    body: draft.body.slice(0, 60000),
    images,
    files,
    poll: options.length >= 2 ? { options } : null,
    status,
  };

  if (existing) {
    const removedImages = existing.images.filter((id) => !images.includes(id));
    const removedFiles = existing.files.filter((f) => !files.some((x) => x.id === f.id));
    await must(supabase.from('posts').update(content).eq('id', existing.id));
    await deleteMedia(removedImages, removedFiles);
    return existing.id;
  }

  const row = await must(supabase.from('posts').insert({
    ...content,
    author_uid: author.uid,
    author_name: author.name.slice(0, 150),
    author_imam_id: author.imamId,
  }).select('id').single());
  return row.id;
}

export async function deletePost(post: CommunityPost) {
  await must(supabase.from('posts').delete().eq('id', post.id));
  await deleteMedia(post.images, post.files);
}

/** Admin: pin, or put in / take out of the shared library. */
export async function moderatePost(post: CommunityPost, patch: Partial<Pick<CommunityPost, 'pinned' | 'inLibrary' | 'libraryCategory'>>) {
  await must(supabase.from('posts').update(toRow(patch)).eq('id', post.id));
}

// ---------------------------------------------------------------------------
// Reactions (one vote per member; the counters on the post follow the vote rows, kept by the database)
// ---------------------------------------------------------------------------

/** value: 1 like, -1 dislike. Clicking the same value again removes the vote. */
export async function vote(postId: string, uid: string, value: 1 | -1) {
  const current = await maybe(supabase.from('post_votes').select('value').eq('post_id', postId).eq('uid', uid).maybeSingle());
  if (current?.value === value) await must(supabase.from('post_votes').delete().eq('post_id', postId).eq('uid', uid));
  else await must(supabase.from('post_votes').upsert({ post_id: postId, uid, value }));
}

/** Picks a poll option; picking the same one again withdraws the vote. */
export async function votePoll(postId: string, uid: string, option: number) {
  const current = await maybe(supabase.from('post_poll_votes').select('option').eq('post_id', postId).eq('uid', uid).maybeSingle());
  if (current?.option === option) await must(supabase.from('post_poll_votes').delete().eq('post_id', postId).eq('uid', uid));
  else await must(supabase.from('post_poll_votes').upsert({ post_id: postId, uid, option }));
}

export async function toggleSaved(uid: string, post: CommunityPost, isSaved: boolean) {
  if (isSaved) await must(supabase.from('saved_posts').delete().eq('uid', uid).eq('post_id', post.id));
  else await must(supabase.from('saved_posts').upsert({ uid, post_id: post.id, folder: post.category.slice(0, 60) }));
}

// ---------------------------------------------------------------------------
// Comments and notifications
// ---------------------------------------------------------------------------

/**
 * Adds a comment. The database counts it on the post and notifies the post author and, for a reply, the author
 * of the answered comment.
 */
export async function addComment(params: {
  post: CommunityPost;
  author: { uid: string; name: string; imamId: string };
  body: string;
  parent: PostComment | null;
}) {
  const { post, author, body, parent } = params;
  await must(supabase.from('post_comments').insert({
    post_id: post.id,
    author_uid: author.uid,
    author_name: author.name.slice(0, 150),
    author_imam_id: author.imamId,
    body: body.trim().slice(0, 3000),
    parent_id: parent?.id ?? '',
  }));
}

export async function deleteComment(_postId: string, comment: PostComment) {
  await must(supabase.from('post_comments').delete().eq('id', comment.id));
}

export async function markNotificationsRead(uid: string, items: CommunityNotification[]) {
  const ids = items.filter((n) => !n.read).map((n) => n.id);
  if (ids.length) await must(supabase.from('notifications').update({ read: true }).eq('uid', uid).in('id', ids));
}

export async function clearNotifications(uid: string) {
  await must(supabase.from('notifications').delete().eq('uid', uid));
}
