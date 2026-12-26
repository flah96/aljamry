import { useCallback, useEffect, useState } from 'react';
import { Database, LogOut, ShieldCheck } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { useAuth } from '../context/AuthContext';
import { useCatalog } from '../context/CatalogContext';
import { ADMIN_EMAIL } from '../lib/firebase';
import {
  defaultSettings,
  fetchAllAppsAdmin,
  fetchAllArticlesAdmin,
  fetchAllPhonesAdmin,
  fetchBrands,
  fetchPublicSettings,
  seedInitialCatalog,
} from '../lib/firestoreService';
import type { AppEntry, Article, Brand, Phone, SiteSettings } from '../types';
import { AdminAppsTab } from './admin/AdminAppsTab';
import { AdminArticlesTab } from './admin/AdminArticlesTab';
import { AdminBrandsTab } from './admin/AdminBrandsTab';
import { AdminPhonesTab } from './admin/AdminPhonesTab';
import { AdminPricingTab } from './admin/AdminPricingTab';
import { AdminSettingsTab } from './admin/AdminSettingsTab';

type AdminTab = 'phones' | 'pricing' | 'brands' | 'articles' | 'apps' | 'settings';

const TABS: { id: AdminTab; label: string }[] = [
  { id: 'phones', label: 'الهواتف' },
  { id: 'pricing', label: 'الأسعار والصرف' },
  { id: 'brands', label: 'الشركات' },
  { id: 'articles', label: 'المقالات والمراجعات' },
  { id: 'apps', label: 'التطبيقات' },
  { id: 'settings', label: 'الإعدادات' },
];

export function AdminPage() {
  const { user, authReady, isAdmin, authError, signInAdmin, signOutAdmin } = useAuth();
  const { refreshPublicCatalog } = useCatalog();

  const [tab, setTab] = useState<AdminTab>('phones');
  const [settings, setSettings] = useState<SiteSettings>(defaultSettings());
  const [brands, setBrands] = useState<Brand[]>([]);
  const [phones, setPhones] = useState<Phone[]>([]);
  const [articles, setArticles] = useState<Article[]>([]);
  const [apps, setApps] = useState<AppEntry[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [notice, setNotice] = useState('');

  const notify = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice((curr) => (curr === msg ? '' : curr)), 5000);
  };

  const loadAdminData = useCallback(async () => {
    if (!isAdmin) return;
    setLoadingData(true);
    try {
      const [s, b, p, a, ap] = await Promise.all([
        fetchPublicSettings(),
        fetchBrands(),
        fetchAllPhonesAdmin(),
        fetchAllArticlesAdmin(),
        fetchAllAppsAdmin(),
      ]);
      setSettings(s);
      setBrands(b);
      setPhones(
        p.sort((x, y) => {
          const orderDiff = x.featuredOrder - y.featuredOrder;
          if (orderDiff !== 0) return orderDiff;
          return x.name.localeCompare(y.name);
        }),
      );
      setArticles(a);
      setApps(ap);
      await refreshPublicCatalog();
    } catch (error) {
      notify(error instanceof Error ? error.message : 'تعذر تحميل بيانات الإدارة.');
    } finally {
      setLoadingData(false);
    }
  }, [isAdmin, refreshPublicCatalog]);

  useEffect(() => {
    if (authReady && isAdmin) {
      void loadAdminData();
    }
  }, [authReady, isAdmin, loadAdminData]);

  const handleSeed = async () => {
    setSeeding(true);
    try {
      const res = await seedInitialCatalog();
      await loadAdminData();
      notify(
        `تم تجهيز القائمة الأولية: ${res.brandsAdded} شركة جديدة و${res.phonesAdded} هاتف مسودة (دون أي مواصفات أو أسعار مخترعة).`,
      );
    } catch (error) {
      notify(error instanceof Error ? error.message : 'تعذر تجهيز القائمة الأولية.');
    } finally {
      setSeeding(false);
    }
  };

  return (
    <>
      <SeoHead
        title="لوحة الإدارة — سدنويا"
        description="لوحة إدارة محتوى سدنويا."
        noIndex
      />

      <div className="sudnoya-container py-8 sm:py-10 space-y-6">
        {!authReady ? (
          <div className="clay-surface rounded-[34px] p-10 text-center text-[#67758B]">
            جارٍ التحقق من الجلسة...
          </div>
        ) : !isAdmin ? (
          <div className="clay-surface rounded-[36px] p-8 sm:p-12 max-w-lg mx-auto text-center space-y-5">
            <div className="clay-well w-16 h-16 rounded-full mx-auto flex items-center justify-center text-[#2A7A62]">
              <ShieldCheck className="w-8 h-8" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#232D3C]">إدارة سدنويا</h1>
            <p className="text-sm text-[#67758B] leading-relaxed">
              الدخول متاح حصرياً عبر حساب Google المصرّح به (
              <span className="font-latin text-[#232D3C] font-semibold" dir="ltr">
                {ADMIN_EMAIL}
              </span>
              ) والمحمي بقواعد أمان Firestore.
            </p>
            {authError ? (
              <p role="alert" className="clay-well rounded-[18px] px-4 py-3 text-sm text-[#B45345] font-medium">
                {authError}
              </p>
            ) : null}
            <button
              type="button"
              onClick={() => void signInAdmin()}
              className="btn-jade px-8 py-3.5 text-sm font-bold cursor-pointer inline-flex items-center justify-center"
            >
              تسجيل الدخول بحساب Google
            </button>
          </div>
        ) : (
          <>
            {/* Admin Header */}
            <header className="clay-surface rounded-[34px] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-[#232D3C]">
                  لوحة إدارة سدنويا
                </h1>
                <p className="text-xs sm:text-sm text-[#67758B] mt-1 font-latin" dir="ltr">
                  {user?.email}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {phones.length < 20 || brands.length < 7 ? (
                  <button
                    type="button"
                    onClick={() => void handleSeed()}
                    disabled={seeding}
                    className="btn-jade px-5 py-2.5 text-sm font-bold inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    <Database className="w-4 h-4" />
                    <span>
                      {seeding
                        ? 'جارٍ التجهيز...'
                        : 'تجهيز 7 شركات و20 مسودة هاتف'}
                    </span>
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() => void signOutAdmin()}
                  className="btn-glossy px-4 py-2.5 text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  خروج
                </button>
              </div>
            </header>

            {notice ? (
              <div
                role="status"
                aria-live="polite"
                className="clay-well rounded-[22px] px-5 py-3.5 text-sm font-semibold text-[#2A7A62]"
              >
                {notice}
              </div>
            ) : null}

            {/* Summary KPIs */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
              <div className="clay-soft rounded-[24px] p-4">
                <p className="text-xs text-[#67758B]">الهواتف المنشورة</p>
                <p className="text-2xl font-bold text-[#2A7A62] tabular-nums mt-1">
                  {phones.filter((p) => p.status === 'published').length}
                </p>
              </div>
              <div className="clay-soft rounded-[24px] p-4">
                <p className="text-xs text-[#67758B]">المسودات</p>
                <p className="text-2xl font-bold text-[#232D3C] tabular-nums mt-1">
                  {phones.filter((p) => p.status === 'draft').length}
                </p>
              </div>
              <div className="clay-soft rounded-[24px] p-4">
                <p className="text-xs text-[#67758B]">الشركات</p>
                <p className="text-2xl font-bold text-[#232D3C] tabular-nums mt-1">
                  {brands.length}
                </p>
              </div>
              <div className="clay-soft rounded-[24px] p-4">
                <p className="text-xs text-[#67758B]">المقالات والمراجعات</p>
                <p className="text-2xl font-bold text-[#232D3C] tabular-nums mt-1">
                  {articles.length}
                </p>
              </div>
            </div>

            {/* Tabs */}
            <nav aria-label="أقسام الإدارة" className="flex flex-wrap gap-2">
              {TABS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  aria-pressed={tab === t.id}
                  className={`px-5 py-2.5 rounded-[99px] text-sm font-bold cursor-pointer whitespace-nowrap ${
                    tab === t.id ? 'btn-jade' : 'btn-glossy text-[#232D3C]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </nav>

            {loadingData ? (
              <div className="clay-surface rounded-[30px] p-10 text-center text-sm text-[#67758B]">
                جارٍ تحميل بيانات لوحة الإدارة...
              </div>
            ) : tab === 'phones' ? (
              <AdminPhonesTab
                phones={phones}
                brands={brands}
                exchangeRate={settings.exchangeRate}
                onChanged={loadAdminData}
                onNotify={notify}
              />
            ) : tab === 'pricing' ? (
              <AdminPricingTab
                phones={phones}
                settings={settings}
                onChanged={loadAdminData}
                onNotify={notify}
              />
            ) : tab === 'brands' ? (
              <AdminBrandsTab brands={brands} onChanged={loadAdminData} onNotify={notify} />
            ) : tab === 'articles' ? (
              <AdminArticlesTab
                articles={articles}
                phones={phones}
                onChanged={loadAdminData}
                onNotify={notify}
              />
            ) : tab === 'apps' ? (
              <AdminAppsTab apps={apps} onChanged={loadAdminData} onNotify={notify} />
            ) : (
              <AdminSettingsTab settings={settings} onChanged={loadAdminData} onNotify={notify} />
            )}
          </>
        )}
      </div>
    </>
  );
}
