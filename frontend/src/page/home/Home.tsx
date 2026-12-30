import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Bot,
  BookOpen,
  GraduationCap,
  Send,
  Sparkles,
  CheckCircle2,
  X,
  UserPlus,
} from "lucide-react";
import heroImage from "../../assets/heros.jpg";
import CampusHighlights from "../../components/common/CampusHighlights";
import AiHubSection from "./AiHubSection";
import {
  type AdmissionLead,
  getAdminLeads,
  saveAdminLeads,
} from "../../utils/adminStore";

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:3011"
).replace(/\/+$/, "");

const HERO_QUICK_PROMPTS = [
  {
    tag: "Ngành học",
    question: "Các ngành đào tạo & mã ngành năm 2026?",
    accent: "text-teal-700 bg-teal-50 border-teal-200/80",
  },
  {
    tag: "Xét tuyển",
    question: "Phương thức xét tuyển & tổ hợp A00, A01, D01?",
    accent: "text-indigo-700 bg-indigo-50 border-indigo-200/80",
  },
  {
    tag: "Học phí & Hồ sơ",
    question: "Học phí tham khảo & thủ tục hồ sơ nhập học?",
    accent: "text-amber-800 bg-amber-50 border-amber-200/80",
  },
];

const HERO_FEATURED_MAJORS = [
  {
    code: "7480201",
    name: "Công nghệ thông tin",
    label: "CNTT · 7480201",
    dotClass: "bg-sky-400",
  },
  {
    code: "7480103",
    name: "Kỹ thuật phần mềm",
    label: "KTPM · 7480103",
    dotClass: "bg-violet-400",
  },
  {
    code: "7480107",
    name: "Trí tuệ nhân tạo",
    label: "Trí tuệ nhân tạo · 7480107",
    dotClass: "bg-emerald-400",
  },
  {
    code: "7340101",
    name: "Quản trị kinh doanh",
    label: "QTKD · 7340101",
    dotClass: "bg-amber-400",
  },
  {
    code: "7520201",
    name: "Kỹ thuật điện",
    label: "Kỹ thuật điện · 7520201",
    dotClass: "bg-rose-400",
  },
];

function formatCurrentTimestamp(): string {
  const date = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate()
  )} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export default function Home() {
  const navigate = useNavigate();
  const [heroQuestion, setHeroQuestion] = useState("");

  // State cho Modal Đăng ký tuyển sinh
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [majorCode, setMajorCode] = useState(HERO_FEATURED_MAJORS[0].code);
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const handleAskAi = (question?: string) => {
    window.dispatchEvent(
      new CustomEvent("open-ai-chat", {
        detail: {
          question:
            question ||
            "Tư vấn cho tôi các ngành đào tạo, phương thức xét tuyển và học phí năm 2026 tại Đại học Nguyễn Trãi.",
          autoSend: true,
        },
      })
    );
  };

  const handleHeroSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    const clean = heroQuestion.trim();
    if (!clean) {
      handleAskAi();
      return;
    }
    setHeroQuestion("");
    handleAskAi(clean);
  };

  const resetRegisterForm = () => {
    setFullName("");
    setPhone("");
    setEmail("");
    setMajorCode(HERO_FEATURED_MAJORS[0].code);
    setNotes("");
  };

  const handleOpenRegister = () => {
    setSubmitMessage(null);
    setIsRegisterOpen(true);
  };

  const handleCloseRegister = () => {
    if (isSubmitting) return;
    setIsRegisterOpen(false);
    setSubmitMessage(null);
  };

  const handleRegisterSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleanName = fullName.trim();
    const cleanPhone = phone.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanNotes = notes.trim();

    if (!cleanName || !cleanPhone || !cleanEmail) {
      setSubmitMessage({
        type: "error",
        text: "Vui lòng điền đầy đủ họ tên, số điện thoại và email.",
      });
      return;
    }

    const selectedMajor =
      HERO_FEATURED_MAJORS.find((m) => m.code === majorCode) ||
      HERO_FEATURED_MAJORS[0];

    setIsSubmitting(true);
    setSubmitMessage(null);

    const payload = {
      fullName: cleanName,
      phone: cleanPhone,
      email: cleanEmail,
      majorCode: selectedMajor.code,
      majorName: selectedMajor.name,
      notes: cleanNotes,
      status: "new" as const,
      submittedAt: new Date().toISOString(),
      portalSyncKey: "tt_admin_leads_2026",
    };

    let createdId = `local-${Date.now()}`;
    let savedViaApi = false;

    try {
      const res = await fetch(`${API_BASE_URL}/api/leads`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const data = await res.json();
        const serverItem = data?.data || data?.lead || data;
        if (serverItem?._id || serverItem?.id) {
          createdId = String(serverItem._id || serverItem.id);
        }
        savedViaApi = true;
      }
    } catch {
      // Sẽ đồng bộ cục bộ qua adminStore để trang Leads vẫn nhận dữ liệu
    }

    const newLeadForStore: AdmissionLead = {
      id: createdId,
      name: cleanName,
      phone: cleanPhone,
      email: cleanEmail,
      majorCode: selectedMajor.code,
      majorName: selectedMajor.name,
      status: "NEW",
      submittedAt: formatCurrentTimestamp(),
      note: cleanNotes,
    };

    const existingLeads = getAdminLeads();
    saveAdminLeads([newLeadForStore, ...existingLeads]);

    setIsSubmitting(false);
    resetRegisterForm();
    setSubmitMessage({
      type: "success",
      text: savedViaApi
        ? "Đăng ký thành công! Thông tin của bạn đã được lưu vào danh sách Leads."
        : "Đăng ký đã được ghi nhận cục bộ (tự động đồng bộ với trang Leads).",
    });
  };

  return (
    <div className="min-h-screen bg-[#f6f8fc] text-slate-900">
      {/* =====================================================
          HERO ĐA SẮC ẤM - LẠNH CÓ KHUNG GỢI Ý NHANH
      ===================================================== */}
      <section
        className="relative min-h-[530px] overflow-hidden bg-cover bg-center"
        style={{
          backgroundImage: `url(${heroImage})`,
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/92 via-teal-950/78 to-indigo-950/68" />
        <div className="pointer-events-none absolute -left-24 top-10 h-80 w-80 rounded-full bg-teal-400/20 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 right-1/4 h-80 w-80 rounded-full bg-amber-400/15 blur-3xl" />

        <div className="relative mx-auto grid min-h-[530px] max-w-7xl items-center gap-8 px-6 py-14 lg:grid-cols-12 lg:py-16">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-300/35 bg-amber-400/15 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-amber-200 backdrop-blur-xs">
              <GraduationCap size={14} className="text-amber-300" />
              <span>Tuyển sinh đại học 2026 · Đại học Nguyễn Trãi</span>
            </div>

            <h1 className="mt-5 text-4xl font-bold leading-[1.14] tracking-tight text-white sm:text-5xl lg:text-[54px]">
              Khám phá ngành học
              <br />
              <span className="bg-gradient-to-r from-amber-300 via-orange-200 to-emerald-200 bg-clip-text text-transparent">
                phù hợp với bạn
              </span>
            </h1>

            <p className="mt-4 max-w-xl text-base leading-7 text-slate-200/95">
              Tra cứu 5 ngành đào tạo, tính điểm tổ hợp, xem học liệu thư viện
              số và nhận tư vấn AI có trích dẫn nguồn trực tiếp từ dữ liệu
              Đại học Nguyễn Trãi (NTU).
            </p>

            <div className="mt-7 flex flex-wrap gap-3.5">
              <button
                type="button"
                onClick={() => navigate("/majors")}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-teal-500 to-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-slate-950/45 transition-all duration-200 hover:-translate-y-0.5 hover:from-teal-400 hover:to-blue-500"
              >
                <span>Xem ngành đào tạo</span>
                <ArrowRight size={16} />
              </button>

              <button
                type="button"
                onClick={handleOpenRegister}
                className="inline-flex items-center gap-2 rounded-xl border border-amber-300/45 bg-amber-400/10 px-5 py-3 text-sm font-semibold text-amber-100 backdrop-blur-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-amber-300 hover:bg-amber-400/20 hover:text-white"
              >
                <UserPlus size={16} />
                <span>Đăng ký tuyển sinh</span>
              </button>
            </div>

            {/* Truy cập nhanh 5 ngành đào tạo */}
            <div className="mt-8">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-300/90">
                Truy cập nhanh chuyên ngành 2026:
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {HERO_FEATURED_MAJORS.map((m) => (
                  <button
                    key={m.code}
                    type="button"
                    onClick={() => navigate(`/majors/${m.code}`)}
                    className="group inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium text-slate-100 backdrop-blur-xs transition-all duration-150 hover:-translate-y-0.5 hover:border-amber-300/50 hover:bg-white/20 hover:text-white"
                  >
                    <span className={`h-2 w-2 rounded-full ${m.dotClass}`} />
                    <span>{m.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Khung gợi ý & hỏi câu hỏi nhanh trên Hero */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-white/40 bg-white/95 p-5 text-slate-900 shadow-2xl shadow-slate-950/35 backdrop-blur-md sm:p-6">
              <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3.5">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-teal-600 to-indigo-600 text-white shadow-sm">
                    <Bot size={19} />
                  </div>
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-teal-700">
                      Trợ lý AI · Gợi ý nhanh
                    </p>
                    <p className="text-sm font-bold text-slate-900">
                      Bấm chọn hoặc nhập câu hỏi ngay
                    </p>
                  </div>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200/80">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Sẵn sàng
                </span>
              </div>

              <div className="mt-4 space-y-2.5">
                {HERO_QUICK_PROMPTS.map((item) => (
                  <button
                    key={item.question}
                    type="button"
                    onClick={() => handleAskAi(item.question)}
                    className="group flex w-full items-center justify-between gap-2.5 rounded-2xl border border-slate-200/90 bg-slate-50/80 p-3 text-left transition-all duration-150 hover:border-teal-300 hover:bg-white hover:shadow-xs"
                  >
                    <div className="min-w-0">
                      <span
                        className={`inline-block rounded-md border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${item.accent}`}
                      >
                        {item.tag}
                      </span>
                      <p className="mt-1 text-xs font-semibold text-slate-800 group-hover:text-teal-800">
                        {item.question}
                      </p>
                    </div>
                    <ArrowRight
                      size={15}
                      className="shrink-0 text-slate-400 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-teal-600"
                    />
                  </button>
                ))}
              </div>

              <form
                onSubmit={handleHeroSearchSubmit}
                className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-3.5"
              >
                <input
                  type="text"
                  value={heroQuestion}
                  onChange={(e) => setHeroQuestion(e.target.value)}
                  placeholder="Nhập câu hỏi tuyển sinh bất kỳ..."
                  className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 py-2.5 text-xs text-slate-800 outline-none transition focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-100"
                />
                <button
                  type="submit"
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-amber-500 px-3.5 py-2.5 text-xs font-bold text-slate-950 shadow-xs transition hover:bg-amber-400"
                >
                  <Send size={13} />
                  <span>Hỏi AI</span>
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================
          4 THẺ CHỨC NĂNG CHÍNH
      ===================================================== */}
      <AiHubSection />

      {/* =====================================================
          CƠ SỞ VẬT CHẤT & ĐỘI NGŨ GIẢNG VIÊN
      ===================================================== */}
      <div className="py-6">
        <CampusHighlights />
      </div>

      {/* =====================================================
          KHỐI KÊU GỌI TƯ VẤN TƯƠNG PHẢN ĐẬM NÉT CUỐI TRANG
      ===================================================== */}
      <section className="mx-auto max-w-7xl px-6 pb-16 pt-4">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-950 via-teal-950 to-indigo-950 p-7 text-white shadow-xl md:p-10">
          <div className="pointer-events-none absolute -right-16 -top-16 h-60 w-60 rounded-full bg-amber-400/15 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-20 left-1/3 h-60 w-60 rounded-full bg-teal-400/15 blur-3xl" />

          <div className="relative flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/15 px-3 py-1 text-xs font-semibold text-amber-200 ring-1 ring-amber-300/30">
                <Sparkles size={13} className="text-amber-300" />
                <span>Tư vấn tuyển sinh 2026</span>
              </span>
              <h2 className="mt-3 text-2xl font-bold tracking-tight text-white md:text-3xl">
                Cần tư vấn chọn ngành hoặc hồ sơ xét tuyển?
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-300">
                Đặt câu hỏi trực tiếp cho Trợ lý AI tuyển sinh về tổ hợp môn,
                học phí, ngành học và thủ tục nhập học tại Đại học Nguyễn
                Trãi.
              </p>

              <div className="mt-4 flex flex-wrap gap-4 text-xs text-slate-200/90">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 size={14} className="text-emerald-400" />
                  <span>5 ngành đào tạo trọng điểm</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 size={14} className="text-amber-300" />
                  <span>Trích dẫn tài liệu RAG trực tiếp</span>
                </span>
              </div>
            </div>

            <div className="flex shrink-0 flex-wrap gap-3">
              <button
                type="button"
                onClick={() => navigate("/library")}
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur-xs transition hover:border-white/35 hover:bg-white/20"
              >
                <BookOpen size={16} />
                <span>Thư viện học liệu</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  handleAskAi(
                    "Các ngành đào tạo năm 2026 gồm những ngành nào và điều kiện xét tuyển ra sao?"
                  )
                }
                className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-6 py-3 text-sm font-bold text-slate-950 shadow-md shadow-slate-950/50 transition hover:bg-amber-400"
              >
                <span>Hỏi AI ngay</span>
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================
          MODAL FORM ĐĂNG KÝ TUYỂN SINH (ĐỒNG BỘ LEADS)
      ===================================================== */}
      {isRegisterOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl sm:p-7">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-teal-700">
                  <GraduationCap size={13} />
                  Tuyển sinh NTU 2026
                </span>
                <h2 className="mt-2 text-xl font-bold text-slate-900">
                  Đăng ký tư vấn tuyển sinh
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Để lại thông tin, phòng tuyển sinh Đại học Nguyễn Trãi sẽ liên
                  hệ hỗ trợ sớm nhất.
                </p>
              </div>
              <button
                type="button"
                onClick={handleCloseRegister}
                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleRegisterSubmit} className="mt-5 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Họ và tên <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Ví dụ: Nguyễn Văn An"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Số điện thoại <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="0912 345 678"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Email <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="ten@gmail.com"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Ngành quan tâm <span className="text-red-500">*</span>
                </label>
                <select
                  value={majorCode}
                  onChange={(e) => setMajorCode(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
                >
                  {HERO_FEATURED_MAJORS.map((m) => (
                    <option key={m.code} value={m.code}>
                      {m.name} ({m.code})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Ghi chú / câu hỏi thêm
                </label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Ví dụ: Quan tâm xét tuyển học bạ, học phí hoặc học bổng..."
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
                />
              </div>

              {submitMessage && (
                <div
                  className={`rounded-xl px-3.5 py-2.5 text-xs font-medium ${
                    submitMessage.type === "success"
                      ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                      : "bg-red-50 text-red-700 ring-1 ring-red-200"
                  }`}
                >
                  {submitMessage.text}
                </div>
              )}

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={handleCloseRegister}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
                >
                  Đóng
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-teal-600 to-blue-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:from-teal-500 hover:to-blue-500 disabled:opacity-60"
                >
                  <Send size={14} />
                  <span>{isSubmitting ? "Đang gửi..." : "Gửi đăng ký"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
