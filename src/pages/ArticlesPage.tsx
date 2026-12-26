import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { SeoHead } from '../components/SeoHead';
import { SmartImage } from '../components/SmartImage';
import { useCatalog } from '../context/CatalogContext';
import { FALLBACK_ARTICLE_IMAGE } from '../lib/constants';
import { formatArabicDate } from '../lib/format';
import type { ArticleType } from '../types';

export function ArticlesPage({ mode }: { mode: ArticleType }) {
  const { articles, loading } = useCatalog();
  const isReview = mode === 'review';

  const filtered = useMemo(
    () => articles.filter((a) => a.type === mode),
    [articles, mode],
  );

  const pageTitle = isReview ? 'مراجعات المنتجات' : 'المقالات والأدلة';
  const pageDesc = isReview
    ? 'مراجعات متوازنة وموضوعية للهواتف الذكية توضح الأداء اليومي والكاميرا والبطارية والمميزات والعيوب.'
    : 'مقالات وأدلة إرشادية مبسطة تساعدك على فهم مواصفات الهواتف واختيار الجهاز المناسب في السودان.';

  return (
    <>
      <SeoHead title={pageTitle} description={pageDesc} />

      <div className="sudnoya-container py-8 sm:py-10 space-y-8">
        <header className="clay-surface rounded-[34px] p-6 sm:p-9">
          <nav aria-label="مسار التنقل" className="text-xs text-[#67758B] mb-2 flex items-center gap-2">
            <Link to="/" className="hover:text-[#232D3C]">الرئيسية</Link>
            <span aria-hidden="true">/</span>
            <span className="text-[#232D3C] font-medium">{pageTitle}</span>
          </nav>
          <h1 className="text-3xl sm:text-4xl font-light text-[#232D3C] mb-2">
            {isReview ? (
              <>
                مراجعات <span className="font-bold">المنتجات</span>
              </>
            ) : (
              <>
                المقالات <span className="font-bold">والأدلة</span>
              </>
            )}
          </h1>
          <p className="text-sm sm:text-base text-[#67758B] max-w-2xl leading-relaxed">
            {pageDesc}
          </p>
        </header>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3].map((n) => (
              <div key={n} className="clay-surface rounded-[30px] p-5 h-72 animate-pulse" />
            ))}
          </div>
        ) : filtered.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((item) => (
              <article
                key={item.id}
                className="clay-surface clay-interactive rounded-[30px] p-4 sm:p-5 flex flex-col gap-4"
              >
                <Link
                  to={`/articles/${item.slug}`}
                  className="block clay-well rounded-[22px] overflow-hidden aspect-[4/3]"
                >
                  <SmartImage
                    src={item.coverImageUrl || FALLBACK_ARTICLE_IMAGE}
                    alt={item.coverImageAlt || item.title}
                    fallbackSrc={FALLBACK_ARTICLE_IMAGE}
                    className="w-full h-full"
                  />
                </Link>

                <div className="flex flex-col gap-2 flex-1">
                  <div className="text-xs text-[#67758B] flex items-center gap-2">
                    <span>{item.type === 'review' ? 'مراجعة' : 'مقال'}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      {formatArabicDate(item.updatedAt || item.createdAt)}
                    </span>
                  </div>
                  <Link to={`/articles/${item.slug}`}>
                    <h2 className="text-lg font-bold text-[#232D3C] hover:text-[#2A7A62] transition-colors leading-snug">
                      {item.title}
                    </h2>
                  </Link>
                  <p className="text-sm text-[#67758B] line-clamp-3 leading-relaxed">
                    {item.excerpt}
                  </p>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="clay-surface rounded-[32px] p-10 text-center">
            <p className="text-lg font-bold text-[#232D3C] mb-2">
              {isReview ? 'لا توجد مراجعات منشورة بعد' : 'لا توجد مقالات منشورة بعد'}
            </p>
            <p className="text-sm text-[#67758B]">
              تُضاف وتُعتمد المقالات والمراجعات مباشرة من لوحة الإدارة.
            </p>
          </div>
        )}
      </div>
    </>
  );
}
