import React from 'react';
import { ArrowRight, CalendarDays, ExternalLink, Newspaper } from 'lucide-react';
import { NewsItem, newsById, sortedNews } from '../data/news';
import { t, locale } from '../i18n';

const asset = (f: string) => `${import.meta.env.BASE_URL}${f}`;

export const newsDate = (iso: string) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString(locale(), { day: 'numeric', month: 'long', year: 'numeric' });

export const openNews = (id?: string) => {
  window.location.hash = id ? `#/news/${id}` : '#/news';
};

/** Small card linking to an article (news list, «ملتقى الأئمة»). */
export const NewsCard: React.FC<{ item: NewsItem; compact?: boolean }> = ({ item, compact }) => (
  <button
    type="button"
    onClick={() => openNews(item.id)}
    className="group text-start bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition cursor-pointer flex flex-col"
  >
    <span className="relative block aspect-[16/9] overflow-hidden bg-slate-900">
      <img src={asset(item.image)} alt="" loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
      <span className="absolute top-2 start-2 bg-white/90 text-slate-900 text-[11px] font-black px-2 py-0.5 rounded-full">{item.chip}</span>
    </span>
    <span className="p-3.5 space-y-1.5 flex-1">
      <span className="flex items-center gap-1 text-[11px] text-slate-500">
        <CalendarDays className="w-3.5 h-3.5" /> {newsDate(item.date)}
      </span>
      <span dir="auto" className="block font-black text-slate-900 leading-snug line-clamp-2">{item.title}</span>
      {!compact && <span dir="auto" className="block text-xs text-slate-600 leading-relaxed line-clamp-2">{item.summary}</span>}
    </span>
  </button>
);

/** #/news (all news) and #/news/<id> (one article). Open to everyone, visitors included. */
export const NewsPage: React.FC<{ newsId?: string; onBack: () => void }> = ({ newsId, onBack }) => {
  const item = newsId ? newsById(newsId) : undefined;
  const others = sortedNews().filter((n) => n.id !== item?.id);

  return (
    <section className="flex-1 py-8 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto w-full space-y-6">
      <button
        onClick={item ? () => openNews() : onBack}
        className="text-brass-300 hover:text-brass-200 font-bold text-xs flex items-center gap-1 cursor-pointer"
      >
        <ArrowRight className="w-4 h-4 ltr:rotate-180" />
        <span>{item ? t('كل الأخبار') : t('العودة للرئيسية')}</span>
      </button>

      {item ? (
        <article className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm">
          <img src={asset(item.image)} alt="" className="w-full aspect-[16/9] object-cover bg-slate-900" />
          <div className="p-6 sm:p-9 space-y-5">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="bg-emerald-50 text-emerald-800 border border-emerald-200 font-black px-2.5 py-0.5 rounded-full">{item.chip}</span>
              <span className="text-slate-500 flex items-center gap-1">
                <CalendarDays className="w-3.5 h-3.5" /> {newsDate(item.date)}
              </span>
            </div>
            <h1 dir="auto" className="text-2xl sm:text-3xl font-arabswell text-slate-900 leading-snug">{item.title}</h1>
            <div dir="auto" className="space-y-3 text-slate-700 text-[15px] sm:text-base leading-loose">
              {item.body.map((p, k) => <p key={k}>{p}</p>)}
            </div>
            <p className="pt-4 border-t border-slate-100 text-sm text-slate-600 flex flex-wrap items-center gap-1.5">
              <strong className="text-slate-800">{t('المصدر:')}</strong>
              <a href={item.source.url} target="_blank" rel="noopener noreferrer" className="text-emerald-700 hover:underline font-bold inline-flex items-center gap-1">
                {item.source.name} <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </p>
          </div>
        </article>
      ) : (
        <header className="flex items-center gap-3">
          <span className="w-11 h-11 rounded-2xl bg-emerald-800 text-amber-300 flex items-center justify-center"><Newspaper className="w-5 h-5" /></span>
          <div>
            <h1 className="text-2xl sm:text-3xl font-arabswell text-parchment">{t('أخبار الأئمة')}</h1>
            <p className="text-xs text-slate-300">{t('أخبار مختصرة عن الأئمة والمساجد، مع ذكر المصدر.')}</p>
          </div>
        </header>
      )}

      {others.length > 0 && (
        <div className="space-y-3">
          {item && <h2 className="text-xl font-arabswell text-parchment">{t('أخبار أخرى')}</h2>}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {others.map((n) => <NewsCard key={n.id} item={n} />)}
          </div>
        </div>
      )}
    </section>
  );
};

/** «أخبار الأئمة» strip for «ملتقى الأئمة» (members' wall and the page visitors see). */
export const NewsStrip: React.FC<{ max?: number }> = ({ max = 4 }) => {
  const items = sortedNews().slice(0, max);
  if (!items.length) return null;
  return (
    <section className="bg-white/95 border border-slate-200 rounded-2xl p-3 sm:p-4 space-y-3 shadow-sm text-start">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-black text-slate-900 flex items-center gap-2">
          <Newspaper className="w-4 h-4 text-emerald-700" /> {t('أخبار الأئمة')}
        </h2>
        <button type="button" onClick={() => openNews()} className="text-xs font-bold text-emerald-700 hover:underline cursor-pointer">
          {t('كل الأخبار')}
        </button>
      </div>
      <div className="grid grid-cols-2 gap-2.5">
        {items.map((n) => <NewsCard key={n.id} item={n} compact />)}
      </div>
    </section>
  );
};
