import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BatteryCharging, Camera, Gamepad2, Smartphone } from 'lucide-react';
import { PhoneCard } from '../components/PhoneCard';
import { SeoHead } from '../components/SeoHead';
import { useCatalog } from '../context/CatalogContext';
import { USAGE_DESCRIPTIONS, USAGE_LABELS } from '../lib/constants';
import { computePhoneSdgPrice, formatNumber, formatSdg } from '../lib/format';
import type { UsageTag } from '../types';

const USAGE_OPTIONS: { id: UsageTag; icon: typeof Camera }[] = [
  { id: 'camera', icon: Camera },
  { id: 'gaming', icon: Gamepad2 },
  { id: 'battery', icon: BatteryCharging },
  { id: 'daily', icon: Smartphone },
];

export function RecommendPage() {
  const { phones, settings } = useCatalog();
  const [selectedUsage, setSelectedUsage] = useState<UsageTag>('daily');
  const [budgetUnit, setBudgetUnit] = useState<'sdg' | 'usd'>(
    settings.exchangeRate ? 'sdg' : 'usd',
  );
  const [budgetValue, setBudgetValue] = useState<string>('');

  const numericBudget = useMemo(() => {
    const cleaned = Number(budgetValue.replace(/,/g, '').trim());
    return Number.isFinite(cleaned) && cleaned > 0 ? cleaned : null;
  }, [budgetValue]);

  const maxSdgBudget = useMemo(() => {
    if (numericBudget === null) return null;
    if (budgetUnit === 'sdg') return numericBudget;
    if (settings.exchangeRate && settings.exchangeRate > 0) {
      return numericBudget * settings.exchangeRate;
    }
    return null;
  }, [numericBudget, budgetUnit, settings.exchangeRate]);

  const recommendations = useMemo(() => {
    return phones
      .map((phone) => {
        const sdg = computePhoneSdgPrice(phone, settings.exchangeRate);
        const matchesUsage = phone.usageTags.includes(selectedUsage);

        let fitsBudget = true;
        if (numericBudget !== null) {
          if (budgetUnit === 'usd') {
            if (phone.usdPrice !== null && phone.usdPrice > 0) {
              fitsBudget = phone.usdPrice <= numericBudget;
            } else if (maxSdgBudget !== null && sdg !== null) {
              fitsBudget = sdg <= maxSdgBudget;
            } else {
              fitsBudget = false;
            }
          } else {
            fitsBudget = sdg !== null && sdg <= numericBudget;
          }
        }

        const score = (matchesUsage ? 10 : 0) + (fitsBudget ? 5 : -10) + (phone.isFeatured ? 2 : 0);
        return { phone, sdg, matchesUsage, fitsBudget, score };
      })
      .filter((item) => item.fitsBudget && (item.matchesUsage || phones.length <= 6))
      .sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score;
        return (b.sdg ?? 0) - (a.sdg ?? 0);
      });
  }, [phones, settings.exchangeRate, selectedUsage, numericBudget, budgetUnit, maxSdgBudget]);

  return (
    <>
      <SeoHead
        title="رشّح لي هاتفاً حسب الميزانية والاستخدام"
        description="حدد ميزانيتك التقريبية وأولوية استخدامك (كاميرا، ألعاب، بطارية، يومي) لتظهر لك أنسب الهواتف المعتمدة في سدنويا."
      />

      <div className="sudnoya-container py-8 sm:py-10 space-y-8">
        <header className="clay-surface rounded-[36px] p-6 sm:p-10">
          <nav aria-label="مسار التنقل" className="text-xs text-[#67758B] mb-3 flex items-center gap-2">
            <Link to="/" className="hover:text-[#232D3C]">الرئيسية</Link>
            <span aria-hidden="true">/</span>
            <span className="text-[#232D3C] font-medium">رشّح لي هاتفاً</span>
          </nav>
          <h1 className="text-3xl sm:text-4xl font-light text-[#232D3C] mb-2">
            رشّح لي <span className="font-bold text-[#2A7A62]">هاتفاً</span>
          </h1>
          <p className="text-sm sm:text-base text-[#67758B] max-w-2xl leading-relaxed">
            أدخل الحد الأقصى لميزانيتك واختر أولويتك الأساسية لنرتّب لك الخيارات المعتمدة الأقرب
            لاحتياجك.
          </p>

          <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Usage Selector */}
            <div className="lg:col-span-7 space-y-3">
              <p className="text-sm font-bold text-[#232D3C]">1. ما الاستخدام الأهم بالنسبة لك؟</p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {USAGE_OPTIONS.map(({ id, icon: Icon }) => {
                  const active = selectedUsage === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setSelectedUsage(id)}
                      aria-pressed={active}
                      className={`rounded-[24px] p-4 flex flex-col items-center justify-center gap-2 text-center cursor-pointer min-h-[96px] ${
                        active ? 'btn-jade' : 'btn-glossy text-[#232D3C]'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                      <span className="text-sm font-bold">{USAGE_LABELS[id]}</span>
                    </button>
                  );
                })}
              </div>
              <p className="text-xs text-[#67758B]">{USAGE_DESCRIPTIONS[selectedUsage]}</p>
            </div>

            {/* Budget Input */}
            <div className="lg:col-span-5 space-y-3">
              <p className="text-sm font-bold text-[#232D3C]">2. الحد الأقصى للميزانية (اختياري)</p>
              <div className="clay-well rounded-[24px] p-4 space-y-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setBudgetUnit('sdg')}
                    aria-pressed={budgetUnit === 'sdg'}
                    className={`flex-1 py-2 rounded-[99px] text-xs font-bold cursor-pointer ${
                      budgetUnit === 'sdg' ? 'btn-jade' : 'bg-[#F3F6FD] text-[#67758B]'
                    }`}
                  >
                    بالجنيه السوداني
                  </button>
                  <button
                    type="button"
                    onClick={() => setBudgetUnit('usd')}
                    aria-pressed={budgetUnit === 'usd'}
                    className={`flex-1 py-2 rounded-[99px] text-xs font-bold cursor-pointer ${
                      budgetUnit === 'usd' ? 'btn-jade' : 'bg-[#F3F6FD] text-[#67758B]'
                    }`}
                  >
                    بالدولار الأمريكي
                  </button>
                </div>

                <div>
                  <label htmlFor="budget-input" className="sr-only">
                    الحد الأقصى للميزانية
                  </label>
                  <input
                    id="budget-input"
                    type="number"
                    min="0"
                    inputMode="numeric"
                    value={budgetValue}
                    onChange={(e) => setBudgetValue(e.target.value)}
                    placeholder={
                      budgetUnit === 'sdg' ? 'مثال: 1500000' : 'مثال: 350'
                    }
                    className="w-full rounded-[99px] bg-[#F3F6FD] px-4 py-3 text-base font-bold text-[#232D3C] tabular-nums border border-[#232D3C]/10 focus:outline-none"
                  />
                </div>

                {numericBudget !== null && budgetUnit === 'usd' && settings.exchangeRate ? (
                  <p className="text-xs text-[#2A7A62] tabular-nums">
                    يعادل تقريباً {formatSdg(numericBudget * settings.exchangeRate)} (بسعر صرف{' '}
                    {formatNumber(settings.exchangeRate)}).
                  </p>
                ) : null}
              </div>
            </div>
          </div>
        </header>

        {/* Recommendations */}
        <section aria-live="polite" className="space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-light text-[#232D3C]">
              الترشيحات <span className="font-bold">المناسبة</span>{' '}
              <span className="text-sm font-normal text-[#67758B] tabular-nums">
                ({recommendations.length})
              </span>
            </h2>
            {budgetValue ? (
              <button
                type="button"
                onClick={() => setBudgetValue('')}
                className="text-xs font-semibold text-[#2A7A62] hover:underline cursor-pointer"
              >
                إزالة حد الميزانية
              </button>
            ) : null}
          </div>

          {recommendations.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {recommendations.map(({ phone }) => (
                <PhoneCard key={phone.id} phone={phone} />
              ))}
            </div>
          ) : (
            <div className="clay-surface rounded-[32px] p-10 text-center">
              <p className="text-lg font-bold text-[#232D3C] mb-2">
                {phones.length === 0
                  ? 'لا توجد هواتف معتمدة للترشيح حالياً'
                  : 'لم نجد هاتفاً ضمن هذه الميزانية والاستخدام'}
              </p>
              <p className="text-sm text-[#67758B] max-w-md mx-auto">
                {phones.length === 0
                  ? 'ستظهر الترشيحات تلقائياً بمجرد اعتماد الهواتف وإدخال أسعارها ومواصفاتها من لوحة الإدارة.'
                  : 'جرّب رفع الميزانية أو اختيار نوع استخدام آخر للاطلاع على خيارات أوسع.'}
              </p>
            </div>
          )}
        </section>
      </div>
    </>
  );
}
