import { Link } from 'react-router-dom';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="sudnoya-container pt-14 pb-10">
      <div className="clay-surface rounded-[40px] sm:rounded-[99px] px-6 sm:px-10 py-6 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-4 text-center sm:text-right">
          <Link to="/" className="text-lg font-bold text-[#232D3C] whitespace-nowrap">
            سدنويا
          </Link>
          <span className="text-xs text-[#67758B] tabular-nums">
            © {year} سدنويا — دليل معلوماتي
          </span>
        </div>

        <nav
          aria-label="روابط سفلية"
          className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-[#67758B]"
        >
          <Link to="/about" className="hover:text-[#232D3C] whitespace-nowrap transition-colors">
            من نحن
          </Link>
          <Link to="/contact" className="hover:text-[#232D3C] whitespace-nowrap transition-colors">
            اتصل بنا
          </Link>
          <Link to="/privacy" className="hover:text-[#232D3C] whitespace-nowrap transition-colors">
            سياسة الخصوصية
          </Link>
        </nav>
      </div>
    </footer>
  );
}
