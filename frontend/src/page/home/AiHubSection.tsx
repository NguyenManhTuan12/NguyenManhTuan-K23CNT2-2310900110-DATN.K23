import { useNavigate } from "react-router-dom";
import {
  Bot,
  GraduationCap,
  WalletCards,
  Library,
  Sparkles,
  ArrowUpRight,
} from "lucide-react";

interface HubCardItem {
  id: string;
  title: string;
  description: string;
  tag: string;
  ctaLabel: string;
  featured?: boolean;
  icon: typeof Bot;
  iconStyle: string;
  action: "route" | "open-chat";
  target?: string;
  defaultQuestion?: string;
}

const HUB_ITEMS: HubCardItem[] = [
  {
    id: "ai-advisor",
    title: "Trợ lý AI Tuyển sinh",
    description:
      "Hỏi đáp trực tiếp có trích dẫn nguồn tài liệu về phương thức xét tuyển, điểm chuẩn, hồ sơ và ngành học 2026.",
    tag: "AI RAG",
    ctaLabel: "Mở khung chat AI →",
    featured: true,
    icon: Bot,
    iconStyle: "bg-amber-400/20 text-amber-300 ring-1 ring-amber-300/35",
    action: "open-chat",
    defaultQuestion:
      "Tư vấn cho tôi phương thức xét tuyển, hồ sơ và thông tin tuyển sinh năm 2026 tại Đại học Nguyễn Trãi.",
  },
  {
    id: "majors",
    title: "5 Ngành đào tạo",
    description:
      "Khám phá CNTT, Kỹ thuật phần mềm, Trí tuệ nhân tạo, Quản trị kinh doanh và Kỹ thuật điện.",
    tag: "Ngành học",
    ctaLabel: "Xem danh sách ngành →",
    icon: GraduationCap,
    iconStyle:
      "bg-teal-50 text-teal-700 group-hover:bg-teal-700 group-hover:text-white",
    action: "route",
    target: "/majors",
  },
  {
    id: "admissions-tuition",
    title: "Tính điểm & Học phí",
    description:
      "Tính điểm tổ hợp A00/A01/D01, gợi ý ngành phù hợp, tham khảo học phí 500–800k/tín chỉ & đăng ký tư vấn.",
    tag: "Xét tuyển",
    ctaLabel: "Mở công cụ tuyển sinh →",
    icon: WalletCards,
    iconStyle:
      "bg-teal-50 text-teal-700 group-hover:bg-teal-700 group-hover:text-white",
    action: "route",
    target: "/admissions",
  },
  {
    id: "library",
    title: "Thư viện & Học liệu AI",
    description:
      "Tra cứu giáo trình, cẩm nang nhập học, 5 mục quy định/hướng dẫn và hỏi đáp cùng trợ lý học liệu.",
    tag: "Học liệu",
    ctaLabel: "Mở thư viện học liệu →",
    icon: Library,
    iconStyle:
      "bg-teal-50 text-teal-700 group-hover:bg-teal-700 group-hover:text-white",
    action: "route",
    target: "/library",
  },
];

export default function AiHubSection() {
  const navigate = useNavigate();

  const handleSelectCard = (item: HubCardItem) => {
    if (item.action === "route" && item.target) {
      navigate(item.target);
      return;
    }

    window.dispatchEvent(
      new CustomEvent("open-ai-chat", {
        detail: {
          question:
            item.defaultQuestion ||
            "Tư vấn cho tôi thông tin tuyển sinh năm 2026.",
          autoSend: true,
        },
      })
    );
  };

  return (
    <section className="mx-auto max-w-7xl px-6 pb-4 pt-12">
      <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-800 ring-1 ring-teal-200/70">
            <Sparkles size={13} className="text-amber-600" />
            <span>Đại học Nguyễn Trãi · Tuyển sinh &amp; Học liệu AI</span>
          </div>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
            Lối tắt chức năng chính
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Truy cập nhanh các công cụ chính của hệ thống tư vấn tuyển sinh và
            thư viện số.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {HUB_ITEMS.map((item) => {
          const Icon = item.icon;
          const isFeatured = Boolean(item.featured);

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectCard(item)}
              className={`group flex flex-col justify-between rounded-2xl p-5 text-left transition-all duration-200 hover:-translate-y-0.5 ${
                isFeatured
                  ? "bg-gradient-to-br from-slate-900 via-teal-950 to-teal-900 text-white shadow-md hover:shadow-xl"
                  : "border border-slate-200/80 bg-white text-slate-900 shadow-xs hover:border-teal-300 hover:shadow-md"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-xl transition-colors ${item.iconStyle}`}
                  >
                    <Icon size={20} />
                  </div>
                  <span
                    className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                      isFeatured
                        ? "bg-amber-400/20 text-amber-200 ring-1 ring-amber-300/30"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {item.tag}
                  </span>
                </div>

                <h3
                  className={`mt-4 flex items-center gap-1 text-base font-bold ${
                    isFeatured
                      ? "text-white"
                      : "text-slate-900 group-hover:text-teal-800"
                  }`}
                >
                  <span>{item.title}</span>
                  <ArrowUpRight
                    size={16}
                    className={`transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 ${
                      isFeatured
                        ? "text-amber-300"
                        : "text-slate-400 group-hover:text-teal-700"
                    }`}
                  />
                </h3>

                <p
                  className={`mt-1.5 text-xs leading-5 ${
                    isFeatured ? "text-slate-200/90" : "text-slate-600"
                  }`}
                >
                  {item.description}
                </p>
              </div>

              <div
                className={`mt-4 border-t pt-3 text-xs font-semibold ${
                  isFeatured
                    ? "border-white/15 text-amber-300"
                    : "border-slate-100 text-teal-700"
                }`}
              >
                {item.ctaLabel}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}