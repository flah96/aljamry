import { useState } from 'react';
import { Eye, History, Pencil, Plus, Trash2, X } from 'lucide-react';
import { SmartImage } from '../../components/SmartImage';
import { EMPTY_SPECS, FALLBACK_PHONE_IMAGE, SPEC_LABELS, USAGE_LABELS } from '../../lib/constants';
import { deletePhone, fetchPriceHistory, savePhone } from '../../lib/firestoreService';
import {
  computePhoneSdgPrice,
  formatArabicDate,
  formatNumber,
  formatSdg,
  formatUsd,
  parseCsvLines,
  sanitizeId,
  slugifyLatin,
} from '../../lib/format';
import type { Brand, Phone, PriceHistoryEntry, PriceSource, UsageTag } from '../../types';

interface Props {
  phones: Phone[];
  brands: Brand[];
  exchangeRate: number | null;
  onChanged: () => Promise<void>;
  onNotify: (msg: string) => void;
}

interface PhoneDraftForm {
  id: string;
  slug: string;
  brandId: string;
  name: string;
  modelCode: string;
  status: 'draft' | 'published';
  isFeatured: boolean;
  featuredOrder: string;
  usageTags: UsageTag[];
  releaseYear: string;
  imagesText: string;
  imageAlt: string;
  priceSource: PriceSource;
  usdPrice: string;
  manualSdgPrice: string;
  summary: string;
  specs: Record<string, string>;
  prosText: string;
  consText: string;
  alternativePhoneIds: string[];
  priceNote: string;
}

function emptyForm(defaultBrandId: string): PhoneDraftForm {
  return {
    id: '',
    slug: '',
    brandId: defaultBrandId,
    name: '',
    modelCode: '',
    status: 'draft',
    isFeatured: false,
    featuredOrder: '0',
    usageTags: [],
    releaseYear: '',
    imagesText: '',
    imageAlt: '',
    priceSource: 'none',
    usdPrice: '',
    manualSdgPrice: '',
    summary: '',
    specs: { ...EMPTY_SPECS },
    prosText: '',
    consText: '',
    alternativePhoneIds: [],
    priceNote: '',
  };
}

function phoneToForm(p: Phone): PhoneDraftForm {
  return {
    id: p.id,
    slug: p.slug,
    brandId: p.brandId,
    name: p.name,
    modelCode: p.modelCode,
    status: p.status,
    isFeatured: p.isFeatured,
    featuredOrder: String(p.featuredOrder),
    usageTags: [...p.usageTags],
    releaseYear: p.releaseYear ? String(p.releaseYear) : '',
    imagesText: p.images.join('\n'),
    imageAlt: p.imageAlt,
    priceSource: p.priceSource,
    usdPrice: p.usdPrice !== null ? String(p.usdPrice) : '',
    manualSdgPrice: p.manualSdgPrice !== null ? String(p.manualSdgPrice) : '',
    summary: p.summary,
    specs: { ...p.specs },
    prosText: p.pros.join('\n'),
    consText: p.cons.join('\n'),
    alternativePhoneIds: [...p.alternativePhoneIds],
    priceNote: '',
  };
}

export function AdminPhonesTab({ phones, brands, exchangeRate, onChanged, onNotify }: Props) {
  const [filterStatus, setFilterStatus] = useState<'all' | 'draft' | 'published'>('all');
  const [editing, setEditing] = useState<PhoneDraftForm | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [saving, setSaving] = useState(false);
  const [historyPhone, setHistoryPhone] = useState<Phone | null>(null);
  const [historyEntries, setHistoryEntries] = useState<PriceHistoryEntry[]>([]);
  const [originalPriceKey, setOriginalPriceKey] = useState('');

  const visiblePhones = phones.filter((p) =>
    filterStatus === 'all' ? true : p.status === filterStatus,
  );

  const openNew = () => {
    setIsNew(true);
    setEditing(emptyForm(brands[0]?.id || ''));
    setOriginalPriceKey('');
  };

  const openEdit = (p: Phone) => {
    setIsNew(false);
    setEditing(phoneToForm(p));
    setOriginalPriceKey(`${p.priceSource}|${p.usdPrice ?? ''}|${p.manualSdgPrice ?? ''}`);
  };

  const toggleUsage = (tag: UsageTag) => {
    if (!editing) return;
    const exists = editing.usageTags.includes(tag);
    setEditing({
      ...editing,
      usageTags: exists
        ? editing.usageTags.filter((t) => t !== tag)
        : [...editing.usageTags, tag].slice(0, 5),
    });
  };

  const toggleAlt = (altId: string) => {
    if (!editing) return;
    const exists = editing.alternativePhoneIds.includes(altId);
    setEditing({
      ...editing,
      alternativePhoneIds: exists
        ? editing.alternativePhoneIds.filter((id) => id !== altId)
        : [...editing.alternativePhoneIds, altId].slice(0, 6),
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (!editing.name.trim() || !editing.brandId) {
      onNotify('يرجى إدخال اسم الهاتف واختيار الشركة.');
      return;
    }

    const id = isNew ? sanitizeId(editing.id || editing.slug || editing.name) : editing.id;
    const slug = slugifyLatin(editing.slug || editing.name);
    const usdPrice = editing.usdPrice.trim() ? Number(editing.usdPrice) : null;
    const manualSdgPrice = editing.manualSdgPrice.trim() ? Number(editing.manualSdgPrice) : null;
    const newPriceKey = `${editing.priceSource}|${usdPrice ?? ''}|${manualSdgPrice ?? ''}`;
    const shouldLogHistory =
      editing.priceSource !== 'none' && (isNew || newPriceKey !== originalPriceKey || Boolean(editing.priceNote.trim()));

    setSaving(true);
    try {
      await savePhone(
        {
          id,
          slug,
          brandId: editing.brandId,
          name: editing.name,
          modelCode: editing.modelCode,
          status: editing.status,
          isFeatured: editing.isFeatured,
          featuredOrder: Number(editing.featuredOrder) || 0,
          usageTags: editing.usageTags,
          releaseYear: editing.releaseYear.trim() ? Number(editing.releaseYear) : null,
          images: parseCsvLines(editing.imagesText, 6, 500),
          imageAlt: editing.imageAlt || editing.name,
          usdPrice: Number.isFinite(usdPrice as number) ? usdPrice : null,
          manualSdgPrice: Number.isFinite(manualSdgPrice as number) ? manualSdgPrice : null,
          priceSource: editing.priceSource,
          summary: editing.summary,
          specs: {
            display: editing.specs.display || '',
            processor: editing.specs.processor || '',
            ram: editing.specs.ram || '',
            storage: editing.specs.storage || '',
            rearCamera: editing.specs.rearCamera || '',
            frontCamera: editing.specs.frontCamera || '',
            battery: editing.specs.battery || '',
            charging: editing.specs.charging || '',
            os: editing.specs.os || '',
            network: editing.specs.network || '',
            weight: editing.specs.weight || '',
            dimensions: editing.specs.dimensions || '',
            protection: editing.specs.protection || '',
            audio: editing.specs.audio || '',
            connectivity: editing.specs.connectivity || '',
          },
          pros: parseCsvLines(editing.prosText, 10, 200),
          cons: parseCsvLines(editing.consText, 10, 200),
          alternativePhoneIds: editing.alternativePhoneIds,
        },
        isNew,
        {
          recordPriceHistory: shouldLogHistory,
          exchangeRate,
          note: editing.priceNote.trim() || (isNew ? 'إضافة السعر الأولي' : 'تعديل السعر من الإدارة'),
        },
      );
      setEditing(null);
      await onChanged();
      onNotify(isNew ? 'تمت إضافة الهاتف بنجاح.' : 'تم تحديث بيانات الهاتف بنجاح.');
    } catch (error) {
      onNotify(error instanceof Error ? error.message : 'تعذر حفظ الهاتف.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (p: Phone) => {
    if (!window.confirm(`حذف الهاتف "${p.name}" نهائياً؟`)) return;
    try {
      await deletePhone(p.id);
      await onChanged();
      onNotify('تم حذف الهاتف.');
    } catch {
      onNotify('تعذر حذف الهاتف.');
    }
  };

  const openHistory = async (p: Phone) => {
    setHistoryPhone(p);
    setHistoryEntries([]);
    try {
      const entries = await fetchPriceHistory(p.id);
      setHistoryEntries(entries);
    } catch {
      onNotify('تعذر جلب سجل الأسعار.');
    }
  };

  const previewUsd = editing?.usdPrice.trim() ? Number(editing.usdPrice) : null;
  const previewManual = editing?.manualSdgPrice.trim() ? Number(editing.manualSdgPrice) : null;
  const previewSdg = editing
    ? computePhoneSdgPrice(
        {
          priceSource: editing.priceSource,
          usdPrice: Number.isFinite(previewUsd as number) ? previewUsd : null,
          manualSdgPrice: Number.isFinite(previewManual as number) ? previewManual : null,
        },
        exchangeRate,
      )
    : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {(['all', 'draft', 'published'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setFilterStatus(st)}
              className={`px-4 py-2 rounded-[99px] text-xs font-bold cursor-pointer ${
                filterStatus === st ? 'btn-jade' : 'btn-glossy text-[#232D3C]'
              }`}
            >
              {st === 'all'
                ? `الكل (${phones.length})`
                : st === 'draft'
                  ? `مسودة (${phones.filter((p) => p.status === 'draft').length})`
                  : `منشور (${phones.filter((p) => p.status === 'published').length})`}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={openNew}
          disabled={brands.length === 0}
          className="btn-jade px-5 py-2.5 text-sm font-bold inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
        >
          <Plus className="w-4 h-4" />
          إضافة هاتف
        </button>
      </div>

      {/* Form Modal Panel */}
      {editing ? (
        <form
          onSubmit={handleSave}
          className="clay-surface rounded-[34px] p-5 sm:p-8 space-y-6"
        >
          <div className="flex items-center justify-between pb-3 border-b border-[#232D3C]/10">
            <h3 className="text-xl font-bold text-[#232D3C]">
              {isNew ? 'إضافة هاتف جديد' : `تعديل: ${editing.name}`}
            </h3>
            <button
              type="button"
              onClick={() => setEditing(null)}
              aria-label="إغلاق النموذج"
              className="w-10 h-10 rounded-full btn-glossy flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <label className="space-y-1.5">
              <span className="text-xs font-bold text-[#67758B]">اسم الهاتف *</span>
              <input
                type="text"
                required
                value={editing.name}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                className="w-full clay-well rounded-[16px] px-4 py-2.5 text-sm text-[#232D3C] font-latin"
              />
            </label>

            <label className="space-y-1.5">
              <span className="text-xs font-bold text-[#67758B]">الرابط اللطيف (slug)</span>
              <input
                type="text"
                value={editing.slug}
                onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                placeholder="samsung-galaxy-s25-ultra"
                dir="ltr"
                className="w-full clay-well rounded-[16px] px-4 py-2.5 text-sm text-[#232D3C] font-latin"
              />
            </label>

            <label className="space-y-1.5">
              <span className="text-xs font-bold text-[#67758B]">الشركة *</span>
              <select
                required
                value={editing.brandId}
                onChange={(e) => setEditing({ ...editing, brandId: e.target.value })}
                className="w-full clay-well rounded-[16px] px-4 py-2.5 text-sm text-[#232D3C]"
              >
                {brands.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.nameAr} ({b.name})
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1.5">
              <span className="text-xs font-bold text-[#67758B]">رمز الموديل</span>
              <input
                type="text"
                value={editing.modelCode}
                onChange={(e) => setEditing({ ...editing, modelCode: e.target.value })}
                dir="ltr"
                className="w-full clay-well rounded-[16px] px-4 py-2.5 text-sm text-[#232D3C] font-latin"
              />
            </label>

            <label className="space-y-1.5">
              <span className="text-xs font-bold text-[#67758B]">سنة الإصدار</span>
              <input
                type="number"
                min="2015"
                max="2040"
                value={editing.releaseYear}
                onChange={(e) => setEditing({ ...editing, releaseYear: e.target.value })}
                className="w-full clay-well rounded-[16px] px-4 py-2.5 text-sm text-[#232D3C] tabular-nums"
              />
            </label>

            <label className="space-y-1.5">
              <span className="text-xs font-bold text-[#67758B]">الحالة</span>
              <select
                value={editing.status}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    status: e.target.value === 'published' ? 'published' : 'draft',
                  })
                }
                className="w-full clay-well rounded-[16px] px-4 py-2.5 text-sm font-bold text-[#232D3C]"
              >
                <option value="draft">مسودة (مخفي عن الزوار)</option>
                <option value="published">منشور (ظاهر للزوار)</option>
              </select>
            </label>
          </div>

          {/* Featured ordering & Usage tags */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="clay-well rounded-[22px] p-4 space-y-3">
              <label className="flex items-center gap-2.5 text-sm font-bold text-[#232D3C] cursor-pointer">
                <input
                  type="checkbox"
                  checked={editing.isFeatured}
                  onChange={(e) => setEditing({ ...editing, isFeatured: e.target.checked })}
                  className="w-4 h-4 accent-[#2A7A62]"
                />
                <span>إظهار في قسم «الأكثر طلباً»</span>
              </label>
              <label className="flex items-center gap-3">
                <span className="text-xs text-[#67758B] shrink-0">ترتيب العرض اليدوي</span>
                <input
                  type="number"
                  min="0"
                  max="10000"
                  value={editing.featuredOrder}
                  onChange={(e) => setEditing({ ...editing, featuredOrder: e.target.value })}
                  className="w-28 rounded-[12px] bg-[#F3F6FD] px-3 py-1.5 text-sm text-[#232D3C] tabular-nums"
                />
              </label>
            </div>

            <div className="clay-well rounded-[22px] p-4 space-y-2.5">
              <span className="text-xs font-bold text-[#67758B] block">تصنيف الاستخدام</span>
              <div className="flex flex-wrap gap-2">
                {(['camera', 'gaming', 'battery', 'daily'] as UsageTag[]).map((tag) => {
                  const active = editing.usageTags.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => toggleUsage(tag)}
                      className={`px-3.5 py-1.5 rounded-[99px] text-xs font-bold cursor-pointer ${
                        active ? 'btn-jade' : 'bg-[#F3F6FD] text-[#67758B]'
                      }`}
                    >
                      {USAGE_LABELS[tag]}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Pricing Box */}
          <div className="clay-soft rounded-[26px] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-base font-bold text-[#232D3C]">التسعير بالجنيه السوداني</h4>
              <span className="text-sm font-bold text-[#2A7A62] tabular-nums">
                معاينة السعر المعروض: {formatSdg(previewSdg)}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <label className="space-y-1">
                <span className="text-xs text-[#67758B]">مصدر السعر</span>
                <select
                  value={editing.priceSource}
                  onChange={(e) =>
                    setEditing({ ...editing, priceSource: e.target.value as PriceSource })
                  }
                  className="w-full clay-well rounded-[14px] px-3 py-2 text-sm text-[#232D3C]"
                >
                  <option value="none">غير محدد</option>
                  <option value="auto">محسوب (دولار × سعر الصرف)</option>
                  <option value="manual">إدخال يدوي بالجنيه</option>
                </select>
              </label>

              <label className="space-y-1">
                <span className="text-xs text-[#67758B]">السعر بالدولار ($)</span>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={editing.usdPrice}
                  onChange={(e) => setEditing({ ...editing, usdPrice: e.target.value })}
                  className="w-full clay-well rounded-[14px] px-3 py-2 text-sm text-[#232D3C] tabular-nums"
                />
              </label>

              <label className="space-y-1">
                <span className="text-xs text-[#67758B]">سعر يدوي بالجنيه (SDG)</span>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={editing.manualSdgPrice}
                  onChange={(e) => setEditing({ ...editing, manualSdgPrice: e.target.value })}
                  className="w-full clay-well rounded-[14px] px-3 py-2 text-sm text-[#232D3C] tabular-nums"
                />
              </label>

              <label className="space-y-1">
                <span className="text-xs text-[#67758B]">ملاحظة سجل السعر</span>
                <input
                  type="text"
                  value={editing.priceNote}
                  onChange={(e) => setEditing({ ...editing, priceNote: e.target.value })}
                  placeholder="مثال: تحديث السوق"
                  className="w-full clay-well rounded-[14px] px-3 py-2 text-sm text-[#232D3C]"
                />
              </label>
            </div>
          </div>

          {/* Images */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
            <div className="md:col-span-8 space-y-3">
              <label className="space-y-1 block">
                <span className="text-xs font-bold text-[#67758B]">
                  روابط الصور (https:// فقط — رابط واحد في كل سطر، حتى 6 صور)
                </span>
                <textarea
                  rows={3}
                  dir="ltr"
                  value={editing.imagesText}
                  onChange={(e) => setEditing({ ...editing, imagesText: e.target.value })}
                  placeholder="https://i.ibb.co/..."
                  className="w-full clay-well rounded-[18px] p-3.5 text-sm font-latin text-[#232D3C]"
                />
              </label>
              <label className="space-y-1 block">
                <span className="text-xs font-bold text-[#67758B]">وصف الصورة (alt)</span>
                <input
                  type="text"
                  value={editing.imageAlt}
                  onChange={(e) => setEditing({ ...editing, imageAlt: e.target.value })}
                  className="w-full clay-well rounded-[14px] px-4 py-2 text-sm text-[#232D3C]"
                />
              </label>
            </div>
            <div className="md:col-span-4 clay-well rounded-[20px] overflow-hidden aspect-[4/3]">
              <SmartImage
                src={parseCsvLines(editing.imagesText, 1, 500)[0] || FALLBACK_PHONE_IMAGE}
                alt="معاينة صورة الهاتف"
                className="w-full h-full"
              />
            </div>
          </div>

          {/* Summary */}
          <label className="space-y-1.5 block">
            <span className="text-xs font-bold text-[#67758B]">ملخص قصير عن الهاتف</span>
            <textarea
              rows={3}
              value={editing.summary}
              onChange={(e) => setEditing({ ...editing, summary: e.target.value })}
              className="w-full clay-well rounded-[18px] p-3.5 text-sm text-[#232D3C]"
            />
          </label>

          {/* Full Specs */}
          <div className="space-y-3">
            <h4 className="text-base font-bold text-[#232D3C]">المواصفات الكاملة</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {SPEC_LABELS.map(({ key, label }) => (
                <label key={key} className="space-y-1">
                  <span className="text-xs text-[#67758B]">{label}</span>
                  <input
                    type="text"
                    value={editing.specs[key] || ''}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        specs: { ...editing.specs, [key]: e.target.value },
                      })
                    }
                    className="w-full clay-well rounded-[14px] px-3 py-2 text-sm text-[#232D3C]"
                  />
                </label>
              ))}
            </div>
          </div>

          {/* Pros & Cons */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="space-y-1">
              <span className="text-xs font-bold text-[#67758B]">المميزات (ميزة في كل سطر)</span>
              <textarea
                rows={4}
                value={editing.prosText}
                onChange={(e) => setEditing({ ...editing, prosText: e.target.value })}
                className="w-full clay-well rounded-[18px] p-3.5 text-sm text-[#232D3C]"
              />
            </label>
            <label className="space-y-1">
              <span className="text-xs font-bold text-[#67758B]">العيوب (عيب في كل سطر)</span>
              <textarea
                rows={4}
                value={editing.consText}
                onChange={(e) => setEditing({ ...editing, consText: e.target.value })}
                className="w-full clay-well rounded-[18px] p-3.5 text-sm text-[#232D3C]"
              />
            </label>
          </div>

          {/* Alternatives */}
          {phones.length > 1 ? (
            <div className="space-y-2">
              <span className="text-xs font-bold text-[#67758B] block">
                البدائل المقترحة (حتى 6 هواتف)
              </span>
              <div className="flex flex-wrap gap-2">
                {phones
                  .filter((p) => p.id !== editing.id)
                  .slice(0, 30)
                  .map((p) => {
                    const selected = editing.alternativePhoneIds.includes(p.id);
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => toggleAlt(p.id)}
                        className={`px-3 py-1.5 rounded-[99px] text-xs font-latin font-medium cursor-pointer ${
                          selected ? 'btn-jade' : 'bg-[#DCE4F3] text-[#232D3C]'
                        }`}
                      >
                        {p.name}
                      </button>
                    );
                  })}
              </div>
            </div>
          ) : null}

          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="btn-jade px-7 py-3 text-sm font-bold cursor-pointer disabled:opacity-50"
            >
              {saving ? 'جارٍ الحفظ...' : 'حفظ الهاتف'}
            </button>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="btn-glossy px-6 py-3 text-sm font-semibold cursor-pointer"
            >
              إلغاء
            </button>
          </div>
        </form>
      ) : null}

      {/* Price History Viewer */}
      {historyPhone ? (
        <div className="clay-surface rounded-[30px] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-[#232D3C]">
              سجل أسعار <span className="font-latin">{historyPhone.name}</span>
            </h3>
            <button
              type="button"
              onClick={() => setHistoryPhone(null)}
              className="w-9 h-9 rounded-full btn-glossy flex items-center justify-center cursor-pointer"
              aria-label="إغلاق السجل"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          {historyEntries.length > 0 ? (
            <div className="space-y-2 text-sm">
              {historyEntries.map((h) => (
                <div
                  key={h.id}
                  className="clay-well rounded-[16px] px-4 py-3 flex flex-wrap items-center justify-between gap-2 tabular-nums"
                >
                  <span className="font-bold text-[#232D3C]">{formatSdg(h.computedSdgPrice)}</span>
                  <span className="text-xs text-[#67758B]">
                    {h.priceSource === 'manual' ? 'يدوي' : h.usdPrice ? formatUsd(h.usdPrice) : '—'}
                    {h.exchangeRate ? ` × ${formatNumber(h.exchangeRate)}` : ''}
                  </span>
                  <span className="text-xs text-[#67758B]">{h.note || '—'}</span>
                  <span className="text-xs text-[#67758B]">{formatArabicDate(h.recordedAt)}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-[#67758B]">لا توجد إدخالات مسجلة لهذا الهاتف بعد.</p>
          )}
        </div>
      ) : null}

      {/* List */}
      <div className="space-y-3">
        {visiblePhones.map((p) => {
          const brand = brands.find((b) => b.id === p.brandId);
          const sdg = computePhoneSdgPrice(p, exchangeRate);
          return (
            <div
              key={p.id}
              className="clay-surface rounded-[26px] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="clay-well w-16 h-12 rounded-[14px] overflow-hidden shrink-0">
                  <SmartImage
                    src={p.images[0] || FALLBACK_PHONE_IMAGE}
                    alt={p.name}
                    className="w-full h-full"
                  />
                </div>
                <div className="min-w-0">
                  <h4 className="font-bold text-[#232D3C] font-latin text-base truncate">
                    {p.name}
                  </h4>
                  <p className="text-xs text-[#67758B] flex flex-wrap items-center gap-2 tabular-nums">
                    <span>{brand?.nameAr || p.brandId}</span>
                    <span aria-hidden="true">·</span>
                    <span className={p.status === 'published' ? 'text-[#2A7A62] font-bold' : ''}>
                      {p.status === 'published' ? 'منشور' : 'مسودة'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{formatSdg(sdg)}</span>
                    {p.isFeatured ? (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#2A7A62]">مميّز #{p.featuredOrder}</span>
                      </>
                    ) : null}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {p.status === 'published' ? (
                  <a
                    href={`/phones/${p.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`معاينة ${p.name}`}
                    className="w-10 h-10 rounded-full btn-glossy flex items-center justify-center text-[#232D3C]"
                  >
                    <Eye className="w-4 h-4" />
                  </a>
                ) : null}
                <button
                  type="button"
                  onClick={() => openHistory(p)}
                  aria-label={`سجل أسعار ${p.name}`}
                  className="w-10 h-10 rounded-full btn-glossy flex items-center justify-center text-[#232D3C] cursor-pointer"
                >
                  <History className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => openEdit(p)}
                  aria-label={`تعديل ${p.name}`}
                  className="w-10 h-10 rounded-full btn-glossy flex items-center justify-center text-[#232D3C] cursor-pointer"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(p)}
                  aria-label={`حذف ${p.name}`}
                  className="w-10 h-10 rounded-full btn-glossy flex items-center justify-center text-[#B45345] cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}

        {visiblePhones.length === 0 ? (
          <div className="clay-soft rounded-[28px] p-8 text-center text-sm text-[#67758B]">
            لا توجد هواتف في هذا العرض.
          </div>
        ) : null}
      </div>
    </div>
  );
}
