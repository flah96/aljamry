import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { SmartImage } from '../components/SmartImage';
import { useCatalog } from '../context/CatalogContext';
import { FALLBACK_APP_IMAGE, safeExternalHref } from '../lib/constants';

export function AppsPage() {
  const { apps, loading } = useCatalog();
  const [selectedCategory, setSelectedCategory] = useState('');

  const categories = useMemo(
    () => Array.from(new Set(apps.map((a) => a.category).filter(Boolean))),
    [apps],
  );

  const visibleApps = useMemo(
    () => (selectedCategory ? apps.filter((a) => a.category === selectedCategory) : apps),
    [apps, selectedCategory],
  );

  return (
    <>
      <SeoHead
        title="أفضل التطبيقات للهواتف الذكية"
        description="مجموعة منتقاة من التطبيقات المفيدة والسريعة للعمل اليومي والتصوير وتوفير البيانات على الهواتف الذكية."
      />

      <div className="sudnoya-container py-8 sm:py-10 space-y-8">
        <header className="clay-surface rounded-[34px] p-6 sm:p-9">
          <nav aria-label="مسار التنقل" className="text-xs text-[#67758B] mb-2 flex items-center gap-2">
            <Link to="/" className="hover:text-[#232D3C]">الرئيسية</Link>
            <span aria-hidden="true">/</span>
            <span className="text-[#232D3C] font-medium">أفضل التطبيقات</span>
          </nav>
          <h1 className="text-3xl sm:text-4xl font-light text-[#232D3C] mb-2">
            أفضل <span className="font-bold">التطبيقات</span>
          </h1>
          <p className="text-sm sm:text-base text-[#67758B] max-w-2xl leading-relaxed">
            ترشيحات لتطبيقات عملية وموثوقة بروابطها الرسمية فقط.
          </p>

          {categories.length > 0 ? (
            <div className="mt-5 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelectedCategory('')}
                aria-pressed={!selectedCategory}
                className={`px-4 py-2 rounded-[99px] text-xs font-bold cursor-pointer ${
                  !selectedCategory ? 'btn-jade' : 'btn-glossy text-[#232D3C]'
                }`}
              >
                الكل
              </button>
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat === selectedCategory ? '' : cat)}
                  aria-pressed={cat === selectedCategory}
                  className={`px-4 py-2 rounded-[99px] text-xs font-bold cursor-pointer ${
                    cat === selectedCategory ? 'btn-jade' : 'btn-glossy text-[#232D3C]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          ) : null}
        </header>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3].map((n) => (
              <div key={n} className="clay-surface rounded-[30px] p-6 h-52 animate-pulse" />
            ))}
          </div>
        ) : visibleApps.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {visibleApps.map((app) => {
              const safeUrl = safeExternalHref(app.officialUrl);
              return (
                <article
                  key={app.id}
                  className="clay-surface clay-interactive rounded-[30px] p-5 flex flex-col gap-4"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="clay-well w-14 h-14 rounded-[18px] overflow-hidden shrink-0">
                      <SmartImage
                        src={app.iconUrl || FALLBACK_APP_IMAGE}
                        alt={`أيقونة ${app.name}`}
                        fallbackSrc={FALLBACK_APP_IMAGE}
                        className="w-full h-full"
                      />
                    </div>
                    <div className="min-w-0">
                      <h2 className="text-lg font-bold text-[#232D3C] truncate">{app.name}</h2>
                      <p className="text-xs text-[#67758B]">
                        {app.category}
                        <span aria-hidden="true" className="mx-1.5">·</span>
                        <span>
                          {app.platform === 'Both'
                            ? 'Android وiOS'
                            : app.platform}
                        </span>
                      </p>
                    </div>
                  </div>
                  <p className="text-sm text-[#232D3C]/85 leading-relaxed flex-1">
                    {app.description}
                  </p>
                  {safeUrl ? (
                    <a
                      href={safeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-glossy px-4 py-2.5 text-xs font-bold inline-flex items-center justify-center gap-1.5 self-start"
                    >
                      <span>الموقع الرسمي</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  ) : null}
                </article>
              );
            })}
          </div>
        ) : (
          <div className="clay-surface rounded-[32px] p-10 text-center">
            <p className="text-lg font-bold text-[#232D3C] mb-2">لا توجد تطبيقات منشورة بعد</p>
            <p className="text-sm text-[#67758B]">
              تُضاف التطبيقات وتُعتمد من لوحة الإدارة لتظهر هنا.
            </p>
          </div>
        )}
      </div>
    </>
  );
}
