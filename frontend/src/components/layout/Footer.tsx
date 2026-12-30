import { useNavigate } from "react-router-dom";
import {
  GraduationCap,
  MapPin,
  Phone,
  Mail,
  Globe,
  Bot,
  ExternalLink,
  ArrowUpRight,
} from "lucide-react";

export default function Footer() {
  const navigate = useNavigate();

  const handleOpenAi = () => {
    window.dispatchEvent(
      new CustomEvent("open-ai-chat", {
        detail: {
          question:
            "Xin chào, tôi cần hỗ trợ thông tin tuyển sinh, ngành học và thủ tục nhập học năm 2026 tại Đại học Nguyễn Trãi.",
          autoSend: false,
        },
      })
    );
  };

  return (
    <footer className="mt-10 bg-gradient-to-br from-blue-800 via-blue-700 to-indigo-800 text-white shadow-inner">
      <div className="mx-auto max-w-7xl px-6 py-10">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          {/* Cột 1: Nhận diện thương hiệu */}
          <div className="flex items-center gap-4 lg:col-span-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white text-blue-700 shadow-md ring-4 ring-white/15">
              <GraduationCap size={32} />
            </div>

            <div>
              <span className="rounded-md bg-white/15 px-2 py-0.5 text-[11px] font-bold tracking-wider text-blue-50">
                NTU · TRUNG THỰC
              </span>
              <h2 className="mt-1.5 text-xl font-bold tracking-tight text-white">
                Trường Đại học Nguyễn Trãi
              </h2>
              <p className="mt-0.5 text-xs text-blue-100/90">
                Cổng Thông tin Học liệu &amp; Tư vấn Tuyển sinh AI 2026
              </p>
            </div>
          </div>

          {/* Cột 2: Thông tin liên hệ */}
          <div className="space-y-2.5 text-xs sm:text-sm lg:col-span-5">
            <div className="flex items-start gap-2.5 text-blue-50">
              <MapPin size={16} className="mt-0.5 shrink-0 text-sky-300" />
              <span>Địa chỉ: Số 28A Lê Trọng Tấn, Hà Đông, Hà Nội</span>
            </div>

            <div className="flex items-center gap-2.5 text-blue-50">
              <Phone size={16} className="shrink-0 text-sky-300" />
              <a
                href="tel:0981924302"
                className="transition hover:text-white hover:underline"
              >
                Hotline: 0981 924 302
              </a>
            </div>

            <div className="flex items-center gap-2.5 text-blue-50">
              <Mail size={16} className="shrink-0 text-sky-300" />
              <a
                href="mailto:daihocnguyentrai@gmail.com"
                className="transition hover:text-white hover:underline"
              >
                Email: daihocnguyentrai@gmail.com
              </a>
            </div>

            <div className="flex items-center gap-2.5 text-blue-50">
              <Globe size={16} className="shrink-0 text-sky-300" />
              <a
                href="https://daihocnguyentrai.edu.vn"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 transition hover:text-white hover:underline"
              >
                <span>Website: daihocnguyentrai.edu.vn</span>
                <ExternalLink size={12} />
              </a>
            </div>
          </div>

          {/* Cột 3: Bản đồ & Hỏi AI */}
          <div className="flex flex-col justify-between gap-3 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-xs lg:col-span-3">
            <div className="flex items-start justify-between gap-2">
              <div className="text-xs">
                <p className="font-bold text-white">Vị trí &amp; Hỗ trợ AI</p>
                <p className="mt-0.5 leading-4 text-blue-100/85">
                  Lê Trọng Tấn, Hà Đông · Tư vấn 24/7
                </p>
              </div>
              <a
                href="https://www.google.com/maps/search/?api=1&query=Tr%C6%B0%E1%BB%9Dng+%C4%90%E1%BA%A1i+h%E1%BB%8Dc+Nguy%E1%BB%85n+Tr%C3%A3i+28A+L%C3%AA+Tr%E1%BB%8Dng+T%E1%BA%A5n+H%C3%A0+%C4%90%C3%B4ng"
                target="_blank"
                rel="noreferrer"
                className="shrink-0 rounded-lg bg-white/15 px-2.5 py-1.5 text-[11px] font-semibold text-white transition hover:bg-white/25"
              >
                Mở Maps ↗
              </a>
            </div>

            <button
              type="button"
              onClick={handleOpenAi}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-bold text-blue-700 shadow-xs transition hover:bg-blue-50"
            >
              <Bot size={15} />
              <span>Hỏi AI tuyển sinh</span>
              <ArrowUpRight size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* Thanh bản quyền & điều hướng nhanh */}
      <div className="border-t border-white/15 bg-blue-900/50">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-6 py-3.5 text-xs text-blue-100/85 sm:flex-row">
          <p>© 2026 Trường Đại học Nguyễn Trãi (daihocnguyentrai.edu.vn)</p>

          <div className="flex flex-wrap items-center gap-5 font-medium">
            <button
              type="button"
              onClick={() => navigate("/")}
              className="transition hover:text-white"
            >
              Trang chủ
            </button>
            <button
              type="button"
              onClick={() => navigate("/majors")}
              className="transition hover:text-white"
            >
              Ngành đào tạo
            </button>
            <button
              type="button"
              onClick={() => navigate("/admissions")}
              className="transition hover:text-white"
            >
              Tuyển sinh
            </button>
            <button
              type="button"
              onClick={() => navigate("/library")}
              className="transition hover:text-white"
            >
              Thư viện
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}