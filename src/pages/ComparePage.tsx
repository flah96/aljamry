import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Trash2, X } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { SmartImage } from '../components/SmartImage';
import { useCatalog } from '../context/CatalogContext';
import { useCompare } from '../context/CompareContext';
import { FALLBACK_PHONE_IMAGE, SPEC_LABELS } from '../lib/constants';
import { computePhoneSdgPrice, formatSdg } from '../lib/format';

export function ComparePage() {
  const { phones, settings, getBrandById } = useCatalog();
  const { compareIds, addCompare, removeCompare, clearCompare } = useCompare();
  const [onlyDiff, setOnlyDiff] = useState(false);

  const selectedPhones = useMemo(
    () =>
      compareIds
        .map((id) => phones.find((p) => p.id === id))
        .filter((p): p is NonNullable<typeof p> => Boolean(p))
        .slice(0, 3),
    [compareIds, phones],
  );

  const availablePhones = useMemo(
    () => phones.filter((p) => !compareIds.includes(p.id)),
    [phones, compareIds],
  );

  const displayedSpecs = useMemo(() => {
    if (!onlyDiff || selectedPhones.length < 2) return SPEC_LABELS;
    return SPEC_LABELS.filter(({ key }) => {
      const vals = selectedPhones.map((p) => (p.specs[key] || '').trim().toLowerCase());
      return new Set(vals).size > 1;
    });
  }, [onlyDiff, selectedPhones]);

  return (
    <>
      <SeoHead
        title="مقارنة الهواتف (حتى 3 أجهزة)"
        description="قارن مواصفات حتى 3 هواتف جنباً إلى جنب مع السعر التقريبي بالجنيه السوداني وإبراز الفروقات."
      />

      <div className="sudnoya-container py-8 sm:py-10 space-y-6">
        <header className="clay-surface rounded-[34px] p-6 sm:p-9 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <nav aria-label="مسار التنقل" className="text-xs text-[#67758B] mb-2 flex items-center gap-2">
              <Link to="/" className="hover:text-[#232D3C]">الرئيسية</Link>
              <span aria-hidden="true">/</span>
              <span className="text-[#232D3C] font-medium">المقارنة</span>
            </nav>
            <h1 className="text-3xl sm:text-4xl font-light text-[#232D3C]">
              مقارنة <span className="font-bold">الهواتف</span>
            </h1>
            <p className="text-sm text-[#67758B] mt-2">
              اختر حتى 3 هواتف معتمدة لمقارنة المواصفات والأسعار التقريبية جنباً إلى جنب.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {selectedPhones.length >= 2 ? (
              <button
                type="button"
                onClick={() => setOnlyDiff((v) => !v)}
                aria-pressed={onlyDiff}
                className={`px-4 py-2.5 rounded-[99px] text-xs sm:text-sm font-bold cursor-pointer ${
                  onlyDiff ? 'btn-jade' : 'btn-glossy text-[#232D3C]'
                }`}
              >
                {onlyDiff ? 'عرض كل المواصفات' : 'إظهار الفروقات فقط'}
              </button>
            ) : null}
            {selectedPhones.length > 0 ? (
              <button
                type="button"
                onClick={clearCompare}
                className="btn-glossy px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#B45345] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                مسح القائمة
              </button>
            ) : null}
          </div>
        </header>

        {/* Slot Picker */}
        <section className="clay-surface rounded-[34px] p-5 sm:p-7">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
            {[0, 1, 2].map((slot) => {
              const phone = selectedPhones[slot];
              if (phone) {
                const brand = getBrandById(phone.brandId);
                const sdg = computePhoneSdgPrice(phone, settings.exchangeRate);
                return (
                  <div
                    key={phone.id}
                    className="clay-well rounded-[26px] p-4 flex flex-col gap-3 relative"
                  >
                    <button
                      type="button"
                      onClick={() => removeCompare(phone.id)}
                      aria-label={`إزالة ${phone.name}`}
                      className="absolute top-3 left-3 w-9 h-9 rounded-full btn-glossy flex items-center justify-center text-[#232D3C] cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                    <div className="rounded-[18px] overflow-hidden aspect-[4/3] bg-[#E8EDF7]">
                      <SmartImage
                        src={phone.images[0] || FALLBACK_PHONE_IMAGE}
                        alt={phone.imageAlt || phone.name}
                        className="w-full h-full"
                      />
                    </div>
                    <div>
                      <p className="text-xs text-[#67758B]">{brand?.nameAr || ''}</p>
                      <Link
                        to={`/phones/${phone.slug}`}
                        className="font-bold text-[#232D3C] hover:text-[#2A7A62] font-latin text-base"
                      >
                        {phone.name}
                      </Link>
                      <p className="text-sm font-bold text-[#2A7A62] tabular-nums mt-1">
                        {formatSdg(sdg)}
                      </p>
                    </div>
                  </div>
                );
              }

              return (
                <div
                  key={slot}
                  className="clay-well rounded-[26px] p-5 flex flex-col items-center justify-center gap-3 min-h-[210px] text-center"
                >
                  <Plus className="w-6 h-6 text-[#67758B]" />
                  <p className="text-sm font-semibold text-[#232D3C]">خانة مقارنة #{slot + 1}</p>
                  {availablePhones.length > 0 ? (
                    <select
                      aria-label={`اختر هاتفاً للخانة ${slot + 1}`}
                      defaultValue=""
                      onChange={(e) => {
                        if (e.target.value) addCompare(e.target.value);
                      }}
                      className="w-full rounded-[99px] bg-[#F3F6FD] px-4 py-2.5 text-sm text-[#232D3C] border border-[#232D3C]/10 cursor-pointer"
                    >
                      <option value="">اختر هاتفاً...</option>
                      {availablePhones.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <span className="text-xs text-[#67758B]">
                      {phones.length === 0 ? 'لا توجد هواتف معتمدة بعد.' : 'تم اختيار جميع الهواتف المتاحة.'}
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          {/* Comparison Table */}
          {selectedPhones.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-right border-separate border-spacing-2">
                <thead>
                  <tr>
                    <th className="w-40 p-3 text-xs font-semibold text-[#67758B]">المواصفة</th>
                    {selectedPhones.map((p) => (
                      <th
                        key={p.id}
                        className="p-3 text-sm font-bold text-[#232D3C] font-latin text-right"
                      >
                        {p.name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="clay-well rounded-[16px] p-3 text-xs font-semibold text-[#67758B]">
                      السعر التقريبي
                    </td>
                    {selectedPhones.map((p) => (
                      <td
                        key={p.id}
                        className="clay-well rounded-[16px] p-3 text-sm font-bold text-[#2A7A62] tabular-nums"
                      >
                        {formatSdg(computePhoneSdgPrice(p, settings.exchangeRate))}
                      </td>
                    ))}
                  </tr>
                  {displayedSpecs.map(({ key, label }) => (
                    <tr key={key}>
                      <td className="clay-well rounded-[16px] p-3 text-xs font-semibold text-[#67758B]">
                        {label}
                      </td>
                      {selectedPhones.map((p) => (
                        <td
                          key={p.id}
                          className="clay-well rounded-[16px] p-3 text-sm text-[#232D3C] tabular-nums leading-snug"
                        >
                          {p.specs[key] || 'غير محدد'}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-center text-sm text-[#67758B] py-4">
              أضف هاتفين أو ثلاثة أعلاه لعرض جدول المقارنة التفصيلي.
            </p>
          )}
        </section>
      </div>
    </>
  );
}
