import { useState } from 'react';
import { saveSettings } from '../../lib/firestoreService';
import type { SiteSettings } from '../../types';

interface Props {
  settings: SiteSettings;
  onChanged: () => Promise<void>;
  onNotify: (msg: string) => void;
}

export function AdminSettingsTab({ settings, onChanged, onNotify }: Props) {
  const [contactEmail, setContactEmail] = useState(settings.contactEmail);
  const [gaMeasurementId, setGaMeasurementId] = useState(settings.gaMeasurementId);
  const [searchConsoleCode, setSearchConsoleCode] = useState(settings.searchConsoleCode);
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveSettings({
        exchangeRate: settings.exchangeRate,
        contactEmail,
        gaMeasurementId,
        searchConsoleCode,
        rateChanged: false,
      });
      await onChanged();
      onNotify('تم حفظ الإعدادات بنجاح.');
    } catch (error) {
      onNotify(error instanceof Error ? error.message : 'تعذر حفظ الإعدادات.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="clay-surface rounded-[32px] p-6 sm:p-8 space-y-5 max-w-2xl">
      <h3 className="text-xl font-bold text-[#232D3C]">إعدادات الموقع والتحليلات</h3>

      <label className="space-y-1.5 block">
        <span className="text-xs font-bold text-[#67758B]">البريد الإلكتروني لصفحة «اتصل بنا»</span>
        <input
          type="email"
          dir="ltr"
          required
          value={contactEmail}
          onChange={(e) => setContactEmail(e.target.value)}
          className="w-full clay-well rounded-[16px] px-4 py-2.5 text-sm font-latin"
        />
      </label>

      <label className="space-y-1.5 block">
        <span className="text-xs font-bold text-[#67758B]">
          معرّف Google Analytics 4 (اختياري — مثال: G-XXXXXXXXXX)
        </span>
        <input
          type="text"
          dir="ltr"
          value={gaMeasurementId}
          onChange={(e) => setGaMeasurementId(e.target.value)}
          placeholder="G-XXXXXXXXXX"
          className="w-full clay-well rounded-[16px] px-4 py-2.5 text-sm font-latin"
        />
      </label>

      <label className="space-y-1.5 block">
        <span className="text-xs font-bold text-[#67758B]">
          رمز التحقق في Google Search Console (اختياري)
        </span>
        <input
          type="text"
          dir="ltr"
          value={searchConsoleCode}
          onChange={(e) => setSearchConsoleCode(e.target.value)}
          placeholder="content value only"
          className="w-full clay-well rounded-[16px] px-4 py-2.5 text-sm font-latin"
        />
      </label>

      <button
        type="submit"
        disabled={saving}
        className="btn-jade px-7 py-3 text-sm font-bold cursor-pointer disabled:opacity-50"
      >
        {saving ? 'جارٍ الحفظ...' : 'حفظ الإعدادات'}
      </button>
    </form>
  );
}
