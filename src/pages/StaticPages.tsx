import { Link } from 'react-router-dom';
import { Mail } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { useCatalog } from '../context/CatalogContext';
import { DEFAULT_CONTACT_EMAIL } from '../lib/constants';

export function AboutPage() {
  return (
    <>
      <SeoHead
        title="من نحن"
        description="تعرّف على رسالة سدنويا كدليل سوداني مستقل ومبسط لمساعدة الزوار في السودان على اختيار الهاتف المناسب."
      />
      <div className="sudnoya-container py-8 sm:py-10">
        <article className="clay-surface rounded-[36px] p-6 sm:p-10 max-w-3xl mx-auto space-y-5">
          <nav aria-label="مسار التنقل" className="text-xs text-[#67758B] flex items-center gap-2">
            <Link to="/" className="hover:text-[#232D3C]">الرئيسية</Link>
            <span aria-hidden="true">/</span>
            <span className="text-[#232D3C] font-medium">من نحن</span>
          </nav>
          <h1 className="text-3xl sm:text-4xl font-light text-[#232D3C]">
            عن <span className="font-bold">سدنويا</span>
          </h1>
          <p className="text-base text-[#232D3C]/90 leading-[1.9]">
            «سدنويا» (Sudnoya) دليل معلوماتي عربي خفيف وسريع، أُنشئ لمساعدة المستخدم في السودان على
            قراءة مواصفات الهواتف الذكية بوضوح، ومقارنة الخيارات المتاحة، ومعرفة السعر التقريبي
            بالجنيه السوداني بناءً على سعر الصرف المحدّث.
          </p>
          <div className="clay-well rounded-[26px] p-5 space-y-2.5 text-sm text-[#232D3C] leading-relaxed">
            <h2 className="font-bold text-base">مبادئ النشر في سدنويا</h2>
            <p>• لا نبيع ولا نشتري الهواتف، ولا نعرض وسطاء أو متاجر أو إعلانات مضللة.</p>
            <p>• لا ننشر أي مواصفة أو سعر غير مؤكد؛ كل هاتف يبقى «مسودة» حتى يُراجع ويُعتمد.</p>
            <p>• تصميم خفيف وسريع يعمل بسلاسة على الجوال والإنترنت الضعيف.</p>
          </div>
        </article>
      </div>
    </>
  );
}

export function ContactPage() {
  const { settings } = useCatalog();
  const email = settings.contactEmail || DEFAULT_CONTACT_EMAIL;

  return (
    <>
      <SeoHead
        title="اتصل بنا"
        description="تواصل مع إدارة دليل سدنويا عبر البريد الإلكتروني فقط لأي استفسارات أو تصحيحات للمواصفات."
      />
      <div className="sudnoya-container py-8 sm:py-10">
        <section className="clay-surface rounded-[36px] p-6 sm:p-10 max-w-2xl mx-auto space-y-6">
          <nav aria-label="مسار التنقل" className="text-xs text-[#67758B] flex items-center gap-2">
            <Link to="/" className="hover:text-[#232D3C]">الرئيسية</Link>
            <span aria-hidden="true">/</span>
            <span className="text-[#232D3C] font-medium">اتصل بنا</span>
          </nav>
          <h1 className="text-3xl sm:text-4xl font-light text-[#232D3C]">
            اتصل <span className="font-bold">بنا</span>
          </h1>
          <p className="text-base text-[#67758B] leading-relaxed">
            التواصل مع «سدنويا» متاح عبر البريد الإلكتروني فقط لاستقبال اقتراحات المحتوى أو الإبلاغ
            عن تصحيح في المواصفات والأسعار التقريبية.
          </p>

          <div className="clay-well rounded-[28px] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <span className="w-12 h-12 rounded-2xl clay-soft flex items-center justify-center text-[#2A7A62] shrink-0">
                <Mail className="w-5 h-5" />
              </span>
              <div className="min-w-0">
                <p className="text-xs text-[#67758B]">البريد الإلكتروني الرسمي</p>
                <p className="text-base font-bold text-[#232D3C] font-latin truncate" dir="ltr">
                  {email}
                </p>
              </div>
            </div>
            <a
              href={`mailto:${email}`}
              className="btn-jade px-6 py-3 text-sm font-bold whitespace-nowrap self-start sm:self-auto"
            >
              إرسال رسالة
            </a>
          </div>
        </section>
      </div>
    </>
  );
}

export function PrivacyPage() {
  return (
    <>
      <SeoHead
        title="سياسة الخصوصية"
        description="سياسة الخصوصية الخاصة بدليل سدنويا وكيفية تعاملنا مع البيانات وإحصائيات الاستخدام."
      />
      <div className="sudnoya-container py-8 sm:py-10">
        <article className="clay-surface rounded-[36px] p-6 sm:p-10 max-w-3xl mx-auto space-y-5">
          <nav aria-label="مسار التنقل" className="text-xs text-[#67758B] flex items-center gap-2">
            <Link to="/" className="hover:text-[#232D3C]">الرئيسية</Link>
            <span aria-hidden="true">/</span>
            <span className="text-[#232D3C] font-medium">سياسة الخصوصية</span>
          </nav>
          <h1 className="text-3xl sm:text-4xl font-light text-[#232D3C]">
            سياسة <span className="font-bold">الخصوصية</span>
          </h1>
          <div className="space-y-4 text-sm sm:text-base text-[#232D3C]/90 leading-[1.9]">
            <p>
              لا يتطلب تصفح «سدنويا» إنشاء حساب أو تسجيل دخول للزوار، ولا نجمع أي بيانات شخصية مثل
              الاسم أو رقم الهاتف أو العنوان.
            </p>
            <p>
              يتم حفظ قائمة الهواتف المضافة للمقارنة (حتى 3 أجهزة) محلياً داخل متصفحك فقط لتعمل
              بسرعة دون إرسالها إلى أي خادم خارجي.
            </p>
            <p>
              قد يستخدم الموقع أدوات تحليل الزيارات القياسية مثل Google Analytics (عند تفعيلها من
              قبل الإدارة) لفهم الصفحات الأكثر فائدة وتحسين السرعة وجودة المحتوى.
            </p>
            <p>
              تحتوي بعض الصفحات على روابط خارجية لمواقع الشركات أو التطبيقات الرسمية، وتخضع تلك
              المواقع لسياسات الخصوصية الخاصة بها.
            </p>
          </div>
        </article>
      </div>
    </>
  );
}
