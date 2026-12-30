import { useMemo, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import {
  GraduationCap,
  FileCheck2,
  Calculator,
  Sparkles,
  Bot,
  ArrowRight,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Send,
  Layers,
  Wallet,
  ClipboardList,
} from "lucide-react";

interface AdmissionMethod {
  number: string;
  title: string;
  description: string;
}

interface SubjectCombination {
  code: string;
  subjects: string;
  majors: string;
}

interface NoticeItem {
  title: string;
  description: string;
}

interface MajorRecommendation {
  code: string;
  name: string;
  combinations: string[];
  minRefScore: number;
  career: string;
}

type LeadStatus = "NEW" | "CONTACTED" | "SUBMITTED";

interface AdmissionLeadPayload {
  id: string;
  name: string;
  note: string;
  phone: string;
  email: string;
  majorCode: string;
  majorName: string;
  status: LeadStatus;
  submittedAt: string;
}

type SectionId =
  | "phuong-thuc"
  | "to-hop"
  | "hoc-phi"
  | "ho-so"
  | "quy-doi-diem";

type ViewMode = SectionId | "all";

interface QuickJumpItem {
  id: SectionId;
  badge: string;
  label: string;
}

const LEADS_STORAGE_KEY = "tt_admin_leads_2026";
const ADMIN_SYNC_EVENT = "tt-admin-store-updated";

const quickJumpItems: QuickJumpItem[] = [
  { id: "phuong-thuc", badge: "01", label: "Phương thức xét tuyển" },
  { id: "to-hop", badge: "02", label: "Tổ hợp xét tuyển" },
  { id: "hoc-phi", badge: "03", label: "Học phí" },
  { id: "ho-so", badge: "04", label: "Hồ sơ & lưu ý" },
  { id: "quy-doi-diem", badge: "05", label: "Tính điểm & quy đổi" },
];

const admissionMethods: AdmissionMethod[] = [
  {
    number: "01",
    title: "Xét tuyển theo kết quả thi tốt nghiệp THPT",
    description:
      "Thí sinh sử dụng kết quả kỳ thi tốt nghiệp THPT để đăng ký xét tuyển vào ngành đào tạo theo quy định tuyển sinh.",
  },
  {
    number: "02",
    title: "Xét tuyển theo học bạ",
    description:
      "Thí sinh sử dụng kết quả học tập THPT theo điều kiện và tiêu chí xét tuyển được công bố trong thông tin tuyển sinh.",
  },
  {
    number: "03",
    title: "Xét tuyển thẳng",
    description:
      "Thực hiện xét tuyển đối với các đối tượng đủ điều kiện theo quy định tuyển sinh hiện hành của nhà trường.",
  },
];

const subjectCombinations: SubjectCombination[] = [
  {
    code: "A00",
    subjects: "Toán · Vật lý · Hóa học",
    majors: "Áp dụng cho tất cả 5 ngành đào tạo",
  },
  {
    code: "A01",
    subjects: "Toán · Vật lý · Tiếng Anh",
    majors: "Áp dụng cho tất cả 5 ngành đào tạo",
  },
  {
    code: "D01",
    subjects: "Toán · Ngữ văn · Tiếng Anh",
    majors: "CNTT, Kỹ thuật phần mềm, Trí tuệ nhân tạo, Quản trị kinh doanh",
  },
  {
    code: "C00",
    subjects: "Ngữ văn · Lịch sử · Địa lý",
    majors: "Tư vấn định hướng & ngành phù hợp khối xã hội/quản lý",
  },
];

const MAJOR_CATALOG: MajorRecommendation[] = [
  {
    code: "7480201",
    name: "Công nghệ thông tin",
    combinations: ["A00", "A01", "D01"],
    minRefScore: 21,
    career: "Phát triển phần mềm, quản trị hệ thống, dữ liệu & ứng dụng web",
  },
  {
    code: "7480103",
    name: "Kỹ thuật phần mềm",
    combinations: ["A00", "A01", "D01"],
    minRefScore: 21.5,
    career: "Thiết kế, kiểm thử, triển khai và vận hành hệ thống phần mềm",
  },
  {
    code: "7480107",
    name: "Trí tuệ nhân tạo",
    combinations: ["A00", "A01", "D01"],
    minRefScore: 22,
    career: "Xử lý dữ liệu, học máy, trợ lý AI và giải pháp thông minh",
  },
  {
    code: "7340101",
    name: "Quản trị kinh doanh",
    combinations: ["A00", "A01", "D01", "C00"],
    minRefScore: 20.5,
    career: "Quản trị vận hành, marketing, phát triển kinh doanh & khởi nghiệp",
  },
  {
    code: "7520201",
    name: "Kỹ thuật điện",
    combinations: ["A00", "A01"],
    minRefScore: 20,
    career: "Hệ thống điện, tự động hóa, thiết bị đo lường & năng lượng",
  },
];

const notices: NoticeItem[] = [
  {
    title: "Thông tin hồ sơ",
    description:
      "Thí sinh chuẩn bị thông tin cá nhân, thông tin học tập (học bạ THPT hoặc giấy chứng nhận kết quả thi) và các giấy tờ liên quan theo phương thức xét tuyển.",
  },
  {
    title: "Kiểm tra điều kiện",
    description:
      "Thí sinh cần kiểm tra điều kiện xét tuyển và tổ hợp môn tương ứng với ngành đăng ký trước khi nộp hồ sơ.",
  },
  {
    title: "Theo dõi thông báo",
    description:
      "Thí sinh cần thường xuyên theo dõi thông báo tuyển sinh chính thức của Đại học Nguyễn Trãi để cập nhật mốc thời gian và yêu cầu hồ sơ.",
  },
];

function convertIeltsToScore10(ieltsValue: number): number | null {
  if (Number.isNaN(ieltsValue) || ieltsValue < 5.0 || ieltsValue > 9.0) {
    return null;
  }
  if (ieltsValue >= 7.0) return 10;
  if (ieltsValue >= 6.5) return 9.5;
  if (ieltsValue >= 6.0) return 9.0;
  if (ieltsValue >= 5.5) return 8.5;
  return 8.0;
}

function convertToeflToScore10(toeflValue: number): number | null {
  if (Number.isNaN(toeflValue) || toeflValue < 46 || toeflValue > 120) {
    return null;
  }
  if (toeflValue >= 94) return 10;
  if (toeflValue >= 79) return 9.5;
  if (toeflValue >= 65) return 9.0;
  if (toeflValue >= 53) return 8.5;
  return 8.0;
}

function parseScoreInRange(raw: string, min: number, max: number): number | null {
  if (!raw.trim()) return null;
  const val = Number(raw);
  if (Number.isNaN(val) || val < min || val > max) return null;
  return val;
}

function formatSubmittedAtNow(): string {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  const hh = String(now.getHours()).padStart(2, "0");
  const min = String(now.getMinutes()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd} ${hh}:${min}`;
}

async function pushLeadToAdmin(payload: {
  fullName: string;
  phone: string;
  email: string;
  preferredCombination: string;
  scoreSummary: string;
  interestedMajor: MajorRecommendation;
  note: string;
}) {
  const noteParts: string[] = [];
  if (payload.scoreSummary) {
    noteParts.push(`Điểm: ${payload.scoreSummary}`);
  }
  noteParts.push(`Tổ hợp: ${payload.preferredCombination}`);
  if (payload.email.trim()) {
    noteParts.push(`Email: ${payload.email.trim()}`);
  }
  if (payload.note.trim()) {
    noteParts.push(payload.note.trim());
  }

  const createdLead: AdmissionLeadPayload = {
    id: `lead-${Date.now()}`,
    name: payload.fullName,
    note: noteParts.join(" · "),
    phone: payload.phone,
    email: payload.email.trim() || "chua.capnhat@ntu.edu.vn",
    majorCode: payload.interestedMajor.code,
    majorName: payload.interestedMajor.name,
    status: "NEW",
    submittedAt: formatSubmittedAtNow(),
  };

  if (typeof window !== "undefined") {
    try {
      const raw = localStorage.getItem(LEADS_STORAGE_KEY);
      const currentList: AdmissionLeadPayload[] = raw ? JSON.parse(raw) : [];
      const nextList = Array.isArray(currentList)
        ? [createdLead, ...currentList]
        : [createdLead];
      localStorage.setItem(LEADS_STORAGE_KEY, JSON.stringify(nextList));
      window.dispatchEvent(new Event(ADMIN_SYNC_EVENT));
    } catch {
      // Bỏ qua nếu localStorage bị chặn
    }
  }

  try {
    await fetch("http://localhost:3011/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(createdLead),
    });
  } catch {
    // Đã ghi vào tt_admin_leads_2026 thành công để Admin cập nhật tức thì
  }

  return createdLead;
}

export default function Admissions() {
  const navigate = useNavigate();

  const [viewMode, setViewMode] = useState<ViewMode>("phuong-thuc");

  const [scores, setScores] = useState({
    math: "",
    literature: "",
    physics: "",
    chemistry: "",
    english: "",
    bonus: "",
  });
  const [certType, setCertType] = useState<"NONE" | "IELTS" | "TOEFL">("NONE");
  const [certScore, setCertScore] = useState("");
  const [selectedComboFilter, setSelectedComboFilter] = useState<string>("ALL");

  const [leadForm, setLeadForm] = useState({
    fullName: "",
    phone: "",
    email: "",
    interestedMajorCode: MAJOR_CATALOG[0].code,
    note: "",
  });
  const [isSubmittingLead, setIsSubmittingLead] = useState(false);
  const [leadSubmittedMessage, setLeadSubmittedMessage] = useState<string | null>(
    null
  );
  const [leadErrorMessage, setLeadErrorMessage] = useState<string | null>(null);

  const selectedMajorObj = useMemo(() => {
    return (
      MAJOR_CATALOG.find((m) => m.code === leadForm.interestedMajorCode) ||
      MAJOR_CATALOG[0]
    );
  }, [leadForm.interestedMajorCode]);

  const handleOpenChatWithQuestion = (question?: string) => {
    if (question) {
      window.dispatchEvent(
        new CustomEvent("open-ai-chat", {
          detail: { question, autoSend: true },
        })
      );
    } else {
      window.dispatchEvent(new Event("open-ai-chat"));
    }
  };

  const handleSelectSection = (id: SectionId, scrollToTarget = false) => {
    setViewMode(id);
    if (scrollToTarget) {
      requestAnimationFrame(() => {
        const el =
          document.getElementById("noi-dung-muc") || document.getElementById(id);
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    }
  };

  const handleScoreChange = (field: keyof typeof scores, value: string) => {
    setScores((prev) => ({ ...prev, [field]: value }));
  };

  const handleResetCalculator = () => {
    setScores({
      math: "",
      literature: "",
      physics: "",
      chemistry: "",
      english: "",
      bonus: "",
    });
    setCertType("NONE");
    setCertScore("");
  };

  const mathNum = parseScoreInRange(scores.math, 0, 10);
  const litNum = parseScoreInRange(scores.literature, 0, 10);
  const physNum = parseScoreInRange(scores.physics, 0, 10);
  const chemNum = parseScoreInRange(scores.chemistry, 0, 10);
  const engExamNum = parseScoreInRange(scores.english, 0, 10);
  const bonusNum = parseScoreInRange(scores.bonus, 0, 2.75) ?? 0;

  const convertedCertScore =
    certType === "IELTS"
      ? convertIeltsToScore10(Number(certScore))
      : certType === "TOEFL"
      ? convertToeflToScore10(Number(certScore))
      : null;

  const effectiveEnglish =
    engExamNum !== null && convertedCertScore !== null
      ? Math.max(engExamNum, convertedCertScore)
      : convertedCertScore !== null
      ? convertedCertScore
      : engExamNum;

  const totalA00 =
    mathNum !== null && physNum !== null && chemNum !== null
      ? Number(Math.min(30, mathNum + physNum + chemNum + bonusNum).toFixed(2))
      : null;

  const totalA01 =
    mathNum !== null && physNum !== null && effectiveEnglish !== null
      ? Number(
          Math.min(30, mathNum + physNum + effectiveEnglish + bonusNum).toFixed(
            2
          )
        )
      : null;

  const totalD01 =
    mathNum !== null && litNum !== null && effectiveEnglish !== null
      ? Number(
          Math.min(30, mathNum + litNum + effectiveEnglish + bonusNum).toFixed(2)
        )
      : null;

  const comparisonScore = useMemo(() => {
    if (selectedComboFilter === "A00" && totalA00 !== null) return totalA00;
    if (selectedComboFilter === "A01" && totalA01 !== null) return totalA01;
    if (selectedComboFilter === "D01" && totalD01 !== null) return totalD01;

    const validTotals = [totalA00, totalA01, totalD01].filter(
      (v): v is number => v !== null
    );
    if (validTotals.length === 0) return null;
    return Math.max(...validTotals);
  }, [selectedComboFilter, totalA00, totalA01, totalD01]);

  const scoreSummaryText = useMemo(() => {
    const parts: string[] = [];
    if (totalA00 !== null) parts.push(`A00: ${totalA00}`);
    if (totalA01 !== null) parts.push(`A01: ${totalA01}`);
    if (totalD01 !== null) parts.push(`D01: ${totalD01}`);
    if (bonusNum > 0) parts.push(`Ưu tiên: +${bonusNum}`);
    return parts.join(" · ");
  }, [totalA00, totalA01, totalD01, bonusNum]);

  const recommendedMajors = useMemo(() => {
    return MAJOR_CATALOG.filter((m) =>
      selectedComboFilter === "ALL"
        ? true
        : m.combinations.includes(selectedComboFilter)
    ).map((m) => {
      let fitLabel = "Phù hợp tham khảo";
      let fitBadgeClass =
        "bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200/80";

      if (comparisonScore !== null) {
        if (comparisonScore >= m.minRefScore + 1.5) {
          fitLabel = "Rất phù hợp";
          fitBadgeClass = "bg-blue-50 text-blue-700 ring-1 ring-blue-200/80";
        } else if (comparisonScore >= m.minRefScore - 0.5) {
          fitLabel = "Khả năng cao";
          fitBadgeClass =
            "bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200/80";
        } else {
          fitLabel = "Cần bứt phá thêm";
          fitBadgeClass =
            "bg-amber-50 text-amber-800 ring-1 ring-amber-200/80";
        }
      }

      return { ...m, fitLabel, fitBadgeClass };
    });
  }, [selectedComboFilter, comparisonScore]);

  const handleAskAiWithCalculatedScores = () => {
    const summary = scoreSummaryText
      ? `Điểm tổ hợp dự kiến của tôi là ${scoreSummaryText} (ngành quan tâm: ${selectedMajorObj.name}). Hãy tư vấn ngành phù hợp và phương thức xét tuyển năm 2026 tại Đại học Nguyễn Trãi.`
      : `Hãy tư vấn cho tôi cách tính điểm tổ hợp A00, A01, D01 và chọn ngành ${selectedMajorObj.name} năm 2026 tại Đại học Nguyễn Trãi.`;

    handleOpenChatWithQuestion(summary);
  };

  const handleLeadSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleanName = leadForm.fullName.trim();
    const cleanPhone = leadForm.phone.trim();

    if (!cleanName || !cleanPhone || isSubmittingLead) {
      return;
    }

    const digitsOnly = cleanPhone.replace(/\D/g, "");
    if (digitsOnly.length < 9) {
      setLeadErrorMessage(
        "Vui lòng nhập số điện thoại hợp lệ (ít nhất 9 chữ số)."
      );
      return;
    }

    setIsSubmittingLead(true);
    setLeadSubmittedMessage(null);
    setLeadErrorMessage(null);

    try {
      await pushLeadToAdmin({
        fullName: cleanName,
        phone: cleanPhone,
        email: leadForm.email,
        preferredCombination:
          selectedComboFilter === "ALL" ? "A00 / A01 / D01" : selectedComboFilter,
        scoreSummary: scoreSummaryText,
        interestedMajor: selectedMajorObj,
        note: leadForm.note,
      });

      setLeadSubmittedMessage(
        `Đã gửi hồ sơ đăng ký tư vấn ngành "${selectedMajorObj.name}" (${selectedMajorObj.code}) cho ${cleanName}. Hồ sơ đã được ghi nhận vào danh sách Thí sinh tiềm năng (Leads).`
      );
      setLeadForm((prev) => ({
        ...prev,
        fullName: "",
        phone: "",
        email: "",
        note: "",
      }));
    } catch {
      setLeadErrorMessage(
        "Có lỗi khi lưu hồ sơ tư vấn. Vui lòng thử lại sau."
      );
    } finally {
      setIsSubmittingLead(false);
    }
  };

  const showMethodSection = viewMode === "all" || viewMode === "phuong-thuc";
  const showComboSection = viewMode === "all" || viewMode === "to-hop";
  const showTuitionSection = viewMode === "all" || viewMode === "hoc-phi";
  const showDocsSection = viewMode === "all" || viewMode === "ho-so";
  const showCalcSection = viewMode === "all" || viewMode === "quy-doi-diem";

  return (
    <div className="min-h-screen bg-slate-50/90">
      {/* =====================================================
          HERO ĐỒNG BỘ XANH HOÀNG GIA - CHÀM
      ===================================================== */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-800 via-blue-700 to-indigo-800 text-white">
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-white/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 left-1/3 h-80 w-80 rounded-full bg-indigo-400/20 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-6 py-14 md:py-16">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-amber-200 backdrop-blur-xs">
              <Sparkles size={13} className="text-amber-300" />
              <span>Tuyển sinh đại học 2026 · Đại học Nguyễn Trãi</span>
            </div>

            <h1 className="mt-4 text-4xl font-bold leading-tight tracking-tight md:text-5xl">
              Thông tin tuyển sinh
            </h1>

            <p className="mt-4 max-w-2xl text-base leading-7 text-blue-100/95 md:text-lg">
              Tìm hiểu thông tin về phương thức xét tuyển, tổ hợp xét tuyển,
              học phí, hồ sơ và công cụ tính điểm, gợi ý ngành &amp; đăng ký tư
              vấn tại Đại học Nguyễn Trãi.
            </p>
          </div>
        </div>
      </section>

      {/* =====================================================
          MAIN CONTENT
      ===================================================== */}
      <main className="mx-auto max-w-7xl px-6 py-10 md:py-12">
        {/* OVERVIEW CARDS */}
        <section className="grid gap-5 md:grid-cols-3">
          <div className="group rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-700 transition-colors group-hover:bg-blue-700 group-hover:text-white">
              <GraduationCap size={21} />
            </div>

            <h2 className="mt-4 text-lg font-bold text-slate-900">
              Ngành đào tạo
            </h2>

            <p className="mt-1.5 text-sm leading-6 text-slate-600">
              Khám phá danh sách ngành đào tạo và thông tin chi tiết của từng
              ngành.
            </p>

            <button
              type="button"
              onClick={() => navigate("/majors")}
              className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-blue-700 transition hover:text-blue-900"
            >
              <span>Xem ngành đào tạo</span>
              <ArrowRight size={15} />
            </button>
          </div>

          <div className="group rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-700 transition-colors group-hover:bg-blue-700 group-hover:text-white">
              <FileCheck2 size={21} />
            </div>

            <h2 className="mt-4 text-lg font-bold text-slate-900">
              Phương thức xét tuyển
            </h2>

            <p className="mt-1.5 text-sm leading-6 text-slate-600">
              Tìm hiểu các phương thức xét tuyển được áp dụng trong mùa tuyển
              sinh.
            </p>

            <button
              type="button"
              onClick={() => handleSelectSection("phuong-thuc", true)}
              className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-blue-700 transition hover:text-blue-900"
            >
              <span>Xem chi tiết</span>
              <ArrowRight size={15} />
            </button>
          </div>

          <div className="group rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-700 transition-colors group-hover:bg-blue-700 group-hover:text-white">
              <Calculator size={21} />
            </div>

            <h2 className="mt-4 text-lg font-bold text-slate-900">
              Tính điểm &amp; Gợi ý ngành 2026
            </h2>

            <p className="mt-1.5 text-sm leading-6 text-slate-600">
              Tính điểm tổ hợp, xem ngành phù hợp và gửi đăng ký tư vấn thẳng
              tới hệ thống quản trị.
            </p>

            <button
              type="button"
              onClick={() => handleSelectSection("quy-doi-diem", true)}
              className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-blue-700 transition hover:text-blue-900"
            >
              <span>Tính điểm &amp; Đăng ký ngay</span>
              <ArrowRight size={15} />
            </button>
          </div>
        </section>

        {/* THANH CHỌN TỪNG MỤC TRUY CẬP (01 - 05 + TẤT CẢ) */}
        <nav
          id="noi-dung-muc"
          aria-label="Chọn mục tuyển sinh"
          className="mt-8 flex scroll-mt-6 flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/90 bg-white p-3.5 shadow-xs"
        >
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Danh mục:
            </span>
            {quickJumpItems.map((item) => {
              const isActive = viewMode === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectSection(item.id, false)}
                  className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition sm:text-sm ${
                    isActive
                      ? "bg-blue-700 text-white shadow-2xs"
                      : "bg-slate-50 text-slate-700 hover:bg-blue-50 hover:text-blue-700"
                  }`}
                >
                  <span
                    className={`rounded-md px-1.5 py-0.5 text-[11px] font-bold ${
                      isActive
                        ? "bg-white/20 text-white"
                        : "bg-blue-100 text-blue-700"
                    }`}
                  >
                    {item.badge}
                  </span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setViewMode("all")}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition sm:text-sm ${
              viewMode === "all"
                ? "bg-slate-900 text-white shadow-2xs"
                : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            <Layers size={14} />
            <span>Xem tất cả</span>
          </button>
        </nav>

        {/* 01. PHƯƠNG THỨC XÉT TUYỂN */}
        {showMethodSection && (
          <section
            id="phuong-thuc"
            className="mt-8 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs md:p-8"
          >
            <div className="max-w-3xl">
              <span className="inline-block rounded-md bg-blue-50 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-blue-700">
                Mục 01
              </span>

              <h2 className="mt-2 text-2xl font-bold text-slate-900 md:text-3xl">
                Phương thức xét tuyển
              </h2>

              <p className="mt-3 leading-7 text-slate-600">
                Thông tin về các phương thức xét tuyển giúp thí sinh lựa chọn
                hình thức đăng ký phù hợp với hồ sơ của mình.
              </p>
            </div>

            <div className="mt-6 grid gap-5 lg:grid-cols-3">
              {admissionMethods.map((method) => (
                <div
                  key={method.number}
                  className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-6 transition hover:border-blue-200 hover:bg-white"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-700 text-sm font-bold text-white shadow-2xs">
                    {method.number}
                  </div>

                  <h3 className="mt-4 text-lg font-bold leading-7 text-slate-900">
                    {method.title}
                  </h3>

                  <p className="mt-2.5 text-sm leading-6 text-slate-600">
                    {method.description}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 02. TỔ HỢP XÉT TUYỂN */}
        {showComboSection && (
          <section
            id="to-hop"
            className="mt-8 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs md:p-8"
          >
            <div className="max-w-3xl">
              <span className="inline-block rounded-md bg-blue-50 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-blue-700">
                Mục 02
              </span>

              <h2 className="mt-2 text-2xl font-bold text-slate-900 md:text-3xl">
                Tổ hợp xét tuyển
              </h2>

              <p className="mt-3 leading-7 text-slate-600">
                Các tổ hợp môn được sử dụng trong xét tuyển được trình bày để
                thí sinh thuận tiện theo dõi.
              </p>
            </div>

            <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
              {subjectCombinations.map((combination) => (
                <div
                  key={combination.code}
                  className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md"
                >
                  <span className="inline-block rounded-lg bg-blue-50 px-3 py-1 text-2xl font-bold text-blue-700">
                    {combination.code}
                  </span>

                  <div className="mt-4 border-t border-slate-100 pt-4">
                    <p className="text-sm font-semibold text-slate-900">
                      {combination.subjects}
                    </p>
                    <p className="mt-1.5 text-xs leading-5 text-slate-500">
                      {combination.majors}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 03. HỌC PHÍ */}
        {showTuitionSection && (
          <section
            id="hoc-phi"
            className="mt-8 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs md:p-8"
          >
            <div className="grid gap-8 lg:grid-cols-[1fr_360px] lg:items-center">
              <div>
                <span className="inline-block rounded-md bg-blue-50 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-blue-700">
                  Mục 03
                </span>

                <h2 className="mt-2 text-2xl font-bold text-slate-900 md:text-3xl">
                  Học phí tham khảo
                </h2>

                <p className="mt-3 max-w-2xl leading-7 text-slate-600">
                  Mức học phí dự kiến năm 2026 khoảng{" "}
                  <span className="font-semibold text-blue-800">
                    500.000 – 800.000đ/tín chỉ
                  </span>{" "}
                  (tương đương khoảng{" "}
                  <span className="font-semibold text-slate-900">
                    10 triệu đồng/học kỳ
                  </span>
                  ), tùy theo ngành đào tạo và số tín chỉ đăng ký từng học kỳ.
                </p>

                <p className="mt-2.5 max-w-2xl text-sm leading-6 text-slate-500">
                  Thí sinh nên theo dõi thông báo chính thức của nhà trường để
                  cập nhật mức học phí áp dụng cho từng chương trình đào tạo.
                </p>
              </div>

              <div className="rounded-2xl border border-blue-100 bg-blue-50/70 p-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-700 text-white">
                  <Wallet size={19} />
                </div>

                <p className="mt-3.5 text-sm font-bold text-slate-900">
                  Tra cứu học phí theo ngành
                </p>

                <p className="mt-1.5 text-xs leading-6 text-slate-600">
                  Mức học phí có thể thay đổi theo chương trình đào tạo và chính
                  sách của nhà trường.
                </p>

                <button
                  type="button"
                  onClick={() =>
                    handleOpenChatWithQuestion(
                      "Học phí năm 2026 của các ngành tại Đại học Nguyễn Trãi được tính như thế nào?"
                    )
                  }
                  className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-blue-700 transition hover:text-blue-900"
                >
                  <Bot size={14} />
                  <span>Hỏi AI về học phí →</span>
                </button>
              </div>
            </div>
          </section>
        )}

        {/* 04. HỒ SƠ */}
        {showDocsSection && (
          <section
            id="ho-so"
            className="mt-8 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs md:p-8"
          >
            <div className="max-w-3xl">
              <span className="inline-block rounded-md bg-blue-50 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-blue-700">
                Mục 04
              </span>

              <h2 className="mt-2 text-2xl font-bold text-slate-900 md:text-3xl">
                Hồ sơ và lưu ý
              </h2>

              <p className="mt-3 leading-7 text-slate-600">
                Thí sinh cần chuẩn bị đầy đủ thông tin và giấy tờ theo phương
                thức xét tuyển đã lựa chọn.
              </p>
            </div>

            <div className="mt-6 space-y-4">
              {notices.map((notice, index) => (
                <div
                  key={notice.title}
                  className="flex gap-4 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-5"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-700 text-sm font-bold text-white">
                    {index + 1}
                  </div>

                  <div>
                    <h3 className="font-bold text-slate-900">
                      {notice.title}
                    </h3>

                    <p className="mt-1 text-sm leading-6 text-slate-600">
                      {notice.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 05. TÍNH ĐIỂM, GỢI Ý NGÀNH & ĐĂNG KÝ TƯ VẤN */}
        {showCalcSection && (
          <section
            id="quy-doi-diem"
            className="mt-8 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs md:p-8"
          >
            <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-6 md:flex-row md:items-end">
              <div className="max-w-3xl">
                <span className="inline-flex items-center gap-1.5 rounded-md bg-blue-50 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-blue-700">
                  <ClipboardList size={13} />
                  <span>Mục 05 · Công cụ hỗ trợ thí sinh</span>
                </span>

                <h2 className="mt-2 text-2xl font-bold text-slate-900 md:text-3xl">
                  Tính điểm tổ hợp, Gợi ý ngành &amp; Đăng ký tư vấn 2026
                </h2>

                <p className="mt-2.5 text-sm leading-6 text-slate-600">
                  Nhập điểm các môn (thang 10) hoặc chứng chỉ ngoại ngữ để tính
                  tổ hợp, lọc ngành phù hợp và gửi đăng ký nhận tư vấn tuyển
                  sinh trực tiếp.
                </p>
              </div>

              <button
                type="button"
                onClick={handleResetCalculator}
                className="inline-flex w-fit items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
              >
                <RotateCcw size={14} />
                <span>Xóa dữ liệu nhập</span>
              </button>
            </div>

            {/* BƯỚC 1: NHẬP ĐIỂM CÁC MÔN (THANG 10) */}
            <div className="mt-6 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-5 md:p-6">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                1. Điểm các môn học &amp; Ưu tiên (Thang 0 – 10)
              </h3>

              <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
                {[
                  { key: "math", label: "Toán", max: 10 },
                  { key: "literature", label: "Ngữ văn", max: 10 },
                  { key: "physics", label: "Vật lý", max: 10 },
                  { key: "chemistry", label: "Hóa học", max: 10 },
                  { key: "english", label: "Tiếng Anh", max: 10 },
                  { key: "bonus", label: "Ưu tiên (0–2.75)", max: 2.75 },
                ].map((subject) => (
                  <div
                    key={subject.key}
                    className="rounded-xl border border-slate-200/90 bg-white p-3.5 shadow-2xs"
                  >
                    <label className="block text-xs font-semibold text-slate-700">
                      {subject.label}
                    </label>
                    <input
                      type="number"
                      min="0"
                      max={subject.max}
                      step="0.05"
                      placeholder={
                        subject.key === "bonus" ? "0 – 2.75" : "0 – 10"
                      }
                      value={scores[subject.key as keyof typeof scores]}
                      onChange={(e) =>
                        handleScoreChange(
                          subject.key as keyof typeof scores,
                          e.target.value
                        )
                      }
                      className="mt-2 w-full rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm font-semibold text-slate-900 outline-none transition focus:border-blue-600 focus:bg-white focus:ring-2 focus:ring-blue-100"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* BƯỚC 2: QUY ĐỔI CHỨNG CHỈ TIẾNG ANH THAM KHẢO */}
            <div className="mt-5 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-5 md:p-6">
              <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  2. Quy đổi chứng chỉ Tiếng Anh sang điểm môn Tiếng Anh (Tùy
                  chọn)
                </h3>
                {convertedCertScore !== null && (
                  <span className="inline-flex w-fit items-center rounded-full bg-blue-100 px-3 py-1 text-xs font-bold text-blue-800">
                    Điểm quy đổi tham khảo: {convertedCertScore}/10
                  </span>
                )}
              </div>

              <div className="mt-4 grid gap-4 md:grid-cols-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Loại chứng chỉ
                  </label>
                  <select
                    value={certType}
                    onChange={(e) => {
                      setCertType(e.target.value as "NONE" | "IELTS" | "TOEFL");
                      setCertScore("");
                    }}
                    className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-800 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                  >
                    <option value="NONE">Không sử dụng chứng chỉ</option>
                    <option value="IELTS">IELTS Academic (5.0 – 9.0)</option>
                    <option value="TOEFL">TOEFL iBT (46 – 120)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    {certType === "IELTS"
                      ? "Điểm IELTS (5.0 – 9.0)"
                      : certType === "TOEFL"
                      ? "Điểm TOEFL iBT (46 – 120)"
                      : "Điểm chứng chỉ"}
                  </label>
                  <input
                    type="number"
                    disabled={certType === "NONE"}
                    step={certType === "IELTS" ? "0.5" : "1"}
                    min={certType === "IELTS" ? "5.0" : "46"}
                    max={certType === "IELTS" ? "9.0" : "120"}
                    placeholder={
                      certType === "IELTS"
                        ? "VD: 6.5"
                        : certType === "TOEFL"
                        ? "VD: 80"
                        : "Chọn chứng chỉ trước"
                    }
                    value={certScore}
                    onChange={(e) => setCertScore(e.target.value)}
                    className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
                  />
                </div>

                <div className="flex items-center rounded-xl border border-blue-100 bg-blue-50/70 p-3.5 text-xs leading-5 text-blue-950">
                  Nếu có chứng chỉ hợp lệ, hệ thống tự lấy điểm cao hơn giữa điểm
                  quy đổi và điểm môn Tiếng Anh để tính tổ hợp A01 &amp; D01.
                </div>
              </div>
            </div>

            {/* KẾT QUẢ TỔNG ĐIỂM 3 TỔ HỢP */}
            <div className="mt-6 grid gap-4 md:grid-cols-3">
              {[
                {
                  code: "A00",
                  formula: "Toán + Vật lý + Hóa học",
                  total: totalA00,
                  note: "Xét cả 5 ngành đào tạo",
                },
                {
                  code: "A01",
                  formula: "Toán + Vật lý + Tiếng Anh",
                  total: totalA01,
                  note: "Xét cả 5 ngành đào tạo",
                },
                {
                  code: "D01",
                  formula: "Toán + Ngữ văn + Tiếng Anh",
                  total: totalD01,
                  note: "CNTT, KTPM, AI, QTKD",
                },
              ].map((item) => (
                <div
                  key={item.code}
                  className="rounded-2xl border border-blue-200/70 bg-gradient-to-br from-blue-50/90 via-white to-indigo-50/60 p-5 shadow-2xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-base font-bold text-blue-800">
                      Tổ hợp {item.code}
                    </span>
                    <span className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                      Thang 30
                    </span>
                  </div>

                  <p className="mt-1 text-xs text-slate-600">{item.formula}</p>

                  <p className="mt-4 text-3xl font-bold text-slate-900">
                    {item.total !== null ? `${item.total} điểm` : "—"}
                  </p>

                  <p className="mt-1.5 text-xs text-slate-500">{item.note}</p>
                </div>
              ))}
            </div>

            {/* BƯỚC 3: GỢI Ý NGÀNH PHÙ HỢP THEO TỔ HỢP & ĐIỂM */}
            <div className="mt-6 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-5 md:p-6">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                    3. Gợi ý ngành đào tạo phù hợp
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    Lọc theo tổ hợp xét tuyển hoặc bấm &ldquo;Chọn ngành
                    này&rdquo; để điền vào form đăng ký tư vấn.
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {["ALL", "A00", "A01", "D01", "C00"].map((combo) => (
                    <button
                      key={combo}
                      type="button"
                      onClick={() => setSelectedComboFilter(combo)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                        selectedComboFilter === combo
                          ? "bg-blue-700 text-white"
                          : "border border-slate-200 bg-white text-slate-600 hover:bg-blue-50 hover:text-blue-700"
                      }`}
                    >
                      {combo === "ALL" ? "Tất cả tổ hợp" : combo}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-4 grid gap-3.5 md:grid-cols-2 lg:grid-cols-3">
                {recommendedMajors.map((major) => {
                  const isSelected = leadForm.interestedMajorCode === major.code;
                  return (
                    <div
                      key={major.code}
                      className={`flex flex-col justify-between rounded-xl border bg-white p-4 transition ${
                        isSelected
                          ? "border-blue-600 ring-2 ring-blue-100"
                          : "border-slate-200/90 hover:border-blue-200"
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[11px] font-semibold text-slate-400">
                            Mã: {major.code}
                          </span>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${major.fitBadgeClass}`}
                          >
                            {major.fitLabel}
                          </span>
                        </div>

                        <h4 className="mt-2 text-sm font-bold text-slate-900">
                          {major.name}
                        </h4>
                        <p className="mt-1 text-xs leading-5 text-slate-600">
                          {major.career}
                        </p>
                      </div>

                      <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs">
                        <span className="font-medium text-slate-500">
                          Tổ hợp: {major.combinations.join(", ")}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setLeadForm((prev) => ({
                              ...prev,
                              interestedMajorCode: major.code,
                            }))
                          }
                          className="font-semibold text-blue-700 transition hover:text-blue-900"
                        >
                          {isSelected ? "Đã chọn ✓" : "Chọn ngành →"}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* BƯỚC 4: ĐĂNG KÝ NHẬN TƯ VẤN */}
            <div className="mt-6 rounded-2xl border border-blue-200/70 bg-blue-50/45 p-5 md:p-6">
              <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-blue-900">
                    4. Đăng ký nhận tư vấn tuyển sinh 2026
                  </h3>
                  <p className="mt-1 text-xs text-slate-600">
                    Điền thông tin liên hệ, ngành quan tâm và ghi chú; hồ sơ sẽ
                    được chuyển tới bộ phận tư vấn tuyển sinh Đại học Nguyễn
                    Trãi.
                  </p>
                </div>
                {scoreSummaryText && (
                  <span className="inline-flex w-fit items-center gap-1 rounded-lg bg-amber-100 px-3 py-1.5 text-xs font-bold text-amber-950 ring-1 ring-amber-300/70">
                    <span>Điểm đã tính: {scoreSummaryText}</span>
                  </span>
                )}
              </div>

              {leadSubmittedMessage && (
                <div className="mt-4 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800">
                  <CheckCircle2 size={16} className="mt-0.5 shrink-0" />
                  <span>{leadSubmittedMessage}</span>
                </div>
              )}

              {leadErrorMessage && (
                <div className="mt-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800">
                  <AlertCircle size={16} className="mt-0.5 shrink-0" />
                  <span>{leadErrorMessage}</span>
                </div>
              )}

              <form
                onSubmit={handleLeadSubmit}
                className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-5"
              >
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Họ và tên thí sinh *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="VD: Nguyễn Minh Anh"
                    value={leadForm.fullName}
                    onChange={(e) =>
                      setLeadForm((prev) => ({
                        ...prev,
                        fullName: e.target.value,
                      }))
                    }
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Số điện thoại *
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="VD: 0912 345 678"
                    value={leadForm.phone}
                    onChange={(e) =>
                      setLeadForm((prev) => ({
                        ...prev,
                        phone: e.target.value,
                      }))
                    }
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Email liên hệ
                  </label>
                  <input
                    type="email"
                    placeholder="VD: minhanh@gmail.com"
                    value={leadForm.email}
                    onChange={(e) =>
                      setLeadForm((prev) => ({
                        ...prev,
                        email: e.target.value,
                      }))
                    }
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Ngành quan tâm
                  </label>
                  <select
                    value={leadForm.interestedMajorCode}
                    onChange={(e) =>
                      setLeadForm((prev) => ({
                        ...prev,
                        interestedMajorCode: e.target.value,
                      }))
                    }
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-800 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                  >
                    {MAJOR_CATALOG.map((m) => (
                      <option key={m.code} value={m.code}>
                        {m.name} ({m.code})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Ghi chú tư vấn
                  </label>
                  <input
                    type="text"
                    placeholder="VD: Hỏi học bạ, học phí..."
                    value={leadForm.note}
                    onChange={(e) =>
                      setLeadForm((prev) => ({
                        ...prev,
                        note: e.target.value,
                      }))
                    }
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1 md:col-span-2 lg:col-span-5">
                  <p className="text-xs text-slate-500">
                    Bảng quy đổi chứng chỉ ngoại ngữ mang tính chất tham khảo,
                    áp dụng theo thông báo chính thức của Đại học Nguyễn Trãi.
                  </p>

                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={handleAskAiWithCalculatedScores}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-white px-4 py-2.5 text-xs font-semibold text-blue-700 transition hover:bg-blue-50 sm:text-sm"
                    >
                      <Bot size={15} />
                      <span>Hỏi AI tư vấn với điểm này</span>
                    </button>

                    <button
                      type="submit"
                      disabled={isSubmittingLead}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-blue-700 px-5 py-2.5 text-xs font-semibold text-white shadow-2xs transition hover:bg-blue-800 disabled:opacity-60 sm:text-sm"
                    >
                      <Send size={14} />
                      <span>
                        {isSubmittingLead
                          ? "Đang gửi hồ sơ..."
                          : "Gửi đăng ký tư vấn"}
                      </span>
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </section>
        )}

        {/* NGÀNH ĐÀO TẠO */}
        <section className="mt-8 overflow-hidden rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50/90 to-indigo-50/70 p-6 shadow-2xs md:p-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-blue-700">
                Khám phá chương trình đào tạo
              </p>

              <h2 className="mt-1.5 text-2xl font-bold text-slate-900 md:text-3xl">
                Tìm ngành học phù hợp với bạn
              </h2>

              <p className="mt-2.5 max-w-2xl text-sm leading-6 text-slate-600 md:text-base">
                Xem danh sách ngành đào tạo, mã ngành và thông tin chi tiết của
                từng ngành.
              </p>
            </div>

            <button
              type="button"
              onClick={() => navigate("/majors")}
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-blue-700 px-6 py-3 text-sm font-semibold text-white shadow-2xs transition hover:bg-blue-800"
            >
              <span>Xem ngành đào tạo</span>
              <ArrowRight size={16} />
            </button>
          </div>
        </section>

        {/* AI CTA */}
        <section className="mt-8 rounded-2xl bg-gradient-to-r from-blue-900 via-blue-800 to-indigo-900 p-6 text-white shadow-sm md:p-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div>
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 text-amber-300 ring-1 ring-white/20">
                  <Bot size={22} />
                </div>

                <div>
                  <p className="font-bold text-white">Trợ lý AI tuyển sinh</p>
                  <p className="text-xs text-blue-100/85">
                    Hỗ trợ giải đáp thông tin tuyển sinh 24/7
                  </p>
                </div>
              </div>

              <p className="mt-4 max-w-2xl text-sm leading-6 text-blue-100/90">
                Bạn chưa tìm thấy thông tin mình cần? Hãy đặt câu hỏi trực tiếp
                với trợ lý AI.
              </p>
            </div>

            <button
              type="button"
              onClick={() => handleOpenChatWithQuestion()}
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-amber-500 px-6 py-3 text-sm font-bold text-slate-950 shadow-2xs transition hover:bg-amber-400"
            >
              <Bot size={16} />
              <span>Hỏi AI ngay</span>
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}