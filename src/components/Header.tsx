import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useCompare } from '../context/CompareContext';

const NAV_LINKS = [
  { to: '/brands', label: 'التصنيفات' },
  { to: '/compare', label: 'المقارنة' },
  { to: '/reviews', label: 'المراجعات' },
  { to: '/apps', label: 'التطبيقات' },
  { to: '/articles', label: 'المقالات' },
];

export function Header() {
  const location = useLocation();
  const { compareIds } = useCompare();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  return (
    <>
      <header className="sticky top-0 z-40 pt-3 pb-2 px-3 sm:px-6 pointer-events-none">
        <div
          className={`pointer-events-auto max-w-[1180px] mx-auto rounded-[99px] px-4 sm:px-6 h-[60px] flex items-center justify-between gap-4 sm:gap-8 transition-all duration-300 ${
            scrolled ? 'clay-glass clay-glass-scrolled' : 'clay-glass'
          }`}
        >
          {/* Zone 1: Brand wordmark on the right (RTL start) */}
          <Link
            to="/"
            className="text-xl font-bold text-[#232D3C] whitespace-nowrap shrink-0 flex items-center gap-2 focus-visible:rounded-full"
            aria-label="سدنويا — الرئيسية"
          >
            <span>سدنويا</span>
          </Link>

          {/* Zone 2: Clean single-line navigation links */}
          <nav
            aria-label="التنقل الرئيسي"
            className="hidden md:flex items-center gap-6 text-[15px] font-medium text-[#67758B]"
          >
            {NAV_LINKS.map((item) => {
              const active =
                location.pathname === item.to ||
                (item.to !== '/' && location.pathname.startsWith(item.to));
              const isCompare = item.to === '/compare' && compareIds.length > 0;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  aria-current={active ? 'page' : undefined}
                  className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                    active
                      ? 'text-[#232D3C] border-[#2A7A62] font-semibold'
                      : 'border-transparent hover:text-[#232D3C] hover:border-[#7CCFB0]'
                  }`}
                >
                  {item.label}
                  {isCompare ? (
                    <span className="mr-1.5 text-xs text-[#2A7A62] tabular-nums font-bold">
                      ({compareIds.length})
                    </span>
                  ) : null}
                </Link>
              );
            })}
          </nav>

          {/* Zone 3: Single primary action (desktop) + mobile menu toggle */}
          <div className="flex items-center gap-2 shrink-0">
            <Link
              to="/recommend"
              className="hidden md:inline-flex items-center justify-center btn-jade px-5 py-2 text-sm font-bold whitespace-nowrap shrink-0"
            >
              رشّح لي هاتفاً
            </Link>
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="فتح القائمة"
              aria-expanded={menuOpen}
              aria-controls="mobile-nav-drawer"
              className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-full btn-glossy text-[#232D3C] cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Side Drawer with backdrop dismiss */}
      {menuOpen ? (
        <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true" aria-label="قائمة التنقل">
          <div
            className="absolute inset-0 bg-[#232D3C]/40 backdrop-blur-xs"
            onClick={() => setMenuOpen(false)}
            aria-hidden="true"
          />
          <aside
            id="mobile-nav-drawer"
            className="absolute top-0 right-0 bottom-0 w-[82vw] max-w-[320px] clay-soft p-6 flex flex-col gap-6 overflow-y-auto shadow-2xl"
          >
            <div className="flex items-center justify-between pb-4 border-b border-[#232D3C]/10">
              <span className="text-2xl font-bold text-[#232D3C]">سدنويا</span>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="إغلاق القائمة"
                className="w-11 h-11 rounded-full btn-glossy flex items-center justify-center text-[#232D3C] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav aria-label="تنقل الجوال" className="flex flex-col gap-2">
              <Link
                to="/"
                className={`px-4 py-3 rounded-[20px] text-base font-medium transition-colors ${
                  location.pathname === '/'
                    ? 'clay-well text-[#232D3C] font-bold'
                    : 'text-[#67758B] hover:text-[#232D3C]'
                }`}
              >
                الرئيسية
              </Link>
              {NAV_LINKS.map((item) => {
                const active = location.pathname.startsWith(item.to);
                const isCompare = item.to === '/compare' && compareIds.length > 0;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`px-4 py-3 rounded-[20px] text-base font-medium flex items-center justify-between transition-colors ${
                      active
                        ? 'clay-well text-[#232D3C] font-bold'
                        : 'text-[#67758B] hover:text-[#232D3C]'
                    }`}
                  >
                    <span>{item.label}</span>
                    {isCompare ? (
                      <span className="text-sm font-bold text-[#2A7A62] tabular-nums">
                        {compareIds.length}/3
                      </span>
                    ) : null}
                  </Link>
                );
              })}
            </nav>

            <div className="pt-2 border-t border-[#232D3C]/10 flex flex-col gap-2 text-sm text-[#67758B]">
              <Link to="/about" className="px-4 py-2.5 hover:text-[#232D3C]">
                من نحن
              </Link>
              <Link to="/contact" className="px-4 py-2.5 hover:text-[#232D3C]">
                اتصل بنا
              </Link>
              <Link to="/privacy" className="px-4 py-2.5 hover:text-[#232D3C]">
                سياسة الخصوصية
              </Link>
            </div>

            <div className="mt-auto pt-4">
              <Link
                to="/recommend"
                className="w-full btn-jade py-3.5 px-5 font-bold text-center inline-flex items-center justify-center"
              >
                رشّح لي هاتفاً
              </Link>
            </div>
          </aside>
        </div>
      ) : null}
    </>
  );
}
