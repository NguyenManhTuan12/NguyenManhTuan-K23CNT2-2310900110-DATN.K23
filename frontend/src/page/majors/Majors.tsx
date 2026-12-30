import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bot,
  Search,
  Sparkles,
  ArrowRight,
  RotateCcw,
  GraduationCap,
  Code2,
  Layers,
  BrainCircuit,
  Briefcase,
  Zap,
  Clock,
  BookOpen,
} from "lucide-react";

interface MajorItem {
  code: string;
  name: string;
  shortTag: string;
  credits: number;
  combinations: string[];
  tuitionNote: string;
  description: string;
  highlights: string[];
  icon: typeof Code2;
}

const MAJORS: MajorItem[] = [
  {
    code: "7480201",
    name: "Công nghệ thông tin",
    shortTag: "CNTT",
    credits: 135,
    combinations: ["A00", "A01", "D01"],
    tuitionNote: "500.000 – 800.000đ/tín chỉ",
    description:
      "Đào tạo kiến thức và kỹ năng về lập trình, cơ sở dữ liệu, mạng máy tính, công nghệ phần mềm và các hệ thống thông tin hiện đại.",
    highlights: ["Lập trình Web & Ứng dụng", "Hệ thống thông tin", "Thực hành Lab"],
    icon: Code2,
  },
  {
    code: "7480103",
    name: "Kỹ thuật phần mềm",
    shortTag: "KTPM",
    credits: 138,
    combinations: ["A00", "A01", "D01"],
    tuitionNote: "500.000 – 800.000đ/tín chỉ",
    description:
      "Tập trung vào quy trình phát triển, phân tích thiết kế, kiến trúc, kiểm thử, xây dựng và quản lý các sản phẩm phần mềm chất lượng.",
    highlights: ["Quy trình Agile/Scrum", "Kiến trúc & Kiểm thử", "Đồ án thực tế"],
    icon: Layers,
  },
  {
    code: "7480107",
    name: "Trí tuệ nhân tạo",
    shortTag: "AI & Data",
    credits: 138,
    combinations: ["A00", "A01", "D01"],
    tuitionNote: "500.000 – 800.000đ/tín chỉ",
    description:
      "Tập trung vào các kiến thức và kỹ thuật liên quan đến trí tuệ nhân tạo, học máy, xử lý dữ liệu và các hệ thống thông minh.",
    highlights: ["Machine Learning", "Xử lý dữ liệu", "Trợ lý & Hệ thống AI"],
    icon: BrainCircuit,
  },
  {
    code: "7340101",
    name: "Quản trị kinh doanh",
    shortTag: "QTKD",
    credits: 130,
    combinations: ["A00", "A01", "D01", "C00"],
    tuitionNote: "500.000 – 800.000đ/tín chỉ",
    description:
      "Cung cấp kiến thức về quản trị doanh nghiệp, chiến lược kinh doanh, marketing, nhân sự và vận hành trong môi trường số.",
    highlights: ["Quản trị & Vận hành", "Marketing số", "Khởi nghiệp kinh doanh"],
    icon: Briefcase,
  },
  {
    code: "7520201",
    name: "Kỹ thuật điện",
    shortTag: "KT Điện",
    credits: 140,
    combinations: ["A00", "A01"],
    tuitionNote: "500.000 – 800.000đ/tín chỉ",
    description:
      "Đào tạo kiến thức về kỹ thuật điện, mạch điện, thiết bị đo lường, điều khiển tự động và các hệ thống điện công nghiệp.",
    highlights: ["Mạch & Thiết bị điện", "Tự động hóa PLC", "Xưởng thực hành"],
    icon: Zap,
  },
];

const COMBO_FILTERS = ["ALL", "A00", "A01", "D01", "C00"] as const;

export default function Majors() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCombo, setSelectedCombo] = useState<string>("ALL");

  const comboCounts = useMemo(() => {
    const counts: Record<string, number> = { ALL: MAJORS.length };
    for (const combo of COMBO_FILTERS) {
      if (combo !== "ALL") {
        counts[combo] = MAJORS.filter((m) =>
          m.combinations.includes(combo)
        ).length;
      }
    }
    return counts;
  }, []);

  const filteredMajors = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return MAJORS.filter((major) => {
      const matchCombo =
        selectedCombo === "ALL" || major.combinations.includes(selectedCombo);
      const matchQuery =
        !q ||
        major.name.toLowerCase().includes(q) ||
        major.code.toLowerCase().includes(q) ||
        major.shortTag.toLowerCase().includes(q) ||
        major.description.toLowerCase().includes(q) ||
        major.highlights.some((h) => h.toLowerCase().includes(q));
      return matchCombo && matchQuery;
    });
  }, [searchQuery, selectedCombo]);

  const handleResetFilters = () => {
    setSearchQuery("");
    setSelectedCombo("ALL");
  };

  const handleAskMajorAi = (major: MajorItem) => {
    window.dispatchEvent(
      new CustomEvent("open-ai-chat", {
        detail: {
          question: `Tư vấn cho tôi ngành ${major.name} (mã ${major.code}) năm 2026 tại Đại học Nguyễn Trãi: tổ hợp xét tuyển (${major.combinations.join(", ")}), định hướng học tập, học phí và cơ hội nghề nghiệp.`,
          autoSend: true,
        },
      })
    );
  };

  return (
    <div className="min-h-screen bg-slate-50/90">
      {/* =========================
          HERO ĐỒNG BỘ XANH HOÀNG GIA - CHÀM
      ========================= */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-800 via-blue-700 to-indigo-800 text-white">
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-white/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 left-1/3 h-80 w-80 rounded-full bg-indigo-400/20 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-6 py-14 md:py-16">
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-blue-50 backdrop-blur-xs">
                <Sparkles size={13} className="text-sky-300" />
                <span>Chương trình đào tạo · Đại học Nguyễn Trãi 2026</span>
              </div>

              <h1 className="mt-4 text-4xl font-bold tracking-tight md:text-5xl">
                Ngành đào tạo chính quy
              </h1>

              <p className="mt-4 text-base leading-7 text-blue-100/95 md:text-lg">
                Khám phá danh mục ngành học, mã ngành, tổ hợp xét tuyển và
                khung chương trình đào tạo thực tiễn tại Đại học Nguyễn Trãi
                (NTU).
              </p>
            </div>

            {/* Thanh tóm tắt nhanh */}
            <div className="grid grid-cols-3 gap-3 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-xs sm:min-w-[360px]">
              <div className="text-center">
                <p className="text-2xl font-bold text-white">05</p>
                <p className="mt-0.5 text-[11px] text-blue-100">Ngành đào tạo</p>
              </div>
              <div className="border-x border-white/15 px-2 text-center">
                <p className="text-2xl font-bold text-white">4 năm</p>
                <p className="mt-0.5 text-[11px] text-blue-100">8 học kỳ</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-white">130–140</p>
                <p className="mt-0.5 text-[11px] text-blue-100">Tín chỉ</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================
          BỘ LỌC & DANH SÁCH NGÀNH
      ========================= */}
      <section className="mx-auto max-w-7xl px-6 py-10 md:py-12">
        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="relative flex-1">
              <Search
                size={17}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm theo tên ngành, mã ngành (VD: 7480201, Trí tuệ nhân tạo)..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-2.5 pl-10 pr-4 text-sm text-slate-800 transition focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-xs font-semibold text-slate-500">
                Tổ hợp:
              </span>
              {COMBO_FILTERS.map((combo) => {
                const active = selectedCombo === combo;
                const label =
                  combo === "ALL"
                    ? `Tất cả (${comboCounts.ALL})`
                    : `${combo} (${comboCounts[combo] ?? 0})`;
                return (
                  <button
                    key={combo}
                    type="button"
                    onClick={() => setSelectedCombo(combo)}
                    className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                      active
                        ? "bg-blue-700 text-white shadow-2xs"
                        : "border border-slate-200 bg-white text-slate-600 hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
            <span>
              Hiển thị{" "}
              <strong className="text-slate-900">{filteredMajors.length}</strong>{" "}
              ngành đào tạo phù hợp
            </span>

            <div className="flex items-center gap-4">
              {(searchQuery || selectedCombo !== "ALL") && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="font-semibold text-blue-700 hover:underline"
                >
                  Xóa bộ lọc
                </button>
              )}

              <button
                type="button"
                onClick={() => navigate("/admissions")}
                className="font-semibold text-slate-600 transition hover:text-blue-700"
              >
                Tính điểm &amp; xét tuyển →
              </button>
            </div>
          </div>
        </div>

        {/* MAJOR LIST */}
        <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredMajors.length > 0 ? (
            filteredMajors.map((major) => {
              const Icon = major.icon;
              return (
                <div
                  key={major.code}
                  className="group flex flex-col rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs transition-all duration-200 hover:-translate-y-1 hover:border-blue-300 hover:shadow-md"
                >
                  {/* Top row: Icon + Mã ngành */}
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-700 transition-colors group-hover:bg-blue-700 group-hover:text-white">
                        <Icon size={19} />
                      </div>
                      <div>
                        <span className="block text-[11px] font-bold uppercase tracking-wider text-blue-700">
                          {major.shortTag}
                        </span>
                        <span className="font-mono text-xs font-semibold text-slate-500">
                          Mã: {major.code}
                        </span>
                      </div>
                    </div>

                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
                      <BookOpen size={12} className="text-blue-700" />
                      {major.credits} TC
                    </span>
                  </div>

                  {/* Tên ngành */}
                  <h2 className="mt-4 text-xl font-bold leading-7 text-slate-900 transition-colors group-hover:text-blue-700">
                    {major.name}
                  </h2>

                  {/* Mô tả */}
                  <p className="mt-2 flex-1 text-sm leading-6 text-slate-600">
                    {major.description}
                  </p>

                  {/* Tags điểm nhấn học phần */}
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {major.highlights.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md bg-slate-100/90 px-2.5 py-1 text-[11px] font-medium text-slate-700"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  {/* Khối tổ hợp & học phí */}
                  <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50/80 px-3.5 py-2.5 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-1">
                      <span className="font-medium text-slate-500">
                        Tổ hợp xét tuyển:
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {major.combinations.map((combo) => (
                          <span
                            key={combo}
                            className="rounded bg-blue-50 px-1.5 py-0.5 text-[11px] font-bold text-blue-700 ring-1 ring-blue-200/70"
                          >
                            {combo}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="mt-2 flex items-center justify-between border-t border-slate-200/60 pt-2 text-[11px]">
                      <span className="inline-flex items-center gap-1 text-slate-500">
                        <Clock size={12} />
                        Học phí dự kiến:
                      </span>
                      <span className="font-semibold text-slate-800">
                        {major.tuitionNote}
                      </span>
                    </div>
                  </div>

                  {/* Nút hành động */}
                  <div className="mt-5 flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => navigate(`/majors/${major.code}`)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800"
                    >
                      <span>Xem chi tiết</span>
                      <ArrowRight size={15} />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleAskMajorAi(major)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50/70 px-3.5 py-2.5 text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
                      title={`Hỏi AI về ngành ${major.name}`}
                    >
                      <Bot size={15} />
                      <span>Hỏi AI</span>
                    </button>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="col-span-full rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center">
              <GraduationCap size={32} className="mx-auto text-slate-300" />
              <p className="mt-2 text-sm text-slate-500">
                Không tìm thấy ngành đào tạo nào khớp với bộ lọc hiện tại.
              </p>
              <button
                type="button"
                onClick={handleResetFilters}
                className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-blue-700 px-4 py-2 text-xs font-semibold text-white transition hover:bg-blue-800"
              >
                <RotateCcw size={14} />
                <span>Đặt lại bộ lọc</span>
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}