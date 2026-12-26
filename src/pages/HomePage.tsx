import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BatteryCharging,
  Camera,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Gamepad2,
  Search,
  Layers,
  Wallet,
} from 'lucide-react';
import { PhoneCard } from '../components/PhoneCard';
import { Reveal } from '../components/Reveal';
import { SeoHead } from '../components/SeoHead';
import { SmartImage } from '../components/SmartImage';
import { useCatalog } from '../context/CatalogContext';
import { PRICE_TIERS, USAGE_DESCRIPTIONS, USAGE_LABELS } from '../lib/constants';
import { formatUsd } from '../lib/format';
import { INITIAL_BRANDS } from '../lib/initialCatalog';
import type { UsageTag } from '../types';

type CategoryPanelId = 'usage' | 'price' | 'brand';

export function HomePage() {
  const navigate = useNavigate();
  const { phones, brands, settings, loading } = useCatalog();
  const [searchQuery, setSearchQuery] = useState('');
  const [activePanel, setActivePanel] = useState<CategoryPanelId>('usage');
  const [currentIndex, setCurrentIndex] = useState(0);
  const carouselRef = useRef<HTMLDivElement>(null);

  const latestPhones = useMemo(() => phones.slice(0, 20), [phones]);

  const featuredPhones = useMemo(
    () =>
      phones
        .filter((p) => p.isFeatured)
        .sort((a, b) => a.featuredOrder - b.featuredOrder)
        .slice(0, 12),
    [phones],
  );

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return phones
      .filter((p) => {
        const brand = brands.find((b) => b.id === p.brandId);
        return (
          p.name.toLowerCase().includes(q) ||
          p.modelCode.toLowerCase().includes(q) ||
          brand?.name.toLowerCase().includes(q) ||
          brand?.nameAr.toLowerCase().includes(q)
        );
      })
      .slice(0, 6);
  }, [searchQuery, phones, brands]);

  const displayBrands = useMemo(() => {
    if (brands.length > 0) return brands;
    return INITIAL_BRANDS.map((b) => ({
      ...b,
      logoUrl: '',
      parentLogoUrl: '',
      createdAt: null,
      updatedAt: null,
    }));
  }, [brands]);

  useEffect(() => {
    const el = carouselRef.current;
    if (!el || latestPhones.length === 0) return;

    const handleScroll = () => {
      const card = el.querySelector<HTMLElement>('[data-carousel-card="true"]');
      if (!card) return;
      const step = card.offsetWidth + 16;
      const rawIdx = Math.round(Math.abs(el.scrollLeft) / step);
      setCurrentIndex(Math.max(0, Math.min(latestPhones.length - 1, rawIdx)));
    };

    el.addEventListener('scroll', handleScroll, { passive: true });
    return () => el.removeEventListener('scroll', handleScroll);
  }, [latestPhones.length]);

  const scrollCarousel = (direction: 'next' | 'prev') => {
    const el = carouselRef.current;
    if (!el || latestPhones.length === 0) return;
    const card = el.querySelector<HTMLElement>('[data-carousel-card="true"]');
    const step = card ? card.offsetWidth + 16 : 300;
    const nextIdx =
      direction === 'next'
        ? Math.min(latestPhones.length - 1, currentIndex + 1)
        : Math.max(0, currentIndex - 1);
    setCurrentIndex(nextIdx);
    // In RTL containers scrollLeft goes negative in Chromium/Firefox modern engines
    el.scrollTo({ left: -nextIdx * step, behavior: 'smooth' });
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    navigate(q ? `/brands?q=${encodeURIComponent(q)}` : '/brands');
  };

  const usageCards: { tag: UsageTag; icon: typeof Camera }[] = [
    { tag: 'camera', icon: Camera },
    { tag: 'gaming', icon: Gamepad2 },
    { tag: 'battery', icon: BatteryCharging },
  ];

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'سدنويا — Sudnoya',
    url: typeof window !== 'undefined' ? window.location.origin : '',
    description:
      'دليل سوداني لاختيار الهاتف المناسب في السودان مع مقارنة المواصفات والأسعار التقريبية بالجنيه السوداني.',
    inLanguage: 'ar',
  };

  return (
    <>
      <SeoHead
        title="سدنويا — دليل اختيار الهواتف في السودان"
        description="دليل سوداني سريع وخفيف لاختيار الهاتف المناسب في السودان: أحدث الهواتف، مقارنة حتى 3 هواتف، ترشيحات حسب الميزانية والاستخدام، وأسعار تقريبية بالجنيه السوداني."
        jsonLd={jsonLd}
      />

      {/* Hero Section */}
      <section className="sudnoya-container pt-8 sm:pt-12 pb-10 sm:pb-14">
        <div className="clay-surface rounded-[38px] px-5 sm:px-10 md:px-14 py-10 sm:py-14 text-center max-w-4xl mx-auto">
          <h1 className="text-[clamp(2rem,4.8vw,3.4rem)] font-light text-[#232D3C] leading-[1.2] mb-4">
            اختر هاتفك القادم <span className="font-bold text-[#2A7A62]">بوضوح وهدوء</span>
          </h1>
          <p className="text-base sm:text-lg text-[#67758B] max-w-2xl mx-auto leading-relaxed mb-8">
            دليل سوداني سريع وخفيف لمساعدة الزائر في السودان على فهم المواصفات ومقارنة الهواتف
            ومتابعة الأسعار التقريبية بالجنيه السوداني.
          </p>

          {/* Search Well */}
          <form onSubmit={handleSearchSubmit} className="relative max-w-xl mx-auto mb-7">
            <label htmlFor="home-search" className="sr-only">
              ابحث عن هاتف أو شركة
            </label>
            <div className="clay-well rounded-[99px] flex items-center gap-2 pr-4 pl-2 py-1.5">
              <Search className="w-5 h-5 text-[#67758B] shrink-0" aria-hidden="true" />
              <input
                id="home-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ابحث باسم الهاتف أو الشركة مثل Samsung أو Redmi..."
                className="w-full bg-transparent text-[#232D3C] placeholder:text-[#67758B] text-sm sm:text-base py-2 focus:outline-none"
              />
              <button
                type="submit"
                className="btn-glossy px-4 sm:px-5 py-2 text-sm font-semibold shrink-0 cursor-pointer"
              >
                بحث
              </button>
            </div>

            {searchQuery.trim().length > 0 ? (
              <div
                className="mt-3 clay-surface rounded-[26px] p-2 text-right absolute left-0 right-0 z-20"
                role="region"
                aria-label="نتائج البحث السريع"
              >
                {searchResults.length > 0 ? (
                  <ul className="divide-y divide-[#232D3C]/8">
                    {searchResults.map((p) => (
                      <li key={p.id}>
                        <Link
                          to={`/phones/${p.slug}`}
                          className="flex items-center justify-between gap-3 px-4 py-3 rounded-[18px] hover:bg-[#DCE4F3]/50 transition-colors"
                        >
                          <span className="font-semibold text-[#232D3C] font-latin text-sm">
                            {p.name}
                          </span>
                          <span className="text-xs text-[#2A7A62] shrink-0">عرض المواصفات</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="px-4 py-3 text-sm text-[#67758B]">
                    لا توجد هواتف معتمدة مطابقة لعبارة «{searchQuery.trim()}».
                  </p>
                )}
              </div>
            ) : null}
          </form>

          {/* Primary Actions: Solid Jade + Glossy Clay */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5">
            <Link
              to="/recommend"
              className="w-full sm:w-auto btn-jade px-8 py-3.5 text-base font-bold inline-flex items-center justify-center whitespace-nowrap"
            >
              رشّح لي هاتفاً
            </Link>
            <Link
              to="/compare"
              className="w-full sm:w-auto btn-glossy px-8 py-3.5 text-base font-semibold inline-flex items-center justify-center whitespace-nowrap"
            >
              قارن الهواتف
            </Link>
          </div>
        </div>
      </section>

      {/* Latest 20 Phones Horizontal Swipe Carousel */}
      <Reveal>
        <section className="sudnoya-container py-8 sm:py-10" aria-labelledby="latest-heading">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
            <div>
              <h2 id="latest-heading" className="text-2xl sm:text-3xl font-light text-[#232D3C]">
                أحدث <span className="font-bold">الهواتف</span>
              </h2>
              <p className="text-sm text-[#67758B] mt-1">
                اسحب أفقياً أو استخدم الأزرار لاستعراض أحدث 20 هاتفاً معتمداً.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <span
                className="clay-well rounded-full px-3.5 py-1.5 text-sm font-bold text-[#232D3C] tabular-nums"
                aria-live="polite"
              >
                {latestPhones.length > 0
                  ? `${String(currentIndex + 1).padStart(2, '0')} / ${String(latestPhones.length).padStart(2, '0')}`
                  : '00 / 00'}
              </span>
              <button
                type="button"
                onClick={() => scrollCarousel('prev')}
                disabled={latestPhones.length === 0 || currentIndex === 0}
                aria-label="الهاتف السابق"
                className="w-11 h-11 rounded-full btn-glossy flex items-center justify-center text-[#232D3C] disabled:opacity-45 cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => scrollCarousel('next')}
                disabled={latestPhones.length === 0 || currentIndex >= latestPhones.length - 1}
                aria-label="الهاتف التالي"
                className="w-11 h-11 rounded-full btn-glossy flex items-center justify-center text-[#232D3C] disabled:opacity-45 cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="clay-surface rounded-[30px] p-5 h-[320px] animate-pulse">
                  <div className="clay-well rounded-[22px] h-44 mb-4" />
                  <div className="h-4 bg-[#DCE4F3] rounded-full w-1/3 mb-3" />
                  <div className="h-5 bg-[#DCE4F3] rounded-full w-3/4" />
                </div>
              ))}
            </div>
          ) : latestPhones.length > 0 ? (
            <div
              ref={carouselRef}
              className="flex gap-4 overflow-x-auto snap-x snap-mandatory pb-5 pt-2 px-1 no-scrollbar"
              tabIndex={0}
              aria-label="شريط أحدث الهواتف"
            >
              {latestPhones.map((phone) => (
                <div
                  key={phone.id}
                  data-carousel-card="true"
                  className="snap-start shrink-0 w-[84%] sm:w-[46%] lg:w-[29%]"
                >
                  <PhoneCard phone={phone} className="h-full" />
                </div>
              ))}
            </div>
          ) : (
            <div className="clay-surface rounded-[32px] p-8 sm:p-10 text-center">
              <p className="text-lg font-bold text-[#232D3C] mb-2">
                قائمة الهواتف قيد المراجعة والاعتماد
              </p>
              <p className="text-sm text-[#67758B] max-w-lg mx-auto leading-relaxed">
                لا نعرض أي سعر أو مواصفة غير مؤكدة. ستظهر الهواتف هنا فور اعتمادها من الإدارة، ويمكنك
                حالياً تصفح الشركات وأدوات المقارنة والترشيح.
              </p>
            </div>
          )}
        </section>
      </Reveal>

      {/* Most Requested (Admin manually ordered) */}
      <Reveal delayMs={60}>
        <section className="sudnoya-container py-8 sm:py-10" aria-labelledby="featured-heading">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
            <div>
              <h2 id="featured-heading" className="text-2xl sm:text-3xl font-light text-[#232D3C]">
                الأكثر <span className="font-bold">طلباً</span>
              </h2>
              <p className="text-sm text-[#67758B] mt-1">
                اختيارات مرتّبة يدوياً لأكثر الهواتف بحثاً واهتماماً في السودان.
              </p>
            </div>
            <Link
              to="/brands"
              className="text-sm font-bold text-[#2A7A62] hover:underline whitespace-nowrap"
            >
              عرض كل التصنيفات
            </Link>
          </div>

          {featuredPhones.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {featuredPhones.map((phone) => (
                <PhoneCard key={phone.id} phone={phone} />
              ))}
            </div>
          ) : (
            <div className="clay-soft rounded-[30px] p-7 flex flex-col sm:flex-row items-center justify-between gap-4">
              <p className="text-sm text-[#67758B] text-center sm:text-right">
                لم يتم تعيين هواتف في قسم «الأكثر طلباً» بعد. تظهر هنا الأجهزة التي يختارها المشرف
                ويرتبها يدوياً.
              </p>
              <Link
                to="/recommend"
                className="btn-glossy px-5 py-2.5 text-sm font-semibold whitespace-nowrap shrink-0"
              >
                جرّب رشّح لي هاتفاً
              </Link>
            </div>
          )}
        </section>
      </Reveal>

      {/* Categories: Expandable panels on desktop, vertical accordion <= 900px */}
      <Reveal delayMs={100}>
        <section className="sudnoya-container py-8 sm:py-10" aria-labelledby="categories-heading">
          <div className="mb-6">
            <h2 id="categories-heading" className="text-2xl sm:text-3xl font-light text-[#232D3C]">
              تصفّح حسب <span className="font-bold">التصنيف</span>
            </h2>
            <p className="text-sm text-[#67758B] mt-1">
              اختر لوحاً للتوسيع والتصفح حسب الاستخدام أو الفئة السعرية أو الشركة.
            </p>
          </div>

          <div className="flex flex-col min-[901px]:flex-row gap-4">
            {/* Usage Panel */}
            <div
              className={`cat-panel clay-surface rounded-[32px] p-5 sm:p-6 ${
                activePanel === 'usage' ? 'min-[901px]:flex-[2.4]' : 'min-[901px]:flex-[1]'
              }`}
            >
              <button
                type="button"
                onClick={() => setActivePanel('usage')}
                aria-expanded={activePanel === 'usage'}
                className="w-full flex items-center justify-between gap-3 text-right cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <span className="clay-well w-11 h-11 rounded-2xl flex items-center justify-center text-[#2A7A62] shrink-0">
                    <Layers className="w-5 h-5" />
                  </span>
                  <span className="text-lg font-bold text-[#232D3C]">حسب الاستخدام</span>
                </div>
                <ChevronDown
                  className={`w-5 h-5 text-[#67758B] transition-transform min-[901px]:hidden ${
                    activePanel === 'usage' ? 'rotate-180' : ''
                  }`}
                />
              </button>

              <div
                className={`mt-5 ${activePanel === 'usage' ? 'block' : 'hidden min-[901px]:block'}`}
              >
                {activePanel === 'usage' ? (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {usageCards.map(({ tag, icon: Icon }) => (
                      <Link
                        key={tag}
                        to={`/brands?usage=${tag}`}
                        className="clay-well rounded-[22px] p-4 hover:bg-[#EAF0FA] transition-colors flex flex-col gap-2"
                      >
                        <Icon className="w-5 h-5 text-[#2A7A62]" />
                        <span className="font-bold text-[#232D3C]">{USAGE_LABELS[tag]}</span>
                        <span className="text-xs text-[#67758B] leading-relaxed">
                          {USAGE_DESCRIPTIONS[tag]}
                        </span>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-[#67758B]">
                    كاميرا، ألعاب، بطارية — اضغط لتوسيع الخيارات.
                  </p>
                )}
              </div>
            </div>

            {/* Price Panel */}
            <div
              className={`cat-panel clay-surface rounded-[32px] p-5 sm:p-6 ${
                activePanel === 'price' ? 'min-[901px]:flex-[2.4]' : 'min-[901px]:flex-[1]'
              }`}
            >
              <button
                type="button"
                onClick={() => setActivePanel('price')}
                aria-expanded={activePanel === 'price'}
                className="w-full flex items-center justify-between gap-3 text-right cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <span className="clay-well w-11 h-11 rounded-2xl flex items-center justify-center text-[#2A7A62] shrink-0">
                    <Wallet className="w-5 h-5" />
                  </span>
                  <span className="text-lg font-bold text-[#232D3C]">حسب السعر</span>
                </div>
                <ChevronDown
                  className={`w-5 h-5 text-[#67758B] transition-transform min-[901px]:hidden ${
                    activePanel === 'price' ? 'rotate-180' : ''
                  }`}
                />
              </button>

              <div
                className={`mt-5 ${activePanel === 'price' ? 'block' : 'hidden min-[901px]:block'}`}
              >
                {activePanel === 'price' ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {PRICE_TIERS.map((tier) => (
                      <Link
                        key={tier.id}
                        to={`/brands?tier=${tier.id}`}
                        className="clay-well rounded-[22px] p-4 hover:bg-[#EAF0FA] transition-colors flex flex-col gap-1.5"
                      >
                        <span className="font-bold text-[#232D3C]">{tier.label}</span>
                        <span className="text-xs font-semibold text-[#2A7A62] tabular-nums">
                          {tier.maxUsd
                            ? `${formatUsd(tier.minUsd || 1)} – ${formatUsd(tier.maxUsd)}`
                            : `أكثر من ${formatUsd(tier.minUsd)}`}
                        </span>
                        <span className="text-xs text-[#67758B]">{tier.description}</span>
                      </Link>
                    ))}
                    {settings.exchangeRate ? (
                      <p className="sm:col-span-2 text-xs text-[#67758B] tabular-nums pt-1">
                        سعر الصرف المعتمد حالياً للحساب التقريبي:{' '}
                        {new Intl.NumberFormat('en-US').format(settings.exchangeRate)} ج.س / دولار.
                      </p>
                    ) : null}
                  </div>
                ) : (
                  <p className="text-sm text-[#67758B]">
                    اقتصادية، متوسطة، رائدة — اضغط لعرض الفئات.
                  </p>
                )}
              </div>
            </div>

            {/* Brand Panel */}
            <div
              className={`cat-panel clay-surface rounded-[32px] p-5 sm:p-6 ${
                activePanel === 'brand' ? 'min-[901px]:flex-[2.4]' : 'min-[901px]:flex-[1]'
              }`}
            >
              <button
                type="button"
                onClick={() => setActivePanel('brand')}
                aria-expanded={activePanel === 'brand'}
                className="w-full flex items-center justify-between gap-3 text-right cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <span className="clay-well w-11 h-11 rounded-2xl flex items-center justify-center text-[#2A7A62] shrink-0 font-display-latin font-bold text-sm">
                    {displayBrands.length}
                  </span>
                  <span className="text-lg font-bold text-[#232D3C]">حسب الشركة</span>
                </div>
                <ChevronDown
                  className={`w-5 h-5 text-[#67758B] transition-transform min-[901px]:hidden ${
                    activePanel === 'brand' ? 'rotate-180' : ''
                  }`}
                />
              </button>

              <div
                className={`mt-5 ${activePanel === 'brand' ? 'block' : 'hidden min-[901px]:block'}`}
              >
                {activePanel === 'brand' ? (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {displayBrands.map((b) => (
                      <Link
                        key={b.id}
                        to={`/brands?brand=${encodeURIComponent(b.slug)}`}
                        className="clay-well rounded-[20px] p-3 hover:bg-[#EAF0FA] transition-colors flex flex-col gap-1"
                      >
                        <span className="font-bold text-[#232D3C] font-latin text-sm">
                          {b.name}
                        </span>
                        <span className="text-[11px] text-[#67758B] truncate">
                          {b.parentCompanyName || b.nameAr}
                        </span>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-[#67758B]">
                    Samsung وHonor وXiaomi وHuawei وRealme وTecno وInfinix.
                  </p>
                )}
              </div>
            </div>
          </div>
        </section>
      </Reveal>

      {/* Brand Capsule Badges lifting on hover */}
      <Reveal delayMs={120}>
        <section className="sudnoya-container py-8 sm:py-10" aria-labelledby="brands-strip-heading">
          <h2 id="brands-strip-heading" className="text-xl sm:text-2xl font-light text-[#232D3C] mb-5">
            الشركات <span className="font-bold">المدعومة</span>
          </h2>
          <div className="flex flex-wrap items-center gap-3">
            {displayBrands.map((b) => (
              <Link
                key={b.id}
                to={`/brands?brand=${encodeURIComponent(b.slug)}`}
                className="clay-surface clay-badge-lift rounded-[99px] px-5 py-2.5 flex items-center gap-2.5 min-h-[46px]"
              >
                {b.logoUrl ? (
                  <SmartImage
                    src={b.logoUrl}
                    alt={`شعار ${b.name}`}
                    className="w-6 h-6 rounded-full"
                    objectFit="contain"
                  />
                ) : null}
                <span className="font-display-latin font-semibold text-[#232D3C] text-sm whitespace-nowrap">
                  {b.name}
                </span>
                {b.parentLogoUrl ? (
                  <SmartImage
                    src={b.parentLogoUrl}
                    alt={`شعار الشركة الأم ${b.parentCompanyName}`}
                    className="w-4 h-4 rounded-full opacity-75"
                    objectFit="contain"
                  />
                ) : null}
              </Link>
            ))}
          </div>
        </section>
      </Reveal>
    </>
  );
}
