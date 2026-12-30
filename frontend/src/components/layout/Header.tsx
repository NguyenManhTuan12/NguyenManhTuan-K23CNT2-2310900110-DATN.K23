import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Bot, GraduationCap, Menu, X } from "lucide-react";

interface NavItem {
  label: string;
  path: string;
}

const NAV_ITEMS: NavItem[] = [
  { label: "Trang chủ", path: "/" },
  { label: "Ngành đào tạo", path: "/majors" },
  { label: "Tuyển sinh", path: "/admissions" },
  { label: "Thư viện", path: "/library" },
];

export default function Header() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isPathActive = (targetPath: string) => {
    if (targetPath === "/") return pathname === "/";
    return pathname === targetPath || pathname.startsWith(`${targetPath}/`);
  };

  const handleNavigate = (path: string) => {
    setMobileMenuOpen(false);
    navigate(path);
  };

  const handleOpenAiChat = () => {
    setMobileMenuOpen(false);
    window.dispatchEvent(new Event("open-ai-chat"));
  };

  return (
    <header className="sticky top-0 z-40 border-b border-blue-800/40 bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-700 text-white shadow-md backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        {/* Thương hiệu Đại học Nguyễn Trãi */}
        <button
          type="button"
          onClick={() => handleNavigate("/")}
          className="group flex items-center gap-3 text-left focus:outline-none"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15 text-white ring-1 ring-white/25 transition group-hover:scale-105 group-hover:bg-white/20">
            <GraduationCap size={21} />
          </div>

          <div className="leading-tight">
            <div className="flex items-center gap-2">
              <span className="text-base font-bold tracking-tight text-white sm:text-lg">
                Đại học Nguyễn Trãi
              </span>
              <span className="hidden rounded-md bg-white/15 px-1.5 py-0.5 text-[10px] font-bold tracking-wider text-blue-50 ring-1 ring-white/20 sm:inline-block">
                NTU
              </span>
            </div>
            <p className="text-[11px] text-blue-100/90">
              Cổng thông tin &amp; Tư vấn tuyển sinh AI
            </p>
          </div>
        </button>

        {/* Điều hướng chính (Desktop) */}
        <nav
          aria-label="Điều hướng chính"
          className="hidden items-center gap-1.5 md:flex"
        >
          {NAV_ITEMS.map((item) => {
            const active = isPathActive(item.path);
            return (
              <button
                key={item.path}
                type="button"
                onClick={() => handleNavigate(item.path)}
                className={`rounded-xl px-3.5 py-2 text-sm font-medium transition-all ${
                  active
                    ? "bg-white/15 font-semibold text-white shadow-2xs ring-1 ring-white/25"
                    : "text-blue-100 hover:bg-white/10 hover:text-white"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Hành động nhanh + nút menu mobile */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleOpenAiChat}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-bold text-blue-700 shadow-sm transition hover:bg-blue-50 active:scale-[0.99] sm:text-sm"
          >
            <Bot size={16} className="text-blue-600" />
            <span>Hỏi AI</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-white transition hover:bg-white/20 md:hidden"
            aria-label="Mở menu điều hướng"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Menu điều hướng trên màn hình nhỏ */}
      {mobileMenuOpen && (
        <div className="border-t border-white/15 bg-blue-700/95 px-4 py-3 md:hidden">
          <nav className="flex flex-col space-y-1">
            {NAV_ITEMS.map((item) => {
              const active = isPathActive(item.path);
              return (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => handleNavigate(item.path)}
                  className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition ${
                    active
                      ? "bg-white/15 font-semibold text-white ring-1 ring-white/25"
                      : "text-blue-100 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <span>{item.label}</span>
                  {active && (
                    <span className="h-2 w-2 rounded-full bg-sky-300" />
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}