import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Bot,
  BookOpen,
  GraduationCap,
  ClipboardCheck,
  Sparkles,
} from "lucide-react";

type KnowledgeBlock = "Đại cương" | "Cơ sở ngành" | "Chuyên ngành";

interface CourseItem {
  code: string;
  name: string;
  credits: number;
  semester: number;
  block: KnowledgeBlock;
}

interface Major {
  code: string;
  name: string;
  shortName: string;
  description: string;
  totalCredits: number;
  duration: string;
  subjects: string[];
  curriculum: CourseItem[];
  combinations: { code: string; name: string }[];
  tuition: string;
  admissionMethods: string[];
}

const majors: Major[] = [
  {
    code: "7480201",
    name: "Công nghệ thông tin",
    shortName: "CNTT",
    description:
      "Đào tạo kiến thức và kỹ năng về lập trình, cơ sở dữ liệu, mạng máy tính, công nghệ phần mềm và trí tuệ nhân tạo tại Đại học Nguyễn Trãi.",
    totalCredits: 135,
    duration: "4 năm (8 học kỳ)",
    subjects: [
      "Lập trình",
      "Cơ sở dữ liệu",
      "Mạng máy tính",
      "Công nghệ phần mềm",
      "Trí tuệ nhân tạo",
    ],
    curriculum: [
      { code: "MATH101", name: "Giải tích & Đại số tuyến tính", credits: 3, semester: 1, block: "Đại cương" },
      { code: "IT102", name: "Toán rời rạc", credits: 3, semester: 2, block: "Đại cương" },
      { code: "IT201", name: "Nhập môn Lập trình", credits: 3, semester: 1, block: "Cơ sở ngành" },
      { code: "IT202", name: "Cấu trúc dữ liệu & Giải thuật", credits: 4, semester: 2, block: "Cơ sở ngành" },
      { code: "IT203", name: "Hệ quản trị Cơ sở dữ liệu", credits: 3, semester: 3, block: "Cơ sở ngành" },
      { code: "IT204", name: "Mạng máy tính & Truyền thông", credits: 3, semester: 3, block: "Cơ sở ngành" },
      { code: "IT301", name: "Công nghệ phần mềm", credits: 3, semester: 4, block: "Chuyên ngành" },
      { code: "IT302", name: "Phát triển ứng dụng Web", credits: 3, semester: 5, block: "Chuyên ngành" },
      { code: "IT303", name: "Nhập môn Trí tuệ nhân tạo", credits: 3, semester: 5, block: "Chuyên ngành" },
      { code: "IT401", name: "An toàn & Bảo mật thông tin", credits: 3, semester: 6, block: "Chuyên ngành" },
    ],
    combinations: [
      { code: "A00", name: "Toán, Vật lý, Hóa học" },
      { code: "A01", name: "Toán, Vật lý, Tiếng Anh" },
      { code: "D01", name: "Toán, Ngữ văn, Tiếng Anh" },
    ],
    tuition: "500.000 – 800.000đ/tín chỉ (~10 triệu đồng/học kỳ)",
    admissionMethods: [
      "Xét điểm thi tốt nghiệp THPT",
      "Xét học bạ THPT",
      "Xét tuyển thẳng theo quy định của nhà trường",
    ],
  },
  {
    code: "7480103",
    name: "Kỹ thuật phần mềm",
    shortName: "KT phần mềm",
    description:
      "Đào tạo về quy trình phát triển phần mềm, phân tích và thiết kế hệ thống, kiểm thử phần mềm và quản lý dự án phần mềm tại Đại học Nguyễn Trãi.",
    totalCredits: 138,
    duration: "4 năm (8 học kỳ)",
    subjects: [
      "Quy trình phát triển phần mềm",
      "Phân tích & thiết kế hệ thống",
      "Lập trình ứng dụng",
      "Kiểm thử phần mềm",
      "Quản lý dự án phần mềm",
    ],
    curriculum: [
      { code: "MATH101", name: "Toán cao cấp & Xác suất thống kê", credits: 3, semester: 1, block: "Đại cương" },
      { code: "SE102", name: "Tư duy tính toán & Thuật toán", credits: 3, semester: 1, block: "Đại cương" },
      { code: "SE201", name: "Lập trình hướng đối tượng (OOP)", credits: 3, semester: 2, block: "Cơ sở ngành" },
      { code: "SE202", name: "Cơ sở dữ liệu nâng cao", credits: 3, semester: 3, block: "Cơ sở ngành" },
      { code: "SE203", name: "Phân tích & Thiết kế hệ thống thông tin", credits: 3, semester: 3, block: "Cơ sở ngành" },
      { code: "SE301", name: "Quy trình phát triển phần mềm Agile/Scrum", credits: 3, semester: 4, block: "Chuyên ngành" },
      { code: "SE302", name: "Kiến trúc & Thiết kế phần mềm", credits: 3, semester: 5, block: "Chuyên ngành" },
      { code: "SE303", name: "Kiểm thử & Đảm bảo chất lượng phần mềm", credits: 3, semester: 5, block: "Chuyên ngành" },
      { code: "SE304", name: "Phát triển ứng dụng di động & đa nền tảng", credits: 3, semester: 6, block: "Chuyên ngành" },
      { code: "SE401", name: "Quản lý dự án phần mềm", credits: 3, semester: 6, block: "Chuyên ngành" },
    ],
    combinations: [
      { code: "A00", name: "Toán, Vật lý, Hóa học" },
      { code: "A01", name: "Toán, Vật lý, Tiếng Anh" },
      { code: "D01", name: "Toán, Ngữ văn, Tiếng Anh" },
    ],
    tuition: "500.000 – 800.000đ/tín chỉ (~10 triệu đồng/học kỳ)",
    admissionMethods: [
      "Xét điểm thi tốt nghiệp THPT",
      "Xét học bạ THPT",
      "Xét tuyển thẳng theo quy định của nhà trường",
    ],
  },
  {
    code: "7480107",
    name: "Trí tuệ nhân tạo",
    shortName: "AI",
    description:
      "Đào tạo các kiến thức về học máy, xử lý dữ liệu, thị giác máy tính và các ứng dụng của trí tuệ nhân tạo tại Đại học Nguyễn Trãi.",
    totalCredits: 138,
    duration: "4 năm (8 học kỳ)",
    subjects: [
      "Học máy (Machine Learning)",
      "Xử lý dữ liệu lớn",
      "Thị giác máy tính",
      "Xử lý ngôn ngữ tự nhiên",
      "Ứng dụng trí tuệ nhân tạo",
    ],
    curriculum: [
      { code: "MATH105", name: "Đại số tuyến tính & Giải tích cho AI", credits: 4, semester: 1, block: "Đại cương" },
      { code: "MATH106", name: "Xác suất thống kê & Tối ưu hóa", credits: 3, semester: 2, block: "Đại cương" },
      { code: "AI201", name: "Lập trình Python cho Khoa học dữ liệu", credits: 3, semester: 2, block: "Cơ sở ngành" },
      { code: "AI202", name: "Cấu trúc dữ liệu & Giải thuật nâng cao", credits: 3, semester: 3, block: "Cơ sở ngành" },
      { code: "AI203", name: "Cơ sở dữ liệu & Kho dữ liệu", credits: 3, semester: 3, block: "Cơ sở ngành" },
      { code: "AI301", name: "Học máy (Machine Learning)", credits: 4, semester: 4, block: "Chuyên ngành" },
      { code: "AI302", name: "Học sâu (Deep Learning)", credits: 4, semester: 5, block: "Chuyên ngành" },
      { code: "AI303", name: "Xử lý ngôn ngữ tự nhiên (NLP)", credits: 3, semester: 5, block: "Chuyên ngành" },
      { code: "AI304", name: "Thị giác máy tính (Computer Vision)", credits: 3, semester: 6, block: "Chuyên ngành" },
      { code: "AI401", name: "Xử lý dữ liệu lớn & Triển khai mô hình AI", credits: 3, semester: 6, block: "Chuyên ngành" },
    ],
    combinations: [
      { code: "A00", name: "Toán, Vật lý, Hóa học" },
      { code: "A01", name: "Toán, Vật lý, Tiếng Anh" },
      { code: "D01", name: "Toán, Ngữ văn, Tiếng Anh" },
    ],
    tuition: "500.000 – 800.000đ/tín chỉ (~10 triệu đồng/học kỳ)",
    admissionMethods: [
      "Xét điểm thi tốt nghiệp THPT",
      "Xét học bạ THPT",
      "Xét tuyển thẳng theo quy định của nhà trường",
    ],
  },
  {
    code: "7340101",
    name: "Quản trị kinh doanh",
    shortName: "QTKD",
    description:
      "Cung cấp kiến thức về quản trị doanh nghiệp, marketing, tài chính doanh nghiệp, quản trị nhân sự và quản lý hoạt động kinh doanh tại Đại học Nguyễn Trãi.",
    totalCredits: 130,
    duration: "4 năm (8 học kỳ)",
    subjects: [
      "Quản trị doanh nghiệp",
      "Marketing",
      "Tài chính doanh nghiệp",
      "Quản trị nhân sự",
      "Quản lý hoạt động kinh doanh",
    ],
    curriculum: [
      { code: "ECON101", name: "Kinh tế vi mô", credits: 3, semester: 1, block: "Đại cương" },
      { code: "ECON102", name: "Kinh tế vĩ mô", credits: 3, semester: 2, block: "Đại cương" },
      { code: "BA201", name: "Quản trị học đại cương", credits: 3, semester: 2, block: "Cơ sở ngành" },
      { code: "BA202", name: "Nguyên lý kế toán", credits: 3, semester: 3, block: "Cơ sở ngành" },
      { code: "BA203", name: "Luật kinh doanh", credits: 3, semester: 3, block: "Cơ sở ngành" },
      { code: "BA301", name: "Marketing căn bản & Quản trị thương hiệu", credits: 3, semester: 4, block: "Chuyên ngành" },
      { code: "BA302", name: "Tài chính doanh nghiệp", credits: 3, semester: 4, block: "Chuyên ngành" },
      { code: "BA303", name: "Quản trị nguồn nhân lực", credits: 3, semester: 5, block: "Chuyên ngành" },
      { code: "BA304", name: "Quản trị vận hành & Chuỗi cung ứng", credits: 3, semester: 5, block: "Chuyên ngành" },
      { code: "BA401", name: "Quản trị chiến lược & Khởi sự kinh doanh", credits: 3, semester: 6, block: "Chuyên ngành" },
    ],
    combinations: [
      { code: "A00", name: "Toán, Vật lý, Hóa học" },
      { code: "A01", name: "Toán, Vật lý, Tiếng Anh" },
      { code: "D01", name: "Toán, Ngữ văn, Tiếng Anh" },
      { code: "C00", name: "Ngữ văn, Lịch sử, Địa lý" },
    ],
    tuition: "500.000 – 800.000đ/tín chỉ (~10 triệu đồng/học kỳ)",
    admissionMethods: [
      "Xét điểm thi tốt nghiệp THPT",
      "Xét học bạ THPT",
      "Xét tuyển thẳng theo quy định của nhà trường",
    ],
  },
  {
    code: "7520201",
    name: "Kỹ thuật điện",
    shortName: "KTĐ",
    description:
      "Đào tạo kiến thức về hệ thống điện, thiết bị điện, kỹ thuật điều khiển và các ứng dụng của kỹ thuật điện trong công nghiệp tại Đại học Nguyễn Trãi.",
    totalCredits: 140,
    duration: "4 năm (8 học kỳ)",
    subjects: [
      "Hệ thống điện",
      "Thiết bị điện",
      "Kỹ thuật điều khiển",
      "Mạch điện & điện tử",
      "Ứng dụng kỹ thuật điện công nghiệp",
    ],
    curriculum: [
      { code: "PHYS101", name: "Vật lý đại cương (Điện - Từ)", credits: 3, semester: 1, block: "Đại cương" },
      { code: "MATH103", name: "Toán kỹ thuật & Phương trình vi phân", credits: 3, semester: 2, block: "Đại cương" },
      { code: "EE201", name: "Lý thuyết mạch điện", credits: 4, semester: 2, block: "Cơ sở ngành" },
      { code: "EE202", name: "Điện tử tương tự & Điện tử số", credits: 3, semester: 3, block: "Cơ sở ngành" },
      { code: "EE203", name: "Đo lường điện & Cảm biến", credits: 3, semester: 3, block: "Cơ sở ngành" },
      { code: "EE301", name: "Máy điện & Khí cụ điện", credits: 3, semester: 4, block: "Chuyên ngành" },
      { code: "EE302", name: "Cung cấp điện & Hệ thống điện", credits: 4, semester: 5, block: "Chuyên ngành" },
      { code: "EE303", name: "Lý thuyết điều khiển tự động", credits: 3, semester: 5, block: "Chuyên ngành" },
      { code: "EE304", name: "Điều khiển lập trình PLC & SCADA", credits: 3, semester: 6, block: "Chuyên ngành" },
      { code: "EE401", name: "An toàn điện & Tự động hóa công nghiệp", credits: 3, semester: 6, block: "Chuyên ngành" },
    ],
    combinations: [
      { code: "A00", name: "Toán, Vật lý, Hóa học" },
      { code: "A01", name: "Toán, Vật lý, Tiếng Anh" },
    ],
    tuition: "500.000 – 800.000đ/tín chỉ (~10 triệu đồng/học kỳ)",
    admissionMethods: [
      "Xét điểm thi tốt nghiệp THPT",
      "Xét học bạ THPT",
      "Xét tuyển thẳng theo quy định của nhà trường",
    ],
  },
];

export default function MajorDetail() {
  const navigate = useNavigate();
  const { code } = useParams();
  const [selectedBlock, setSelectedBlock] = useState<"ALL" | KnowledgeBlock>("ALL");

  const major = majors.find((item) => item.code === code);

  const filteredCurriculum = useMemo(() => {
    if (!major) return [];
    return selectedBlock === "ALL"
      ? major.curriculum
      : major.curriculum.filter((course) => course.block === selectedBlock);
  }, [major, selectedBlock]);

  const filteredCreditsTotal = useMemo(() => {
    return filteredCurriculum.reduce((sum, c) => sum + c.credits, 0);
  }, [filteredCurriculum]);

  if (!major) {
    return (
      <div className="min-h-screen bg-slate-50/90">
        <div className="mx-auto max-w-7xl px-6 py-20 text-center">
          <h1 className="text-3xl font-bold text-slate-900">
            Không tìm thấy ngành học
          </h1>

          <p className="mt-3 text-slate-500">
            Mã ngành không tồn tại trong hệ thống Đại học Nguyễn Trãi.
          </p>

          <button
            type="button"
            onClick={() => navigate("/majors")}
            className="mt-6 rounded-xl bg-blue-700 px-6 py-3 font-semibold text-white transition hover:bg-blue-800"
          >
            Quay lại ngành đào tạo
          </button>
        </div>
      </div>
    );
  }

  const handleAskAiAboutMajor = (customQuestion?: string) => {
    const question =
      customQuestion ||
      `Tư vấn cho tôi thông tin tuyển sinh, mã ngành ${major.code}, tổ hợp xét tuyển và học phí ngành ${major.name} tại Đại học Nguyễn Trãi năm 2026.`;
    window.dispatchEvent(
      new CustomEvent("open-ai-chat", {
        detail: { question, autoSend: true },
      })
    );
  };

  return (
    <div className="min-h-screen bg-slate-50/90">
      {/* HERO */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-800 via-blue-700 to-indigo-800 text-white">
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-white/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 left-1/3 h-80 w-80 rounded-full bg-indigo-400/20 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-6 py-14 md:py-16">
          <button
            type="button"
            onClick={() => navigate("/majors")}
            className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-blue-100 transition hover:text-white"
          >
            <ArrowLeft size={16} />
            <span>Quay lại ngành đào tạo</span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-blue-50">
              <Sparkles size={12} className="text-amber-300" />
              <span>Đại học Nguyễn Trãi · {major.shortName}</span>
            </span>
            <span className="rounded-full border border-amber-300/35 bg-amber-400/15 px-3 py-1 font-mono text-xs font-bold text-amber-200">
              Mã ngành: {major.code}
            </span>
          </div>

          <h1 className="mt-4 text-4xl font-bold tracking-tight md:text-5xl">
            {major.name}
          </h1>

          <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-blue-100/95">
            <span>
              Khối lượng:{" "}
              <span className="font-semibold text-white">
                {major.totalCredits} tín chỉ
              </span>
            </span>
            <span>•</span>
            <span>
              Thời gian đào tạo:{" "}
              <span className="font-semibold text-white">{major.duration}</span>
            </span>
          </div>
        </div>
      </section>

      {/* CONTENT */}
      <section className="mx-auto max-w-7xl px-6 py-12">
        <div className="grid gap-8 lg:grid-cols-3">
          {/* Main content */}
          <div className="space-y-6 lg:col-span-2">
            <div className="rounded-2xl border border-slate-200/90 bg-white p-8 shadow-xs">
              <h2 className="text-2xl font-bold text-slate-900">
                Giới thiệu ngành
              </h2>
              <p className="mt-4 leading-8 text-slate-600">
                {major.description}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200/90 bg-white p-8 shadow-xs">
              <h2 className="text-2xl font-bold text-slate-900">
                Nội dung đào tạo chính
              </h2>
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {major.subjects.map((subject) => (
                  <div
                    key={subject}
                    className="rounded-xl border border-slate-200/80 bg-slate-50/80 px-4 py-3 transition hover:border-blue-200 hover:bg-blue-50/40"
                  >
                    <p className="text-sm font-medium text-slate-700">
                      {subject}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* KHUNG CHƯƠNG TRÌNH ĐÀO TẠO (HỌC PHẦN TIÊU BIỂU) */}
            <div className="rounded-2xl border border-slate-200/90 bg-white p-8 shadow-xs">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <h2 className="flex items-center gap-2 text-2xl font-bold text-slate-900">
                    <BookOpen size={22} className="text-blue-700" />
                    <span>Khung chương trình đào tạo</span>
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Danh mục học phần tiêu biểu ({major.totalCredits} tín chỉ •{" "}
                    {major.duration})
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    handleAskAiAboutMajor(
                      `Cho tôi biết thêm về chương trình đào tạo và các môn học ngành ${major.name} (${major.code}) tại Đại học Nguyễn Trãi.`
                    )
                  }
                  className="inline-flex w-fit items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50/80 px-3.5 py-2 text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
                >
                  <Bot size={15} />
                  <span>Hỏi AI về môn học</span>
                </button>
              </div>

              {/* Bộ lọc khối kiến thức & tổng tín chỉ nhóm đang xem */}
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-2">
                  {(
                    ["ALL", "Đại cương", "Cơ sở ngành", "Chuyên ngành"] as const
                  ).map((block) => (
                    <button
                      key={block}
                      type="button"
                      onClick={() => setSelectedBlock(block)}
                      className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                        selectedBlock === block
                          ? "bg-blue-700 text-white shadow-2xs"
                          : "border border-slate-200 bg-slate-50 text-slate-600 hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                      }`}
                    >
                      {block === "ALL" ? "Tất cả khối" : block}
                    </button>
                  ))}
                </div>

                <span className="text-xs font-medium text-slate-500">
                  {filteredCurriculum.length} học phần ·{" "}
                  <strong className="text-slate-900">
                    {filteredCreditsTotal} tín chỉ
                  </strong>{" "}
                  (nhóm hiển thị)
                </span>
              </div>

              {/* Bảng học phần */}
              <div className="mt-5 overflow-x-auto rounded-xl border border-slate-200/90">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="bg-gradient-to-r from-blue-800 to-indigo-800 text-xs font-semibold uppercase tracking-wider text-white">
                      <th className="px-4 py-3">STT</th>
                      <th className="px-4 py-3">Mã HP</th>
                      <th className="px-4 py-3">Tên học phần</th>
                      <th className="px-4 py-3 text-center">Tín chỉ</th>
                      <th className="px-4 py-3 text-center">Học kỳ</th>
                      <th className="px-4 py-3">Khối kiến thức</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredCurriculum.map((course, index) => (
                      <tr
                        key={course.code}
                        className="transition hover:bg-blue-50/30"
                      >
                        <td className="px-4 py-3 text-slate-500">
                          {index + 1}
                        </td>
                        <td className="px-4 py-3 font-mono text-xs font-semibold text-slate-700">
                          {course.code}
                        </td>
                        <td className="px-4 py-3 font-medium text-slate-800">
                          {course.name}
                        </td>
                        <td className="px-4 py-3 text-center font-semibold text-slate-800">
                          {course.credits}
                        </td>
                        <td className="px-4 py-3 text-center text-slate-500">
                          HK{course.semester}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                              course.block === "Đại cương"
                                ? "bg-slate-100 text-slate-700"
                                : course.block === "Cơ sở ngành"
                                ? "bg-amber-50 text-amber-800 ring-1 ring-amber-200/70"
                                : "bg-blue-50 text-blue-700 ring-1 ring-blue-200/70"
                            }`}
                          >
                            {course.block}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200/90 bg-white p-8 shadow-xs">
              <h2 className="text-2xl font-bold text-slate-900">
                Tổ hợp &amp; Phương thức xét tuyển 2026
              </h2>

              <div className="mt-6">
                <p className="text-sm font-semibold text-slate-700">
                  Tổ hợp xét tuyển tham khảo:
                </p>
                <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {major.combinations.map((combo) => (
                    <div
                      key={combo.code}
                      className="rounded-xl border border-blue-200/70 bg-blue-50/60 p-4"
                    >
                      <p className="text-base font-bold text-blue-800">
                        {combo.code}
                      </p>
                      <p className="mt-1 text-xs text-slate-600">
                        {combo.name}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-6">
                <p className="text-sm font-semibold text-slate-700">
                  Phương thức xét tuyển:
                </p>
                <ul className="mt-3 space-y-2">
                  {major.admissionMethods.map((method) => (
                    <li
                      key={method}
                      className="flex items-center gap-2 text-sm text-slate-600"
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-blue-700" />
                      {method}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-700">
                <GraduationCap size={16} />
                <span>Đại học Nguyễn Trãi</span>
              </div>

              <p className="mt-3 text-sm font-medium text-slate-500">Mã ngành</p>
              <p className="mt-1 font-mono text-2xl font-bold text-slate-900">
                {major.code}
              </p>

              <div className="my-5 border-t border-slate-100" />

              <p className="text-sm font-medium text-slate-500">Ngành đào tạo</p>
              <p className="mt-1 font-semibold text-slate-900">{major.name}</p>

              <div className="my-5 border-t border-slate-100" />

              <p className="text-sm font-medium text-slate-500">
                Khối lượng &amp; Thời gian
              </p>
              <p className="mt-1 text-sm font-semibold text-slate-800">
                {major.totalCredits} tín chỉ • {major.duration}
              </p>

              <div className="my-5 border-t border-slate-100" />

              <p className="text-sm font-medium text-slate-500">
                Học phí tham khảo
              </p>
              <p className="mt-1 text-sm font-bold text-blue-800">
                {major.tuition}
              </p>

              <div className="mt-6 space-y-2.5">
                <button
                  type="button"
                  onClick={() => handleAskAiAboutMajor()}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 py-3 text-sm font-semibold text-white shadow-2xs transition hover:bg-blue-800"
                >
                  <Bot size={18} />
                  <span>Hỏi AI về ngành này</span>
                </button>

                <button
                  type="button"
                  onClick={() => navigate("/admissions")}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-blue-200 bg-blue-50/80 px-4 py-2.5 text-sm font-semibold text-blue-700 transition hover:bg-blue-100"
                >
                  <ClipboardCheck size={17} />
                  <span>Tính điểm &amp; Đăng ký tư vấn</span>
                </button>
              </div>
            </div>

            <div className="rounded-2xl border border-blue-200/70 bg-gradient-to-br from-blue-50/90 to-indigo-50/70 p-6">
              <p className="font-bold text-slate-900">Cần tư vấn thêm?</p>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Đặt câu hỏi trực tiếp cho Trợ lý tuyển sinh AI hoặc tính điểm
                tổ hợp và đăng ký tư vấn tại Đại học Nguyễn Trãi.
              </p>
              <button
                type="button"
                onClick={() => navigate("/admissions")}
                className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-blue-700 transition hover:text-blue-900"
              >
                <span>Xem thông tin tuyển sinh →</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}