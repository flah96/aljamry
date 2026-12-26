import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Check, History, Scale, ThumbsDown, ThumbsUp } from 'lucide-react';
import { PhoneCard } from '../components/PhoneCard';
import { SeoHead } from '../components/SeoHead';
import { SmartImage } from '../components/SmartImage';
import { useCatalog } from '../context/CatalogContext';
import { useCompare } from '../context/CompareContext';
import { FALLBACK_PHONE_IMAGE, SPEC_LABELS, USAGE_LABELS } from '../lib/constants';
import { fetchPriceHistory } from '../lib/firestoreService';
import {
  computePhoneSdgPrice,
  formatArabicDate,
  formatNumber,
  formatSdg,
  formatUsd,
} from '../lib/format';
import type { PriceHistoryEntry } from '../types';

export function PhoneDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { phones, settings, loading, getPhoneBySlug, getBrandById, getPhoneById } = useCatalog();
  const { isInCompare, toggleCompare } = useCompare();

  const phone = slug ? getPhoneBySlug(slug) : undefined;
  const brand = phone ? getBrandById(phone.brandId) : undefined;

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [priceHistory, setPriceHistory] = useState<PriceHistoryEntry[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  useEffect(() => {
    setActiveImageIdx(0);
  }, [slug]);

  useEffect(() => {
    if (!phone) {
      setPriceHistory([]);
      return;
    }
    let active = true;
    setHistoryLoading(true);
    fetchPriceHistory(phone.id)
      .then((entries) => {
        if (active) setPriceHistory(entries);
      })
      .catch(() => {
        if (active) setPriceHistory([]);
      })
      .finally(() => {
        if (active) setHistoryLoading(false);
      });
    return () => {
      active = false;
    };
  }, [phone]);

  const alternatives = useMemo(() => {
    if (!phone) return [];
    const manualAlts = phone.alternativePhoneIds
      .map((id) => getPhoneById(id))
      .filter((p): p is NonNullable<typeof p> => Boolean(p && p.id !== phone.id));
    if (manualAlts.length > 0) return manualAlts.slice(0, 3);
    return phones
      .filter(
        (p) =>
          p.id !== phone.id &&
          (p.brandId === phone.brandId ||
            p.usageTags.some((tag) => phone.usageTags.includes(tag))),
      )
      .slice(0, 3);
  }, [phone, phones, getPhoneById]);

  if (loading) {
    return (
      <div className="sudnoya-container py-12">
        <div className="clay-surface rounded-[36px] p-8 h-[480px] animate-pulse" />
      </div>
    );
  }

  if (!phone) {
    return (
      <>
        <SeoHead
          title="الهاتف غير موجود"
          description="الصفحة المطلوبة غير متوفرة أو لا يزال الهاتف قيد المراجعة."
          noIndex
        />
        <div className="sudnoya-container py-16">
          <div className="clay-surface rounded-[34px] p-10 text-center max-w-xl mx-auto">
            <h1 className="text-2xl font-bold text-[#232D3C] mb-3">الهاتف غير متوفر حالياً</h1>
            <p className="text-sm text-[#67758B] mb-6">
              قد يكون الرابط غير صحيح أو لم يُعتمد هذا الهاتف للنشر بعد.
            </p>
            <Link to="/brands" className="btn-jade px-6 py-3 text-sm font-bold inline-flex">
              تصفح التصنيفات
            </Link>
          </div>
        </div>
      </>
    );
  }

  const sdgPrice = computePhoneSdgPrice(phone, settings.exchangeRate);
  const images = phone.images.length > 0 ? phone.images : [FALLBACK_PHONE_IMAGE];
  const currentImage = images[activeImageIdx] || FALLBACK_PHONE_IMAGE;
  const compared = isInCompare(phone.id);

  /* Product Schema strictly WITHOUT offers, price, or selling signals */
  const productSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: phone.name,
    brand: brand ? { '@type': 'Brand', name: brand.name } : undefined,
    model: phone.modelCode || undefined,
    description: phone.summary || `مواصفات هاتف ${phone.name} وسعره التقريبي في السودان.`,
    image: phone.images.length > 0 ? phone.images : undefined,
    category: 'Smartphones',
    url: `${window.location.origin}/phones/${phone.slug}`,
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'الرئيسية', item: `${window.location.origin}/` },
      { '@type': 'ListItem', position: 2, name: brand?.nameAr || 'التصنيفات', item: `${window.location.origin}/brands${brand ? `?brand=${brand.slug}` : ''}` },
      { '@type': 'ListItem', position: 3, name: phone.name, item: `${window.location.origin}/phones/${phone.slug}` },
    ],
  };

  return (
    <>
      <SeoHead
        title={`${phone.name} — المواصفات والسعر التقريبي في السودان`}
        description={
          phone.summary ||
          `تعرّف على مواصفات ${phone.name} الكاملة، المميزات والعيوب، والسعر التقريبي بالجنيه السوداني وتاريخ التحديث.`
        }
        image={phone.images[0] || FALLBACK_PHONE_IMAGE}
        jsonLd={[productSchema, breadcrumbSchema]}
      />

      <div className="sudnoya-container py-8 sm:py-10 space-y-8">
        {/* Main Elevated Clay Showcase */}
        <article className="clay-surface rounded-[36px] p-5 sm:p-8 lg:p-10">
          <nav aria-label="مسار التنقل" className="text-xs text-[#67758B] mb-5 flex flex-wrap items-center gap-2">
            <Link to="/" className="hover:text-[#232D3C]">الرئيسية</Link>
            <span aria-hidden="true">/</span>
            <Link to={brand ? `/brands?brand=${brand.slug}` : '/brands'} className="hover:text-[#232D3C]">
              {brand?.nameAr || 'التصنيفات'}
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-[#232D3C] font-medium font-latin">{phone.name}</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Gallery */}
            <div className="lg:col-span-5 space-y-3">
              <div className="clay-well rounded-[26px] overflow-hidden aspect-[4/3]">
                <SmartImage
                  src={currentImage}
                  alt={phone.imageAlt || phone.name}
                  fallbackSrc={FALLBACK_PHONE_IMAGE}
                  className="w-full h-full"
                  loading="eager"
                />
              </div>
              {images.length > 1 ? (
                <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
                  {images.map((img, idx) => (
                    <button
                      key={`${img}-${idx}`}
                      type="button"
                      onClick={() => setActiveImageIdx(idx)}
                      aria-label={`عرض الصورة رقم ${idx + 1}`}
                      className={`w-20 h-16 shrink-0 rounded-[16px] overflow-hidden cursor-pointer transition-all ${
                        idx === activeImageIdx ? 'ring-2 ring-[#2A7A62]' : 'opacity-70 hover:opacity-100'
                      }`}
                    >
                      <SmartImage
                        src={img}
                        alt={`${phone.name} — ${idx + 1}`}
                        fallbackSrc={FALLBACK_PHONE_IMAGE}
                        className="w-full h-full"
                      />
                    </button>
                  ))}
                </div>
              ) : null}
            </div>

            {/* Overview & Approximate Price */}
            <div className="lg:col-span-7 space-y-5">
              <div className="text-sm text-[#67758B] flex flex-wrap items-center gap-2">
                {brand ? (
                  <Link
                    to={`/brands?brand=${brand.slug}`}
                    className="font-semibold text-[#2A7A62] hover:underline"
                  >
                    {brand.nameAr} ({brand.name})
                  </Link>
                ) : null}
                {phone.modelCode ? (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-latin tabular-nums">{phone.modelCode}</span>
                  </>
                ) : null}
                {phone.releaseYear ? (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{phone.releaseYear}</span>
                  </>
                ) : null}
              </div>

              <h1 className="text-3xl sm:text-4xl font-bold text-[#232D3C] font-latin leading-tight">
                {phone.name}
              </h1>

              {phone.usageTags.length > 0 ? (
                <div className="text-xs text-[#67758B] flex flex-wrap items-center gap-2">
                  <span>مناسب لـ:</span>
                  {phone.usageTags.map((tag, i) => (
                    <span key={tag} className="inline-flex items-center gap-2">
                      {i > 0 ? <span aria-hidden="true">·</span> : null}
                      <Link
                        to={`/brands?usage=${tag}`}
                        className="text-[#232D3C] font-medium hover:text-[#2A7A62]"
                      >
                        {USAGE_LABELS[tag]}
                      </Link>
                    </span>
                  ))}
                </div>
              ) : null}

              {phone.summary ? (
                <p className="text-base text-[#232D3C]/90 leading-relaxed">{phone.summary}</p>
              ) : null}

              {/* Approximate SDG Price Well */}
              <div className="clay-well rounded-[26px] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="text-xs text-[#67758B] block mb-1">
                    السعر التقريبي بالجنيه السوداني (للمعلومة فقط)
                  </span>
                  <div className="text-2xl sm:text-3xl font-bold text-[#232D3C] tabular-nums">
                    {formatSdg(sdgPrice)}
                  </div>
                  <div className="text-xs text-[#67758B] mt-1.5 flex flex-wrap items-center gap-2 tabular-nums">
                    {phone.priceSource === 'auto' && phone.usdPrice ? (
                      <span>
                        محسوب من {formatUsd(phone.usdPrice)}
                        {settings.exchangeRate
                          ? ` × ${formatNumber(settings.exchangeRate)} ج.س`
                          : ' (بانتظار تحديد سعر الصرف)'}
                      </span>
                    ) : phone.priceSource === 'manual' ? (
                      <span>سعر مدخل يدوياً</span>
                    ) : (
                      <span>لم يُضف السعر بعد</span>
                    )}
                    <span aria-hidden="true">·</span>
                    <span>
                      آخر تحديث: {formatArabicDate(phone.priceUpdatedAt || phone.updatedAt)}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => toggleCompare(phone.id)}
                  aria-pressed={compared}
                  className={`px-6 py-3 text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0 ${
                    compared ? 'btn-jade' : 'btn-glossy text-[#232D3C]'
                  }`}
                >
                  {compared ? <Check className="w-4 h-4" /> : <Scale className="w-4 h-4" />}
                  <span>{compared ? 'مضاف للمقارنة' : 'أضف للمقارنة'}</span>
                </button>
              </div>
            </div>
          </div>
        </article>

        {/* Full Specs in Inset Well Cards */}
        <section className="clay-surface rounded-[34px] p-5 sm:p-8" aria-labelledby="specs-heading">
          <h2 id="specs-heading" className="text-2xl font-light text-[#232D3C] mb-5">
            المواصفات <span className="font-bold">الكاملة</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {SPEC_LABELS.map(({ key, label }) => {
              const value = phone.specs[key];
              return (
                <div key={key} className="clay-well rounded-[22px] p-4">
                  <dt className="text-xs text-[#67758B] mb-1">{label}</dt>
                  <dd className="text-sm sm:text-base font-semibold text-[#232D3C] tabular-nums leading-snug">
                    {value || 'غير محدد'}
                  </dd>
                </div>
              );
            })}
          </div>
        </section>

        {/* Pros & Cons */}
        {phone.pros.length > 0 || phone.cons.length > 0 ? (
          <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="clay-surface rounded-[32px] p-6">
              <h2 className="text-xl font-bold text-[#232D3C] mb-4 flex items-center gap-2">
                <ThumbsUp className="w-5 h-5 text-[#2A7A62]" />
                <span>المميزات</span>
              </h2>
              {phone.pros.length > 0 ? (
                <ul className="space-y-2.5 text-sm sm:text-base text-[#232D3C]">
                  {phone.pros.map((item, idx) => (
                    <li key={idx} className="clay-well rounded-[18px] px-4 py-3 leading-relaxed">
                      {item}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-[#67758B]">لم تُضف مميزات بعد.</p>
              )}
            </div>

            <div className="clay-surface rounded-[32px] p-6">
              <h2 className="text-xl font-bold text-[#232D3C] mb-4 flex items-center gap-2">
                <ThumbsDown className="w-5 h-5 text-[#B45345]" />
                <span>العيوب</span>
              </h2>
              {phone.cons.length > 0 ? (
                <ul className="space-y-2.5 text-sm sm:text-base text-[#232D3C]">
                  {phone.cons.map((item, idx) => (
                    <li key={idx} className="clay-well rounded-[18px] px-4 py-3 leading-relaxed">
                      {item}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-[#67758B]">لم تُضف عيوب بعد.</p>
              )}
            </div>
          </section>
        ) : null}

        {/* Price History Log */}
        <section className="clay-surface rounded-[32px] p-5 sm:p-8" aria-labelledby="history-heading">
          <h2 id="history-heading" className="text-xl font-bold text-[#232D3C] mb-4 flex items-center gap-2">
            <History className="w-5 h-5 text-[#2A7A62]" />
            <span>سجل تغيّر السعر التقريبي</span>
          </h2>
          {historyLoading ? (
            <p className="text-sm text-[#67758B]">جارٍ تحميل سجل الأسعار...</p>
          ) : priceHistory.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-right text-sm border-separate border-spacing-y-2">
                <thead>
                  <tr className="text-xs text-[#67758B]">
                    <th className="px-4 py-2 font-medium">التاريخ</th>
                    <th className="px-4 py-2 font-medium">السعر بالجنيه</th>
                    <th className="px-4 py-2 font-medium">المصدر</th>
                    <th className="px-4 py-2 font-medium">سعر الصرف</th>
                    <th className="px-4 py-2 font-medium">ملاحظة</th>
                  </tr>
                </thead>
                <tbody>
                  {priceHistory.map((entry) => (
                    <tr key={entry.id} className="clay-well">
                      <td className="px-4 py-3 rounded-r-[16px] whitespace-nowrap tabular-nums">
                        {formatArabicDate(entry.recordedAt)}
                      </td>
                      <td className="px-4 py-3 font-bold text-[#232D3C] whitespace-nowrap tabular-nums">
                        {formatSdg(entry.computedSdgPrice)}
                      </td>
                      <td className="px-4 py-3 text-[#67758B] whitespace-nowrap">
                        {entry.priceSource === 'manual'
                          ? 'يدوي'
                          : entry.priceSource === 'auto'
                            ? `محسوب (${formatUsd(entry.usdPrice)})`
                            : 'غير محدد'}
                      </td>
                      <td className="px-4 py-3 text-[#67758B] whitespace-nowrap tabular-nums">
                        {entry.exchangeRate ? formatNumber(entry.exchangeRate) : '—'}
                      </td>
                      <td className="px-4 py-3 rounded-l-[16px] text-[#67758B]">
                        {entry.note || '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-sm text-[#67758B]">لا توجد تحديثات مسجلة في سجل الأسعار حتى الآن.</p>
          )}
        </section>

        {/* Alternatives */}
        {alternatives.length > 0 ? (
          <section aria-labelledby="alternatives-heading">
            <h2 id="alternatives-heading" className="text-2xl font-light text-[#232D3C] mb-5">
              بدائل <span className="font-bold">مقترحة</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {alternatives.map((alt) => (
                <PhoneCard key={alt.id} phone={alt} />
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </>
  );
}
