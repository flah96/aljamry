import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { PhoneCard } from '../components/PhoneCard';
import { SeoHead } from '../components/SeoHead';
import { SmartImage } from '../components/SmartImage';
import { useCatalog } from '../context/CatalogContext';
import { PRICE_TIERS, USAGE_LABELS } from '../lib/constants';
import { computePhoneSdgPrice } from '../lib/format';
import { INITIAL_BRANDS } from '../lib/initialCatalog';
import type { UsageTag } from '../types';

export function BrandsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { phones, brands, settings, loading } = useCatalog();

  const selectedBrandSlug = searchParams.get('brand') || '';
  const selectedUsage = (searchParams.get('usage') || '') as UsageTag | '';
  const selectedTierId = searchParams.get('tier') || '';
  const searchQuery = searchParams.get('q') || '';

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

  const activeBrand = displayBrands.find((b) => b.slug === selectedBrandSlug);
  const activeTier = PRICE_TIERS.find((t) => t.id === selectedTierId);

  const updateFilter = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    setSearchParams(next);
  };

  const clearFilters = () => setSearchParams(new URLSearchParams());

  const filteredPhones = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return phones.filter((p) => {
      if (activeBrand && p.brandId !== activeBrand.id) return false;
      if (selectedUsage && !p.usageTags.includes(selectedUsage)) return false;

      if (activeTier) {
        let approxUsd = p.usdPrice;
        if ((approxUsd === null || approxUsd <= 0) && settings.exchangeRate) {
          const sdg = computePhoneSdgPrice(p, settings.exchangeRate);
          if (sdg) approxUsd = sdg / settings.exchangeRate;
        }
        if (approxUsd === null || approxUsd <= 0) return false;
        if (approxUsd < activeTier.minUsd) return false;
        if (activeTier.maxUsd !== null && approxUsd > activeTier.maxUsd) return false;
      }

      if (q) {
        const b = displayBrands.find((br) => br.id === p.brandId);
        const match =
          p.name.toLowerCase().includes(q) ||
          p.modelCode.toLowerCase().includes(q) ||
          b?.name.toLowerCase().includes(q) ||
          b?.nameAr.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [phones, activeBrand, selectedUsage, activeTier, searchQuery, settings.exchangeRate, displayBrands]);

  const hasFilters = Boolean(selectedBrandSlug || selectedUsage || selectedTierId || searchQuery);

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'الرئيسية', item: `${window.location.origin}/` },
      { '@type': 'ListItem', position: 2, name: 'التصنيفات والشركات', item: `${window.location.origin}/brands` },
    ],
  };

  return (
    <>
      <SeoHead
        title={activeBrand ? `هواتف ${activeBrand.nameAr}` : 'تصنيفات الهواتف والشركات'}
        description="تصفح الهواتف حسب الشركة والشركة الأم أو الفئة السعرية أو نوع الاستخدام (كاميرا، ألعاب، بطارية)."
        jsonLd={breadcrumbSchema}
      />

      <div className="sudnoya-container py-8 sm:py-10 space-y-8">
        <header className="clay-surface rounded-[34px] p-6 sm:p-9">
          <nav aria-label="مسار التنقل" className="text-xs text-[#67758B] mb-3 flex items-center gap-2">
            <Link to="/" className="hover:text-[#232D3C]">الرئيسية</Link>
            <span aria-hidden="true">/</span>
            <span className="text-[#232D3C] font-medium">التصنيفات والشركات</span>
          </nav>
          <h1 className="text-3xl sm:text-4xl font-light text-[#232D3C] mb-2">
            تصنيفات <span className="font-bold">الهواتف والشركات</span>
          </h1>
          <p className="text-sm sm:text-base text-[#67758B] max-w-2xl leading-relaxed">
            صفِّ الهواتف حسب الشركة مع عرض شعارها والشركة الأم، أو حسب الميزانية والاستخدام اليومي.
          </p>

          {/* Search & Reset */}
          <div className="mt-6 flex flex-col sm:flex-row gap-3">
            <div className="clay-well rounded-[99px] flex items-center gap-2 px-4 py-2 flex-1">
              <Search className="w-4 h-4 text-[#67758B] shrink-0" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => updateFilter('q', e.target.value)}
                placeholder="ابحث باسم الهاتف أو الموديل..."
                aria-label="ابحث في التصنيفات"
                className="w-full bg-transparent text-sm text-[#232D3C] placeholder:text-[#67758B] focus:outline-none py-1"
              />
            </div>
            {hasFilters ? (
              <button
                type="button"
                onClick={clearFilters}
                className="btn-glossy px-5 py-2.5 text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
                مسح التصفية
              </button>
            ) : null}
          </div>
        </header>

        {/* Brands Grid with Parent Company Logos */}
        <section aria-label="تصفية حسب الشركة">
          <h2 className="text-lg font-bold text-[#232D3C] mb-3">الشركات</h2>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => updateFilter('brand', '')}
              aria-pressed={!selectedBrandSlug}
              className={`rounded-[99px] px-5 py-2.5 text-sm font-semibold cursor-pointer min-h-[44px] ${
                !selectedBrandSlug ? 'btn-jade' : 'btn-glossy text-[#232D3C]'
              }`}
            >
              الكل
            </button>
            {displayBrands.map((b) => {
              const active = selectedBrandSlug === b.slug;
              return (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => updateFilter('brand', active ? '' : b.slug)}
                  aria-pressed={active}
                  className={`rounded-[99px] px-4 py-2 text-sm font-semibold cursor-pointer min-h-[44px] flex items-center gap-2 ${
                    active ? 'btn-jade' : 'btn-glossy text-[#232D3C]'
                  }`}
                >
                  {b.logoUrl ? (
                    <SmartImage
                      src={b.logoUrl}
                      alt={b.name}
                      className="w-5 h-5 rounded-full"
                      objectFit="contain"
                    />
                  ) : null}
                  <span className="font-display-latin">{b.name}</span>
                  {b.parentLogoUrl ? (
                    <SmartImage
                      src={b.parentLogoUrl}
                      alt={b.parentCompanyName}
                      className="w-4 h-4 rounded-full opacity-75"
                      objectFit="contain"
                    />
                  ) : null}
                </button>
              );
            })}
          </div>

          {activeBrand ? (
            <div className="mt-4 clay-soft rounded-[26px] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                {activeBrand.logoUrl ? (
                  <SmartImage
                    src={activeBrand.logoUrl}
                    alt={`شعار ${activeBrand.name}`}
                    className="w-12 h-12 rounded-2xl clay-well p-1.5"
                    objectFit="contain"
                  />
                ) : null}
                <div>
                  <h3 className="text-lg font-bold text-[#232D3C]">
                    {activeBrand.nameAr}{' '}
                    <span className="font-display-latin font-normal text-[#67758B] text-base">
                      ({activeBrand.name})
                    </span>
                  </h3>
                  {activeBrand.parentCompanyName ? (
                    <p className="text-xs text-[#67758B] flex items-center gap-2 mt-0.5">
                      <span>الشركة الأم: {activeBrand.parentCompanyName}</span>
                      {activeBrand.parentLogoUrl ? (
                        <SmartImage
                          src={activeBrand.parentLogoUrl}
                          alt={activeBrand.parentCompanyName}
                          className="w-4 h-4 rounded-sm"
                          objectFit="contain"
                        />
                      ) : null}
                    </p>
                  ) : null}
                </div>
              </div>
              {activeBrand.description ? (
                <p className="text-sm text-[#67758B] max-w-md">{activeBrand.description}</p>
              ) : null}
            </div>
          ) : null}
        </section>

        {/* Usage & Price Filter Controls */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="clay-soft rounded-[28px] p-5">
            <h2 className="text-sm font-bold text-[#232D3C] mb-3">حسب الاستخدام</h2>
            <div className="flex flex-wrap gap-2">
              {(['camera', 'gaming', 'battery', 'daily'] as UsageTag[]).map((tag) => {
                const active = selectedUsage === tag;
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => updateFilter('usage', active ? '' : tag)}
                    aria-pressed={active}
                    className={`rounded-[99px] px-4 py-2 text-xs sm:text-sm font-semibold cursor-pointer min-h-[40px] ${
                      active ? 'btn-jade' : 'btn-glossy text-[#232D3C]'
                    }`}
                  >
                    {USAGE_LABELS[tag]}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="clay-soft rounded-[28px] p-5">
            <h2 className="text-sm font-bold text-[#232D3C] mb-3">حسب الفئة السعرية</h2>
            <div className="flex flex-wrap gap-2">
              {PRICE_TIERS.map((tier) => {
                const active = selectedTierId === tier.id;
                return (
                  <button
                    key={tier.id}
                    type="button"
                    onClick={() => updateFilter('tier', active ? '' : tier.id)}
                    aria-pressed={active}
                    className={`rounded-[99px] px-4 py-2 text-xs sm:text-sm font-semibold cursor-pointer min-h-[40px] ${
                      active ? 'btn-jade' : 'btn-glossy text-[#232D3C]'
                    }`}
                  >
                    {tier.label}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Results */}
        <section aria-live="polite">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-[#232D3C]">
              النتائج{' '}
              <span className="text-sm font-normal text-[#67758B] tabular-nums">
                ({filteredPhones.length})
              </span>
            </h2>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {[1, 2, 3].map((n) => (
                <div key={n} className="clay-surface rounded-[30px] p-5 h-[300px] animate-pulse" />
              ))}
            </div>
          ) : filteredPhones.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredPhones.map((phone) => (
                <PhoneCard key={phone.id} phone={phone} />
              ))}
            </div>
          ) : (
            <div className="clay-surface rounded-[30px] p-10 text-center">
              <p className="text-lg font-bold text-[#232D3C] mb-2">لا توجد نتائج مطابقة حالياً</p>
              <p className="text-sm text-[#67758B] max-w-md mx-auto">
                قد تكون الهواتف في هذا التصنيف قيد المراجعة كمسودات، أو جرّب إزالة بعض عوامل التصفية.
              </p>
            </div>
          )}
        </section>
      </div>
    </>
  );
}
