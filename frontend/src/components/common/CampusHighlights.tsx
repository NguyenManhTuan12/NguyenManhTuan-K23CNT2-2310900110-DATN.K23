import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Building2,
  Cpu,
  Zap,
  Home,
  GraduationCap,
  FolderGit2,
  Briefcase,
  Bot,
  ArrowRight,
  CheckCircle2,
  Compass,
  Sparkles,
} from "lucide-react";

interface RelatedMajorLink {
  code: string;
  label: string;
}

interface FacilityItem {
  id: string;
  badge: string;
  badgeClass: string;
  capacityLabel: string;
  title: string;
  summary: string;
  equipmentHighlights: string[];
  practicalActivities: string[];
  relatedMajorsText: string;
  majorLinks: RelatedMajorLink[];
  quickPrompts: string[];
  aiQuestion: string;
  icon: typeof Building2;
}

interface FacultySupportItem {
  id: string;
  badge: string;
  badgeClass: string;
  metric: string;
  title: string;
  summary: string;
  aiQuestion: string;
  icon: typeof GraduationCap;
}

interface JourneyStage {
  year: string;
  phase: string;
  focus: string;
  supportDetails: string[];
  aiQuestion: string;
}

const FACILITIES: FacilityItem[] = [
  {
    id: "lecture-hall",
    badge: "Học tập",
    badgeClass: "bg-blue-50 text-blue-700 ring-1 ring-blue-200/80",
    capacityLabel: "Giảng đường thông minh",
    title: "Giảng đường & Không gian tự học",
    summary:
      "Phòng học đầy đủ thiết bị trình chiếu, âm thanh, điều hòa, Wi-Fi tốc độ cao cùng khu tự học và thư viện số hỗ trợ sinh viên.",
    equipmentHighlights: [
      "Hệ thống máy chiếu HD, âm thanh hội trường & điều hòa hai chiều",
      "Phủ sóng Wi-Fi toàn khuôn viên, ổ cắm điện tại bàn học nhóm",
      "Khu đọc mở kết nối kho học liệu, giáo trình & đề cương điện tử",
    ],
    practicalActivities: [
      "Thảo luận tình huống kinh doanh & thuyết trình nhóm",
      "Tra cứu tài liệu môn học và ôn luyện theo học kỳ",
    ],
    relatedMajorsText: "Tất cả 5 ngành đào tạo tại Đại học Nguyễn Trãi",
    majorLinks: [
      { code: "7340101", label: "Quản trị kinh doanh (7340101)" },
      { code: "7480201", label: "Công nghệ thông tin (7480201)" },
    ],
    quickPrompts: [
      "Điều kiện giảng đường & thư viện tự học tại NTU ra sao?",
      "Tân sinh viên được hỗ trợ tài liệu học tập như thế nào?",
    ],
    aiQuestion:
      "Cho tôi biết về không gian giảng đường, khu tự học và điều kiện học tập của sinh viên tại Đại học Nguyễn Trãi.",
    icon: Building2,
  },
  {
    id: "it-ai-lab",
    badge: "Thực hành",
    badgeClass: "bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200/80",
    capacityLabel: "Phòng máy chuyên dụng",
    title: "Phòng Lab CNTT, Phần mềm & AI",
    summary:
      "Hệ thống máy tính cấu hình phục vụ lập trình, cơ sở dữ liệu, phát triển ứng dụng web/mobile và thực hành các bài toán trí tuệ nhân tạo.",
    equipmentHighlights: [
      "Mạng LAN tốc độ cao, môi trường cài sẵn IDE, Git, Docker & CSDL",
      "Hạ tầng thực hành phân tích dữ liệu, học máy & tích hợp API AI",
      "Không gian làm đồ án nhóm & kiểm thử phần mềm theo quy trình Agile",
    ],
    practicalActivities: [
      "Xây dựng ứng dụng Web Full-stack, hệ thống quản lý & chatbot RAG",
      "Thiết kế cơ sở dữ liệu, kiểm thử hộp đen/hộp trắng & triển khai server",
    ],
    relatedMajorsText: "CNTT · Kỹ thuật phần mềm · Trí tuệ nhân tạo",
    majorLinks: [
      { code: "7480201", label: "CNTT (7480201)" },
      { code: "7480103", label: "Kỹ thuật phần mềm (7480103)" },
      { code: "7480107", label: "Trí tuệ nhân tạo (7480107)" },
    ],
    quickPrompts: [
      "Sinh viên CNTT & AI thực hành những công nghệ nào trong phòng Lab?",
      "Đồ án môn học & đồ án tốt nghiệp ngành CNTT làm những gì?",
    ],
    aiQuestion:
      "Phòng Lab CNTT, Phần mềm và Trí tuệ nhân tạo tại Đại học Nguyễn Trãi hỗ trợ sinh viên thực hành những môn và dự án nào?",
    icon: Cpu,
  },
  {
    id: "elec-lab",
    badge: "Thí nghiệm",
    badgeClass: "bg-amber-50 text-amber-800 ring-1 ring-amber-200/80",
    capacityLabel: "Xưởng thực hành kỹ thuật",
    title: "Xưởng & Lab Kỹ thuật điện",
    summary:
      "Không gian thực hành mạch điện, thiết bị đo lường, PLC và mô hình điều khiển tự động phục vụ rèn luyện tay nghề chuyên ngành.",
    equipmentHighlights: [
      "Bàn thí nghiệm mạch điện – điện tử, máy hiện sóng & đồng hồ đo số",
      "Bộ thực hành điều khiển lập trình PLC, cảm biến & khí cụ điện",
      "Trang bị quy trình an toàn điện và mô hình hệ thống điện công nghiệp",
    ],
    practicalActivities: [
      "Đo kiểm thông số mạch, lắp đặt tủ điện điều khiển cơ bản",
      "Lập trình tự động hóa & vận hành mô hình thiết bị điện",
    ],
    relatedMajorsText: "Kỹ thuật điện (mã ngành 7520201)",
    majorLinks: [{ code: "7520201", label: "Kỹ thuật điện (7520201)" }],
    quickPrompts: [
      "Sinh viên Kỹ thuật điện thực hành những thiết bị nào tại xưởng?",
      "Cơ hội việc làm ngành Kỹ thuật điện sau khi tốt nghiệp?",
    ],
    aiQuestion:
      "Sinh viên ngành Kỹ thuật điện tại Đại học Nguyễn Trãi được thực hành trên những thiết bị và mô hình nào?",
    icon: Zap,
  },
  {
    id: "dorm-club",
    badge: "Tiện ích",
    badgeClass: "bg-sky-50 text-sky-700 ring-1 ring-sky-200/80",
    capacityLabel: "Đời sống sinh viên",
    title: "Khu thảo luận, Ký túc xá & Thể chất",
    summary:
      "Hỗ trợ làm việc nhóm, sinh hoạt câu lạc bộ học thuật – thể thao và điều kiện lưu trú thuận lợi cho tân sinh viên.",
    equipmentHighlights: [
      "Không gian sinh hoạt chung cho câu lạc bộ học thuật, công nghệ & kỹ năng",
      "Khu rèn luyện thể chất, sân bãi thể thao & hoạt động ngoại khóa",
      "Hỗ trợ tư vấn chỗ ở, ký túc xá và thủ tục nhập học cho tân sinh viên",
    ],
    practicalActivities: [
      "Sinh hoạt CLB chuyên môn, giải đấu thể thao & hội thảo hướng nghiệp",
      "Kết nối cố vấn học tập và mạng lưới sinh viên các khóa",
    ],
    relatedMajorsText: "Tân sinh viên & Nội trú toàn trường",
    majorLinks: [
      { code: "7480201", label: "CNTT (7480201)" },
      { code: "7340101", label: "QTKD (7340101)" },
    ],
    quickPrompts: [
      "Tân sinh viên năm nhất cần chuẩn bị gì khi nhập học & ở nội trú?",
      "Trường có những hoạt động câu lạc bộ và hỗ trợ sinh viên nào?",
    ],
    aiQuestion:
      "Thông tin về ký túc xá, khu tự học nhóm và đời sống sinh viên năm nhất tại Đại học Nguyễn Trãi như thế nào?",
    icon: Home,
  },
];

const FACULTY_SUPPORTS: FacultySupportItem[] = [
  {
    id: "teaching-quality",
    badge: "Chuyên môn",
    badgeClass: "bg-blue-50 text-blue-700 ring-1 ring-blue-200/80",
    metric: "Đội ngũ chuẩn đào tạo",
    title: "Giảng viên giàu kinh nghiệm",
    summary:
      "Đội ngũ giảng viên tâm huyết, cập nhật kiến thức chuyên ngành và phương pháp hướng dẫn gắn liền với thực tế.",
    aiQuestion:
      "Phương pháp giảng dạy và hỗ trợ sinh viên của giảng viên tại Đại học Nguyễn Trãi có điểm gì nổi bật?",
    icon: GraduationCap,
  },
  {
    id: "capstone-guide",
    badge: "Đồng hành",
    badgeClass: "bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200/80",
    metric: "1-1 hướng dẫn đồ án",
    title: "Hướng dẫn đồ án & Nghiên cứu",
    summary:
      "Giảng viên theo sát từ bài tập lớn từng học kỳ đến đồ án chuyên ngành và khóa luận tốt nghiệp.",
    aiQuestion:
      "Lộ trình học tập, làm đồ án chuyên ngành và đồ án tốt nghiệp của sinh viên được hướng dẫn như thế nào?",
    icon: FolderGit2,
  },
  {
    id: "internship-enterprise",
    badge: "Thực tập",
    badgeClass: "bg-amber-50 text-amber-800 ring-1 ring-amber-200/80",
    metric: "Học kỳ doanh nghiệp",
    title: "Thực tập tốt nghiệp thực tế",
    summary:
      "Kết nối môi trường làm việc doanh nghiệp giúp sinh viên cọ xát quy trình dự án, tích lũy kinh nghiệm trước khi ra trường.",
    aiQuestion:
      "Chương trình thực tập tốt nghiệp và kết nối doanh nghiệp của Đại học Nguyễn Trãi diễn ra như thế nào?",
    icon: Compass,
  },
  {
    id: "career-skills",
    badge: "Nghề nghiệp",
    badgeClass: "bg-teal-50 text-teal-700 ring-1 ring-teal-200/80",
    metric: "Kỹ năng & Portfolio",
    title: "Kỹ năng nghề nghiệp & Việc làm",
    summary:
      "Rèn luyện kỹ năng làm việc nhóm, viết CV, phỏng vấn và hoàn thiện sản phẩm thực tế ngay trên ghế nhà trường.",
    aiQuestion:
      "Cơ hội việc làm và hỗ trợ định hướng nghề nghiệp sau khi tốt nghiệp tại Đại học Nguyễn Trãi ra sao?",
    icon: Briefcase,
  },
];

const JOURNEY_STAGES: JourneyStage[] = [
  {
    year: "Năm 1",
    phase: "Nhập môn & Nền tảng",
    focus: "Làm quen môi trường đại học, tư duy nền tảng & kỹ năng số",
    supportDetails: [
      "Cố vấn học tập hướng dẫn đăng ký tín chỉ và phương pháp học đại học",
      "Học các học phần đại cương, ngoại ngữ và nhập môn ngành",
    ],
    aiQuestion:
      "Sinh viên năm nhất tại Đại học Nguyễn Trãi sẽ học những gì và được hỗ trợ như thế nào?",
  },
  {
    year: "Năm 2",
    phase: "Cơ sở ngành & Thực hành Lab",
    focus: "Nắm chắc kiến thức cốt lõi và bắt đầu làm bài tập lớn theo nhóm",
    supportDetails: [
      "Thực hành chuyên sâu tại phòng Lab CNTT, xưởng điện hoặc mô phỏng kinh doanh",
      "Xây dựng các đồ án môn học đầu tiên dưới sự hướng dẫn của giảng viên",
    ],
    aiQuestion:
      "Chương trình cơ sở ngành năm 2 của sinh viên Đại học Nguyễn Trãi có nhiều giờ thực hành không?",
  },
  {
    year: "Năm 3",
    phase: "Chuyên ngành & Dự án",
    focus: "Đi sâu chuyên ngành hẹp và tích lũy sản phẩm thực tế",
    supportDetails: [
      "Thực hiện đồ án chuyên ngành, nghiên cứu ứng dụng và seminar học thuật",
      "Định hướng vị trí nghề nghiệp phù hợp với năng lực từng sinh viên",
    ],
    aiQuestion:
      "Năm 3 sinh viên được chọn hướng chuyên ngành và làm đồ án như thế nào?",
  },
  {
    year: "Năm 4",
    phase: "Thực tập & Tốt nghiệp",
    focus:
      "Thực tập doanh nghiệp (TTTN), hoàn thiện đồ án tốt nghiệp & sẵn sàng đi làm",
    supportDetails: [
      "Tham gia thực tập tại doanh nghiệp/đơn vị đối tác theo đúng chuyên ngành",
      "Giảng viên hướng dẫn hoàn thiện báo cáo, sản phẩm và bảo vệ tốt nghiệp",
    ],
    aiQuestion:
      "Kỳ thực tập tốt nghiệp và bảo vệ đồ án năm 4 tại Đại học Nguyễn Trãi được tổ chức ra sao?",
  },
];

export default function CampusHighlights() {
  const navigate = useNavigate();
  const [selectedFacilityId, setSelectedFacilityId] = useState<string>(
    FACILITIES[1].id
  );
  const [selectedYearIdx, setSelectedYearIdx] = useState<number>(0);

  const selectedFacility =
    FACILITIES.find((f) => f.id === selectedFacilityId) || FACILITIES[0];
  const selectedStage = JOURNEY_STAGES[selectedYearIdx] || JOURNEY_STAGES[0];

  const triggerAiQuestion = (question: string) => {
    window.dispatchEvent(
      new CustomEvent("open-ai-chat", {
        detail: {
          question,
          autoSend: true,
        },
      })
    );
  };

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-6">
      {/* =====================================================
1. CƠ SỞ VẬT CHẤT & KHÔNG GIAN THỰC HÀNH
      ===================================================== */}
      <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs md:p-8">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-blue-700">
              Môi trường đào tạo · Đại học Nguyễn Trãi
            </p>
            <h2 className="mt-1 text-2xl font-bold text-slate-900 md:text-3xl">
              Cơ sở vật chất &amp; Không gian thực hành
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">
              Chọn một khu vực bên dưới để xem chi tiết trang thiết bị, ngành
              đào tạo liên quan và đặt câu hỏi trực tiếp với Trợ lý AI.
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate("/majors")}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50/70 px-4 py-2.5 text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
          >
            <span>Xem ngành đào tạo</span>
            <ArrowRight size={14} />
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FACILITIES.map((item) => {
            const Icon = item.icon;
            const active = item.id === selectedFacility.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedFacilityId(item.id)}
                className={`flex flex-col justify-between rounded-2xl border p-5 text-left transition-all duration-200 ${
                  active
                    ? "border-blue-600 bg-blue-50/40 shadow-sm ring-1 ring-blue-600/20"
                    : "border-slate-200/80 bg-white hover:-translate-y-0.5 hover:border-slate-300 hover:bg-slate-50/60"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`flex h-10 w-10 items-center justify-center rounded-xl transition ${
                        active
                          ? "bg-blue-700 text-white"
                          : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      <Icon size={19} />
                    </span>
                    <span
                      className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${item.badgeClass}`}
                    >
                      {item.badge}
                    </span>
                  </div>

                  <p className="mt-3 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                    {item.capacityLabel}
                  </p>
                  <h3 className="mt-0.5 text-base font-bold text-slate-900">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-5 text-slate-600">
                    {item.summary}
                  </p>
                </div>

                <p
                  className={`mt-4 text-[11px] font-semibold ${
                    active ? "text-blue-700" : "text-slate-500"
                  }`}
                >
                  {active
                    ? "● Đang xem chi tiết bên dưới"
                    : "Bấm để xem chi tiết →"}
                </p>
              </button>
            );
          })}
        </div>

        <div className="mt-6 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-5 md:p-6">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-200/70 pb-4 md:flex-row md:items-center">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-lg bg-blue-700 px-2.5 py-0.5 text-[11px] font-bold text-white">
                  {selectedFacility.badge}
                </span>
                <h3 className="text-lg font-bold text-slate-900">
                  {selectedFacility.title}
                </h3>
              </div>
              <p className="mt-1 text-xs text-slate-600">
                Phù hợp nhóm ngành:{" "}
                <span className="font-semibold text-blue-800">
                  {selectedFacility.relatedMajorsText}
                </span>
              </p>
            </div>

            <button
              type="button"
              onClick={() => triggerAiQuestion(selectedFacility.aiQuestion)}
              className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-xl bg-blue-700 px-4 py-2.5 text-xs font-semibold text-white shadow-2xs transition hover:bg-blue-800"
            >
              <Bot size={15} />
              <span>Hỏi AI khu vực này</span>
            </button>
          </div>

          <div className="mt-4 grid gap-4 lg:grid-cols-12">
            <div className="rounded-xl border border-slate-200/80 bg-white p-4 lg:col-span-5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Trang thiết bị &amp; Hạ tầng
              </p>
              <ul className="mt-3 space-y-2">
                {selectedFacility.equipmentHighlights.map((point) => (
                  <li
                    key={point}
                    className="flex items-start gap-2 text-xs leading-5 text-slate-700"
                  >
                    <CheckCircle2
                      size={14}
                      className="mt-0.5 shrink-0 text-blue-600"
                    />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-white p-4 lg:col-span-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Hoạt động học tập &amp; Thực hành
                </p>
                <ul className="mt-3 space-y-2">
                  {selectedFacility.practicalActivities.map((act) => (
                    <li
                      key={act}
                      className="flex items-start gap-2 text-xs leading-5 text-slate-700"
                    >
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-400" />
                      <span>{act}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-4 border-t border-slate-100 pt-3">
                <p className="text-[11px] font-semibold text-slate-400">
                  Chương trình ngành liên quan:
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {selectedFacility.majorLinks.map((m) => (
                    <button
                      key={m.code}
                      type="button"
                      onClick={() => navigate(`/majors/${m.code}`)}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition hover:border-blue-600 hover:bg-blue-700 hover:text-white"
                    >
                      {m.label} →
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200/80 bg-white p-4 lg:col-span-3">
              <p className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-amber-700">
                <Sparkles size={13} className="text-amber-500" />
                <span>Hỏi nhanh AI</span>
              </p>
              <div className="mt-3 space-y-2">
                {selectedFacility.quickPrompts.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => triggerAiQuestion(q)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 p-2.5 text-left text-xs leading-5 text-slate-700 transition hover:border-amber-300 hover:bg-amber-50/50 hover:text-slate-900"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================
2. ĐỘI NGŨ GIẢNG VIÊN & ĐỒNG HÀNH SINH VIÊN
      ===================================================== */}
      <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs md:p-8">
        <div className="border-b border-slate-100 pb-6">
          <p className="text-xs font-bold uppercase tracking-wider text-blue-700">
            Con người &amp; Học thuật · Đại học Nguyễn Trãi
          </p>
          <h2 className="mt-1 text-2xl font-bold text-slate-900 md:text-3xl">
            Đội ngũ giảng viên &amp; Đồng hành sinh viên
          </h2>
          <p className="mt-1.5 text-sm text-slate-600">
            Bấm trực tiếp vào từng mục hoặc từng năm học bên dưới để hỏi AI về
            lộ trình đào tạo, làm đồ án và cơ hội nghề nghiệp.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FACULTY_SUPPORTS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 transition duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-xs"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                      <Icon size={19} />
                    </span>
                    <span
                      className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${item.badgeClass}`}
                    >
                      {item.badge}
                    </span>
                  </div>

                  <p className="mt-3 text-[11px] font-semibold text-slate-400">
                    {item.metric}
                  </p>
                  <h3 className="mt-0.5 text-base font-bold text-slate-900">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-5 text-slate-600">
                    {item.summary}
                  </p>
                </div>

                <div className="mt-4 border-t border-slate-100 pt-3">
                  <button
                    type="button"
                    onClick={() => triggerAiQuestion(item.aiQuestion)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 transition hover:text-blue-900"
                  >
                    <Bot size={13} />
                    <span>Hỏi AI về mục này →</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-6 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-5 md:p-6">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Lộ trình đào tạo &amp; hỗ trợ sinh viên (4 năm · 8 học kỳ)
              </p>
              <p className="mt-0.5 text-sm font-bold text-slate-900">
                Đồng hành từ nhập môn đến thực tập doanh nghiệp &amp; tốt nghiệp
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {JOURNEY_STAGES.map((stage, idx) => {
                const isSelected = idx === selectedYearIdx;
                return (
                  <button
                    key={stage.year}
                    type="button"
                    onClick={() => setSelectedYearIdx(idx)}
                    className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
                      isSelected
                        ? "bg-blue-700 text-white shadow-2xs"
                        : "border border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:text-blue-700"
                    }`}
                  >
                    {stage.year}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-4 flex flex-col justify-between gap-4 rounded-xl border border-slate-200/80 bg-white p-4 md:flex-row md:items-center">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-900">
                  {selectedStage.year}
                </span>
                <h4 className="text-sm font-bold text-slate-900">
                  {selectedStage.phase}
                </h4>
                <span className="text-xs text-slate-500">
                  — {selectedStage.focus}
                </span>
              </div>

              <ul className="mt-2 space-y-1">
                {selectedStage.supportDetails.map((detail) => (
                  <li
                    key={detail}
                    className="flex items-center gap-2 text-xs text-slate-600"
                  >
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-blue-600" />
                    <span>{detail}</span>
                  </li>
                ))}
              </ul>
            </div>

            <button
              type="button"
              onClick={() => triggerAiQuestion(selectedStage.aiQuestion)}
              className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-xl bg-amber-500 px-3.5 py-2 text-xs font-bold text-slate-950 shadow-2xs transition hover:bg-amber-400"
            >
              <Bot size={14} />
              <span>Hỏi AI về {selectedStage.year}</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}