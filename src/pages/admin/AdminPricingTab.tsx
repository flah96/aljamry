import { useMemo, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { bulkUpdateExchangeRate } from '../../lib/firestoreService';
import { computePhoneSdgPrice, formatNumber, formatSdg, formatUsd } from '../../lib/format';
import type { Phone, SiteSettings } from '../../types';

interface Props {
  phones: Phone[];
  settings: SiteSettings;
  onChanged: () => Promise<void>;
  onNotify: (msg: string) => void;
}

export function AdminPricingTab({ phones, settings, onChanged, onNotify }: Props) {
  const [rateInput, setRateInput] = useState(
    settings.exchangeRate ? String(settings.exchangeRate) : '',
  );
  const [note, setNote] = useState('');
  const [updating, setUpdating] = useState(false);

  const parsedRate = useMemo(() => {
    const num = Number(rateInput.replace(/,/g, '').trim());
    return Number.isFinite(num) && num > 0 ? num : null;
  }, [rateInput]);

  const autoPhones = useMemo(
    () => phones.filter((p) => p.priceSource === 'auto' && p.usdPrice !== null && p.usdPrice > 0),
    [phones],
  );

  const handleBulkUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!parsedRate) {
      onNotify('يرجى إدخال سعر صرف صالح أكبر من صفر.');
      return;
    }
    setUpdating(true);
    try {
      const count = await bulkUpdateExchangeRate(
        parsedRate,
        phones,
        settings.contactEmail,
        settings.gaMeasurementId,
        settings.searchConsoleCode,
        note.trim(),
      );
      await onChanged();
      setNote('');
      onNotify(`تم تحديث سعر الصرف وتسجيل التاريخ لعدد ${count} هاتف تلقائي.`);
    } catch (error) {
      onNotify(error instanceof Error ? error.message : 'تعذر تنفيذ التحديث الجماعي.');
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleBulkUpdate} className="clay-surface rounded-[32px] p-6 sm:p-8 space-y-5">
        <div>
          <h3 className="text-xl font-bold text-[#232D3C]">تحديث سعر الصرف الجماعي</h3>
          <p className="text-sm text-[#67758B] mt-1">
            يُضرب سعر الصرف في سعر الدولار لكل الهواتف المضبوطة على «محسوب تلقائياً»، ويُسجّل إدخال
            جديد في سجل الأسعار دون المساس بالهواتف المسعّرة يدوياً.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="space-y-1.5">
            <span className="text-xs font-bold text-[#67758B]">
              سعر الصرف الجديد (كم جنيه سوداني مقابل 1 دولار)
            </span>
            <input
              type="number"
              required
              min="1"
              step="any"
              value={rateInput}
              onChange={(e) => setRateInput(e.target.value)}
              placeholder="مثال: 2600"
              className="w-full clay-well rounded-[18px] px-4 py-3 text-lg font-bold text-[#232D3C] tabular-nums"
            />
          </label>
          <label className="space-y-1.5">
            <span className="text-xs font-bold text-[#67758B]">ملاحظة التحديث (اختياري)</span>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="مثال: مراجعة أسبوعية لسعر الصرف"
              className="w-full clay-well rounded-[18px] px-4 py-3 text-sm text-[#232D3C]"
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-[#67758B] tabular-nums">
            سعر الصرف الحالي:{' '}
            {settings.exchangeRate ? `${formatNumber(settings.exchangeRate)} ج.س` : 'غير محدد'}
            <span aria-hidden="true" className="mx-2">·</span>
            عدد الهواتف المتأثرة: {autoPhones.length}
          </span>
          <button
            type="submit"
            disabled={updating || !parsedRate}
            className="btn-jade px-6 py-3 text-sm font-bold inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${updating ? 'animate-spin' : ''}`} />
            <span>{updating ? 'جارٍ التحديث...' : 'اعتماد التحديث الجماعي'}</span>
          </button>
        </div>
      </form>

      <div className="clay-surface rounded-[30px] p-6 space-y-4">
        <h4 className="text-base font-bold text-[#232D3C]">معاينة الأسعار قبل التحديث</h4>
        {autoPhones.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-sm border-separate border-spacing-y-2">
              <thead>
                <tr className="text-xs text-[#67758B]">
                  <th className="px-3 py-1">الهاتف</th>
                  <th className="px-3 py-1">الدولار</th>
                  <th className="px-3 py-1">السعر الحالي</th>
                  <th className="px-3 py-1">بعد التحديث</th>
                </tr>
              </thead>
              <tbody>
                {autoPhones.map((p) => (
                  <tr key={p.id} className="clay-well">
                    <td className="px-3 py-2.5 rounded-r-[14px] font-latin font-semibold">
                      {p.name}
                    </td>
                    <td className="px-3 py-2.5 tabular-nums">{formatUsd(p.usdPrice)}</td>
                    <td className="px-3 py-2.5 tabular-nums text-[#67758B]">
                      {formatSdg(computePhoneSdgPrice(p, settings.exchangeRate))}
                    </td>
                    <td className="px-3 py-2.5 rounded-l-[14px] tabular-nums font-bold text-[#2A7A62]">
                      {parsedRate && p.usdPrice ? formatSdg(p.usdPrice * parsedRate) : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-[#67758B]">
            لا توجد هواتف مضبوطة على التسعير التلقائي (دولار × سعر الصرف) بعد. عدّل الهاتف واختر
            مصدر السعر «محسوب».
          </p>
        )}
      </div>
    </div>
  );
}
