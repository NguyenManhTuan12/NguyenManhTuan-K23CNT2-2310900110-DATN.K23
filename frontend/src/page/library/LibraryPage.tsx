import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import {
  BookOpen,
  Search,
  Bot,
  FileText,
  Clock,
  Sparkles,
  Send,
  Library as LibraryIcon,
  RotateCcw,
  Eye,
  Copy,
  Check,
  X,
} from "lucide-react";

interface LibraryDoc {
  id: string;
  title: string;
  authorOrCode: string;
  category:
    | "Tuyển sinh & Nhập học"
    | "Giáo trình & Học liệu"
    | "Đồ án & Nghiên cứu";
  sourceTag: string;
  publisherOrUnit: string;
  summary: string;
}

interface LibraryGuide {
  id: string;
  title: string;
  subtitle: string;
  paragraphs: string[];
}

interface RagCitation {
  id: string;
  title: string;
  codeOrSection: string;
  docId?: string;
}

interface LibraryMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  citations?: RagCitation[];
}

const LIBRARY_DOCS: LibraryDoc[] = [
  {
    id: "lib-1",
    title:
      "Cẩm nang Tuyển sinh & Hướng dẫn nhập học Đại học Nguyễn Trãi 2026",
    authorOrCode: "NTU-TS-2026",
    category: "Tuyển sinh & Nhập học",
    sourceTag: "Tài liệu chính thức",
    publisherOrUnit: "Hội đồng Tuyển sinh · Đại học Nguyễn Trãi",
    summary:
      "Tổng hợp chỉ tiêu, phương thức xét tuyển, tổ hợp môn, hồ sơ nhập học và quyền lợi thí sinh.",
  },
  {
    id: "lib-2",
    title: "Giáo trình Cơ sở lập trình & Phát triển ứng dụng Web hiện đại",
    authorOrCode: "CNTT-204",
    category: "Giáo trình & Học liệu",
    sourceTag: "Khoa Công nghệ Thông tin",
    publisherOrUnit: "Khoa Công nghệ Thông tin · NTU",
    summary:
      "Tài liệu nền tảng về cấu trúc dữ liệu, API, cơ sở dữ liệu và xây dựng ứng dụng web.",
  },
  {
    id: "lib-3",
    title: "Vật lý đại cương: Cơ học, Nhiệt học & Điện từ học",
    authorOrCode: "SPVL-102",
    category: "Giáo trình & Học liệu",
    sourceTag: "Học liệu tham khảo",
    publisherOrUnit: "Tổ bộ môn Vật lý & Khoa học ứng dụng",
    summary:
      "Hệ thống khái niệm, bài tập thực hành và mô phỏng phục vụ học tập, giảng dạy.",
  },
  {
    id: "lib-4",
    title: "Hướng dẫn trình bày Đồ án tốt nghiệp & Khóa luận sinh viên",
    authorOrCode: "NTU-DATN",
    category: "Đồ án & Nghiên cứu",
    sourceTag: "Biểu mẫu & Quy chuẩn",
    publisherOrUnit: "Phòng Đào tạo & Nghiên cứu khoa học · NTU",
    summary:
      "Quy chuẩn bố cục báo cáo, trích dẫn tài liệu và quy trình bảo vệ đồ án tốt nghiệp.",
  },
];

const SOURCE_FILTERS = [
  "ALL",
  "Tài liệu chính thức",
  "Khoa Công nghệ Thông tin",
  "Học liệu tham khảo",
  "Biểu mẫu & Quy chuẩn",
] as const;

const LIBRARY_GUIDES: LibraryGuide[] = [
  {
    id: "g-1",
    title: "Giới thiệu & Thông tin liên hệ",
    subtitle: "Vị trí, giờ phục vụ, liên hệ & không gian học tập",
    paragraphs: [
      "Thư viện phục vụ hoạt động học tập, nghiên cứu, tra cứu và tìm hiểu thông tin của sinh viên, giảng viên, cán bộ và thí sinh tại Đại học Nguyễn Trãi.",
      "Cung cấp không gian tự học, khu đọc tài liệu, hỗ trợ tra cứu học liệu và tài nguyên phục vụ môn học, đồ án, khóa luận.",
      "Lịch phục vụ thực hiện theo lịch hành chính/ca trực của trường và có thể điều chỉnh vào ngày lễ, Tết hoặc thông báo riêng.",
    ],
  },
  {
    id: "g-2",
    title: "Dịch vụ & Tài nguyên",
    subtitle: "Các dịch vụ thư viện và danh mục tài liệu, học liệu",
    paragraphs: [
      "1. Dịch vụ thư viện: Đọc tài liệu tại chỗ, tra cứu học liệu theo môn học/mã học phần, hỗ trợ tìm kiếm tài nguyên phục vụ học tập và nghiên cứu.",
      "2. Tài nguyên học liệu: Cẩm nang tuyển sinh & nhập học, giáo trình các ngành đào tạo, tài liệu tham khảo và biểu mẫu hướng dẫn học thuật.",
    ],
  },
  {
    id: "g-3",
    title: "Hướng dẫn tìm kiếm & khai thác",
    subtitle: "Cách tra cứu tài liệu trên cổng và khai thác hiệu quả",
    paragraphs: [
      "1. Tra cứu nhanh trên cổng: Mở mục Tra cứu tài liệu, nhập tên giáo trình, mã học phần (như CNTT-204, SPVL-102, NTU-TS-2026) hoặc từ khóa chủ đề và chọn danh mục phù hợp.",
      "2. Khai thác theo nhu cầu: Đối chiếu đề cương môn học hoặc nhu cầu tư vấn tuyển sinh để chọn đúng tài liệu nền tảng, tài liệu tham khảo và biểu mẫu đồ án.",
    ],
  },
  {
    id: "g-4",
    title: "Nộp đồ án / khóa luận tốt nghiệp",
    subtitle: "Các bước chuẩn bị và nộp tài liệu học thuật",
    paragraphs: [
      "1. Chuẩn bị hồ sơ & bố cục: Trình bày đúng cấu trúc báo cáo, danh mục tài liệu tham khảo và biểu mẫu theo hướng dẫn của khoa/nhà trường.",
      "2. Kiểm tra & hoàn thiện: Rà soát trích dẫn, nguồn tham khảo và các yêu cầu xác nhận trước khi nộp theo quy định.",
    ],
  },
  {
    id: "g-5",
    title: "Quy định sử dụng thư viện",
    subtitle: "Những quy định cơ bản khi vào và sử dụng tài nguyên",
    paragraphs: [
      "Xuất trình thẻ/thông tin cần thiết khi ra vào theo quy định; giữ trật tự, yên tĩnh trong khu vực đọc và tự học.",
      "Bảo quản tài liệu và trang thiết bị chung; không viết, vẽ, xé hoặc làm hư hỏng tài liệu.",
      "Thực hiện đúng quy trình mượn/trả và khai thác học liệu; tuân thủ quy định trích dẫn và bản quyền học thuật.",
    ],
  },
];

const SUGGESTED_QUESTIONS = [
  "Thư viện có tài liệu gì cho ngành Công nghệ thông tin?",
  "Tân sinh viên cần chuẩn bị gì khi sử dụng thư viện?",
  "Làm sao tra cứu tài liệu theo mã môn hoặc chủ đề?",
  "Quy định mượn trả và khai thác học liệu gồm những gì?",
];

const INITIAL_MESSAGES: LibraryMessage[] = [
  {
    id: "init-1",
    role: "assistant",
    text: "Xin chào! Tôi là Trợ lý Thư viện & Học liệu của Đại học Nguyễn Trãi. Bạn muốn tra cứu tài liệu môn học, cẩm nang tuyển sinh hay quy định thư viện?",
    citations: [
      {
        id: "cit-init-1",
        title:
          "Cẩm nang Tuyển sinh & Hướng dẫn nhập học Đại học Nguyễn Trãi 2026",
        codeOrSection: "NTU-TS-2026",
        docId: "lib-1",
      },
    ],
  },
];

function inferCitationsFromQuery(rawQuestion: string): RagCitation[] {
  const lower = rawQuestion.toLowerCase();
  const citations: RagCitation[] = [];

  const matchedDoc = LIBRARY_DOCS.find(
    (d) =>
      lower.includes(d.title.toLowerCase()) ||
      lower.includes(d.authorOrCode.toLowerCase())
  );
  if (matchedDoc) {
    citations.push({
      id: `cit-${matchedDoc.id}`,
      title: matchedDoc.title,
      codeOrSection: matchedDoc.authorOrCode,
      docId: matchedDoc.id,
    });
  }

  if (
    lower.includes("công nghệ thông tin") ||
    lower.includes("cntt") ||
    lower.includes("lập trình") ||
    lower.includes("web") ||
    lower.includes("đồ án")
  ) {
    citations.push(
      {
        id: "cit-cntt-204",
        title: "Giáo trình Cơ sở lập trình & Phát triển ứng dụng Web hiện đại",
        codeOrSection: "CNTT-204",
        docId: "lib-2",
      },
      {
        id: "cit-ntu-datn",
        title: "Hướng dẫn trình bày Đồ án tốt nghiệp & Khóa luận sinh viên",
        codeOrSection: "NTU-DATN",
        docId: "lib-4",
      }
    );
  }

  if (
    lower.includes("tân sinh viên") ||
    lower.includes("chuẩn bị gì") ||
    lower.includes("nhập học")
  ) {
    citations.push({
      id: "cit-ntu-ts",
      title:
        "Cẩm nang Tuyển sinh & Hướng dẫn nhập học Đại học Nguyễn Trãi 2026",
      codeOrSection: "NTU-TS-2026",
      docId: "lib-1",
    });
  }

  if (
    lower.includes("mượn") ||
    lower.includes("trả") ||
    lower.includes("quy định") ||
    lower.includes("khai thác") ||
    lower.includes("bản quyền") ||
    lower.includes("mở cửa") ||
    lower.includes("giờ") ||
    lower.includes("lịch") ||
    lower.includes("phục vụ")
  ) {
    citations.push({
      id: "cit-guide-reg",
      title: "Quy định & Hướng dẫn sử dụng thư viện NTU",
      codeOrSection: "Quy chế Thư viện",
    });
  }

  if (citations.length === 0) {
    citations.push({
      id: "cit-default-search",
      title: "Danh mục Học liệu & Hướng dẫn tìm kiếm Thư viện NTU",
      codeOrSection: "Cổng Học liệu",
      docId: "lib-1",
    });
  }

  const deduped = new Map<string, RagCitation>();
  for (const c of citations) {
    deduped.set(c.title, c);
  }
  return Array.from(deduped.values()).slice(0, 3);
}

function parseCitationsFromApi(
  data: unknown,
  fallbackQuestion: string
): RagCitation[] {
  if (data && typeof data === "object") {
    const obj = data as Record<string, unknown>;
    const nested =
      obj.data && typeof obj.data === "object"
        ? (obj.data as Record<string, unknown>)
        : null;
    const rawSources =
      obj.sources ??
      obj.citations ??
      obj.references ??
      nested?.sources ??
      nested?.citations ??
      nested?.references;

    if (Array.isArray(rawSources) && rawSources.length > 0) {
      const mapped: RagCitation[] = [];
      rawSources.forEach((item, idx) => {
        if (typeof item === "string" && item.trim()) {
          mapped.push({
            id: `api-cit-${idx}`,
            title: item.trim(),
            codeOrSection: "Nguồn RAG",
          });
        } else if (item && typeof item === "object") {
          const rec = item as Record<string, unknown>;
          const title = String(
            rec.title ?? rec.fileName ?? rec.source ?? ""
          ).trim();
          if (title) {
            mapped.push({
              id: `api-cit-${idx}`,
              title,
              codeOrSection: String(
                rec.code ?? rec.section ?? rec.page ?? "Tài liệu RAG"
              ).trim(),
            });
          }
        }
      });
      if (mapped.length > 0) return mapped.slice(0, 3);
    }
  }
  return inferCitationsFromQuery(fallbackQuestion);
}

function getSmartLibraryAnswer(rawQuestion: string): string {
  const trimmed = rawQuestion.trim();
  const lower = trimmed.toLowerCase();

  const matchedDoc = LIBRARY_DOCS.find(
    (d) =>
      lower.includes(d.title.toLowerCase()) ||
      lower.includes(d.authorOrCode.toLowerCase())
  );
  if (matchedDoc) {
    return `Trong danh mục thư viện, tài liệu phù hợp là "${matchedDoc.title}" (${matchedDoc.authorOrCode}) thuộc nhóm ${matchedDoc.category} (${matchedDoc.sourceTag}). Nội dung chính: ${matchedDoc.summary}`;
  }

  if (
    lower.includes("công nghệ thông tin") ||
    lower.includes("cntt") ||
    lower.includes("lập trình") ||
    lower.includes("web")
  ) {
    return 'Với ngành Công nghệ thông tin, bạn có thể xem "Giáo trình Cơ sở lập trình & Phát triển ứng dụng Web hiện đại" (CNTT-204) và "Hướng dẫn trình bày Đồ án tốt nghiệp & Khóa luận sinh viên" (NTU-DATN), hoặc chuyển sang tab Tra cứu tài liệu để lọc theo từ khóa và mã học phần.';
  }

  if (
    lower.includes("tân sinh viên") ||
    lower.includes("chuẩn bị gì") ||
    lower.includes("nhập học")
  ) {
    return 'Khi sử dụng thư viện, tân sinh viên nên chuẩn bị thẻ sinh viên hoặc thông tin tài khoản/mã sinh viên theo hướng dẫn của trường, kiểm tra danh mục học liệu từng học phần và giữ gìn trật tự khu vực học tập. Bạn có thể tham khảo trước "Cẩm nang Tuyển sinh & Hướng dẫn nhập học Đại học Nguyễn Trãi 2026" (NTU-TS-2026).';
  }

  if (
    lower.includes("tra cứu") ||
    lower.includes("mã môn") ||
    lower.includes("chủ đề") ||
    lower.includes("tìm")
  ) {
    return 'Để tra cứu nhanh, bạn chọn tab "Tra cứu tài liệu", nhập tên sách, mã học phần (như CNTT-204, SPVL-102, NTU-TS-2026) hoặc từ khóa vào ô tìm kiếm, sau đó lọc theo nguồn hoặc danh mục phù hợp.';
  }

  if (
    lower.includes("mượn") ||
    lower.includes("trả") ||
    lower.includes("quy định") ||
    lower.includes("khai thác") ||
    lower.includes("bản quyền")
  ) {
    return 'Khi khai thác học liệu, bạn cần sử dụng tài liệu đúng mục đích học tập và nghiên cứu, bảo quản sách/thiết bị chung và tuân thủ quy định trích dẫn, bản quyền học thuật. Bạn có thể xem chi tiết ở tab "Quy định & Hướng dẫn".';
  }

  if (
    lower.includes("mở cửa") ||
    lower.includes("giờ") ||
    lower.includes("lịch") ||
    lower.includes("phục vụ")
  ) {
    return 'Thư viện phục vụ sinh viên, giảng viên và thí sinh theo lịch hành chính/ca trực của trường; giờ mở cửa cụ thể có thể điều chỉnh vào ngày lễ, Tết hoặc thông báo riêng. Bạn có thể xem thêm tại mục "Giới thiệu & Thông tin liên hệ" trong tab "Quy định & Hướng dẫn".';
  }

  const matchedCategoryDoc = LIBRARY_DOCS.find((d) =>
    lower.includes(d.category.toLowerCase())
  );
  if (matchedCategoryDoc) {
    return `Trong nhóm ${matchedCategoryDoc.category}, bạn có thể tham khảo "${matchedCategoryDoc.title}" (${matchedCategoryDoc.authorOrCode}): ${matchedCategoryDoc.summary}`;
  }

  return `Với câu hỏi "${trimmed}", bạn có thể tra cứu theo tên môn học hoặc mã học phần tại mục Tra cứu tài liệu, hoặc xem mục Quy định & Hướng dẫn để nắm rõ cách khai thác học liệu tại Đại học Nguyễn Trãi.`;
}

export default function LibraryPage() {
  const [activeTab, setActiveTab] = useState<"search" | "guides" | "ai">(
    "search"
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [selectedSource, setSelectedSource] = useState<string>("ALL");

  const [inspectedDoc, setInspectedDoc] = useState<LibraryDoc | null>(null);
  const [copiedCitation, setCopiedCitation] = useState(false);

  const [guideSearch, setGuideSearch] = useState("");
  const [selectedGuideId, setSelectedGuideId] = useState<string>(
    LIBRARY_GUIDES[0].id
  );

  const [chatInput, setChatInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [chatMessages, setChatMessages] =
    useState<LibraryMessage[]>(INITIAL_MESSAGES);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (activeTab === "ai") {
      chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [chatMessages, isSending, activeTab]);

  const filteredDocs = useMemo(() => {
    return LIBRARY_DOCS.filter((doc) => {
      const q = searchQuery.trim().toLowerCase();
      const matchQuery =
        !q ||
        doc.title.toLowerCase().includes(q) ||
        doc.authorOrCode.toLowerCase().includes(q) ||
        doc.summary.toLowerCase().includes(q) ||
        doc.publisherOrUnit.toLowerCase().includes(q);
      const matchCategory =
        selectedCategory === "ALL" || doc.category === selectedCategory;
      const matchSource =
        selectedSource === "ALL" || doc.sourceTag === selectedSource;
      return matchQuery && matchCategory && matchSource;
    });
  }, [searchQuery, selectedCategory, selectedSource]);

  const filteredGuides = useMemo(() => {
    const q = guideSearch.trim().toLowerCase();
    if (!q) return LIBRARY_GUIDES;
    return LIBRARY_GUIDES.filter(
      (g) =>
        g.title.toLowerCase().includes(q) ||
        g.subtitle.toLowerCase().includes(q) ||
        g.paragraphs.some((p) => p.toLowerCase().includes(q))
    );
  }, [guideSearch]);

  const activeGuide =
    filteredGuides.find((g) => g.id === selectedGuideId) ||
    filteredGuides[0] ||
    LIBRARY_GUIDES[0];

  const handleOpenCitationTarget = (citation: RagCitation) => {
    if (citation.docId) {
      const found = LIBRARY_DOCS.find((d) => d.id === citation.docId);
      if (found) {
        setCopiedCitation(false);
        setInspectedDoc(found);
        return;
      }
    }
    setActiveTab("guides");
  };

  const handleCopyCitation = async (doc: LibraryDoc) => {
    const citation = `${doc.title} [${doc.authorOrCode}] — ${doc.publisherOrUnit}.`;
    try {
      await navigator.clipboard.writeText(citation);
      setCopiedCitation(true);
      window.setTimeout(() => setCopiedCitation(false), 1800);
    } catch {
      setCopiedCitation(false);
    }
  };

  const handleAskLibraryAi = async (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed || isSending) return;

    const userMsg: LibraryMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text: trimmed,
    };

    setChatMessages((prev) => [...prev, userMsg]);
    setChatInput("");
    setInspectedDoc(null);
    setActiveTab("ai");
    setIsSending(true);

    try {
      let answer = "";
      let citations = inferCitationsFromQuery(trimmed);

      try {
        const res = await fetch("http://localhost:3011/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: `[Thư viện & Học liệu Đại học Nguyễn Trãi] ${trimmed}`,
            context: "library",
          }),
        });
        if (res.ok) {
          const data: unknown = await res.json().catch(() => null);
          if (data && typeof data === "object") {
            const obj = data as Record<string, unknown>;
            const nestedData =
              obj.data && typeof obj.data === "object"
                ? (obj.data as Record<string, unknown>)
                : null;
            const candidate =
              obj.reply ??
              obj.answer ??
              obj.message ??
              nestedData?.reply ??
              nestedData?.answer;
            if (typeof candidate === "string" && candidate.trim()) {
              answer = candidate.trim();
            }
            citations = parseCitationsFromApi(data, trimmed);
          }
        }
      } catch {
        // Fallback an toàn sang bộ trả lời cục bộ nếu API chưa bật hoặc lỗi mạng
      }

      if (!answer) {
        answer = getSmartLibraryAnswer(trimmed);
      }

      setChatMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now() + 1}`,
          role: "assistant",
          text: answer,
          citations,
        },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  const handleChatSubmit = (e: FormEvent) => {
    e.preventDefault();
    void handleAskLibraryAi(chatInput);
  };

  const handleResetChat = () => {
    setChatMessages(INITIAL_MESSAGES);
  };

  const navItems: Array<{
    key: "search" | "guides" | "ai";
    label: string;
    badge: string;
    icon: typeof Search;
  }> = [
    {
      key: "search",
      label: "Tra cứu tài liệu",
      badge: "Danh mục",
      icon: Search,
    },
    {
      key: "guides",
      label: "Quy định & Hướng dẫn",
      badge: "5 mục",
      icon: BookOpen,
    },
    {
      key: "ai",
      label: "Trợ lý Thư viện AI",
      badge: "RAG",
      icon: Bot,
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50/90 p-5 sm:p-8">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Header & thanh chuyển chế độ */}
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs md:flex-row md:items-center">
          <div className="flex items-start gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-800 via-blue-700 to-indigo-800 text-white shadow-sm">
              <LibraryIcon size={23} />
            </div>
            <div>
              <span className="inline-flex items-center rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold text-blue-700 ring-1 ring-blue-200/70">
                Đại học Nguyễn Trãi · Thư viện &amp; Học liệu số
              </span>
              <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900">
                Thư viện &amp; Trợ lý Học liệu AI
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Tra cứu học liệu, cẩm nang tuyển sinh, quy định thư viện và hỏi
                đáp nhanh với trợ lý AI.
              </p>
            </div>
          </div>

          <div className="inline-flex flex-wrap items-center gap-1.5 rounded-2xl border border-slate-200/90 bg-slate-100/80 p-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setActiveTab(item.key)}
                  className={`group inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all duration-150 ${
                    isActive
                      ? "bg-blue-700 text-white shadow-2xs"
                      : "text-slate-600 hover:bg-white hover:text-blue-700"
                  }`}
                >
                  <Icon
                    size={14}
                    className={
                      isActive
                        ? "text-amber-300"
                        : "text-slate-400 group-hover:text-blue-700"
                    }
                  />
                  <span>{item.label}</span>
                  <span
                    className={`hidden rounded-md px-1.5 py-0.5 text-[10px] font-bold sm:inline-block ${
                      isActive
                        ? "bg-amber-400 text-slate-950"
                        : "bg-slate-200/80 text-slate-600"
                    }`}
                  >
                    {item.badge}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab 1: Tra cứu tài liệu */}
        {activeTab === "search" && (
          <div className="space-y-5 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs">
            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Search
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                  size={17}
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tìm giáo trình, mã học phần, cẩm nang tuyển sinh..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-2.5 pl-10 pr-4 text-sm text-slate-800 transition focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-sm font-medium text-slate-700 transition focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100"
              >
                <option value="ALL">Tất cả danh mục</option>
                <option value="Tuyển sinh & Nhập học">
                  Tuyển sinh &amp; Nhập học
                </option>
                <option value="Giáo trình & Học liệu">
                  Giáo trình &amp; Học liệu
                </option>
                <option value="Đồ án & Nghiên cứu">
                  Đồ án &amp; Nghiên cứu
                </option>
              </select>
            </div>

            <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 pb-4">
              <span className="mr-1 text-xs font-semibold text-slate-500">
                Nguồn học liệu:
              </span>
              {SOURCE_FILTERS.map((src) => {
                const active = selectedSource === src;
                return (
                  <button
                    key={src}
                    type="button"
                    onClick={() => setSelectedSource(src)}
                    className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-all ${
                      active
                        ? "bg-blue-700 text-white shadow-2xs"
                        : "border border-slate-200/90 bg-white text-slate-600 hover:border-blue-200 hover:bg-blue-50/60 hover:text-blue-700"
                    }`}
                  >
                    {src === "ALL" ? `Tất cả (${LIBRARY_DOCS.length})` : src}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>
                Hiển thị{" "}
                <strong className="text-slate-900">{filteredDocs.length}</strong>{" "}
                bản ghi học liệu
              </span>
              {(searchQuery ||
                selectedCategory !== "ALL" ||
                selectedSource !== "ALL") && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setSelectedCategory("ALL");
                    setSelectedSource("ALL");
                  }}
                  className="font-semibold text-blue-700 hover:underline"
                >
                  Đặt lại bộ lọc
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {filteredDocs.length > 0 ? (
                filteredDocs.map((doc) => (
                  <div
                    key={doc.id}
                    className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-lg bg-blue-50 px-2.5 py-1 text-[11px] font-bold text-blue-700">
                          {doc.category}
                        </span>
                        <span className="rounded-md border border-amber-200/80 bg-amber-50 px-2 py-0.5 font-mono text-[11px] font-bold text-amber-900">
                          {doc.authorOrCode}
                        </span>
                      </div>

                      <h2 className="mt-3 flex items-start gap-2 text-base font-bold leading-snug text-slate-900 transition-colors group-hover:text-blue-700">
                        <FileText
                          size={18}
                          className="mt-0.5 shrink-0 text-blue-700"
                        />
                        <span>{doc.title}</span>
                      </h2>

                      <p className="mt-2 text-xs leading-relaxed text-slate-600">
                        {doc.summary}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs">
                      <span className="font-medium text-slate-400">
                        {doc.sourceTag}
                      </span>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setCopiedCitation(false);
                            setInspectedDoc(doc);
                          }}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50/80 px-2.5 py-1 font-semibold text-slate-700 transition hover:bg-slate-100"
                        >
                          <Eye size={13} />
                          <span>Chi tiết</span>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            void handleAskLibraryAi(
                              `Cho tôi biết thêm về tài liệu: ${doc.title}`
                            )
                          }
                          className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-2.5 py-1 font-semibold text-blue-700 transition hover:bg-blue-700 hover:text-white"
                        >
                          <span>Hỏi AI →</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="col-span-full py-10 text-center text-sm text-slate-400">
                  Không tìm thấy tài liệu phù hợp với từ khóa hiện tại.
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 2: Quy định & Hướng dẫn */}
        {activeTab === "guides" && (
          <div className="space-y-4 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs">
            <div className="relative">
              <Search
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                size={17}
              />
              <input
                type="text"
                value={guideSearch}
                onChange={(e) => setGuideSearch(e.target.value)}
                placeholder="Tìm trong quy định & hướng dẫn thư viện..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-2.5 pl-10 pr-4 text-sm text-slate-800 transition focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100"
              />
            </div>

            {filteredGuides.length > 0 ? (
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                <div className="space-y-2 lg:col-span-5">
                  {filteredGuides.map((guide, index) => {
                    const active = guide.id === activeGuide.id;
                    return (
                      <button
                        key={guide.id}
                        type="button"
                        onClick={() => setSelectedGuideId(guide.id)}
                        className={`flex w-full items-start gap-3 rounded-xl border p-3.5 text-left transition-all ${
                          active
                            ? "border-blue-300 bg-blue-50/75 shadow-2xs"
                            : "border-slate-200/80 bg-white hover:border-slate-300 hover:bg-slate-50/80"
                        }`}
                      >
                        <span
                          className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
                            active
                              ? "bg-blue-700 text-white"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {index + 1}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p
                            className={`text-sm font-semibold ${
                              active ? "text-blue-900" : "text-slate-900"
                            }`}
                          >
                            {guide.title}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-500">
                            {guide.subtitle}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-slate-50/60 p-6 lg:col-span-7">
                  <div>
                    <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-bold text-blue-700 ring-1 ring-blue-200/70">
                      <Clock size={13} />
                      <span>Thông tin quy định &amp; hướng dẫn</span>
                    </div>
                    <h2 className="mt-3 text-xl font-bold text-slate-900">
                      {activeGuide.title}
                    </h2>
                    <div className="mt-3 space-y-2.5 text-sm leading-7 text-slate-700">
                      {activeGuide.paragraphs.map((para, idx) => (
                        <p key={`${activeGuide.id}-p-${idx}`}>{para}</p>
                      ))}
                    </div>
                  </div>

                  <div className="mt-6 flex justify-end border-t border-slate-200/70 pt-4">
                    <button
                      type="button"
                      onClick={() =>
                        void handleAskLibraryAi(
                          `Giải đáp thêm về: ${activeGuide.title}`
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 shadow-2xs transition hover:bg-amber-400"
                    >
                      <Sparkles size={14} />
                      <span>Hỏi trợ lý AI mục này</span>
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="py-10 text-center text-sm text-slate-400">
                Không tìm thấy mục quy định hoặc hướng dẫn phù hợp.
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Trợ lý Thư viện AI (có RAG Citations) */}
        {activeTab === "ai" && (
          <div className="space-y-4 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                {SUGGESTED_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => void handleAskLibraryAi(q)}
                    className="rounded-xl border border-slate-200/90 bg-slate-50/80 px-3 py-2 text-left text-xs font-medium text-slate-700 transition-all hover:border-blue-300 hover:bg-blue-50/70 hover:text-blue-700"
                  >
                    {q}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={handleResetChat}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 shadow-2xs transition hover:bg-slate-50 hover:text-slate-900"
              >
                <RotateCcw size={13} />
                <span>Làm mới hội thoại</span>
              </button>
            </div>

            <div className="max-h-[420px] space-y-3.5 overflow-y-auto rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4">
              {chatMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${
                    msg.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-[82%] space-y-2.5 rounded-2xl px-4 py-3 text-xs leading-relaxed ${
                      msg.role === "user"
                        ? "bg-blue-700 text-white shadow-2xs"
                        : "border border-slate-200/90 bg-white text-slate-800 shadow-2xs"
                    }`}
                  >
                    <p>{msg.text}</p>

                    {msg.role === "assistant" &&
                      msg.citations &&
                      msg.citations.length > 0 && (
                        <div className="border-t border-slate-100 pt-2">
                          <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            Nguồn tham khảo (RAG)
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {msg.citations.map((cit) => (
                              <button
                                key={cit.id}
                                type="button"
                                onClick={() => handleOpenCitationTarget(cit)}
                                className="inline-flex items-center gap-1 rounded-lg border border-blue-200/80 bg-blue-50/80 px-2 py-1 text-[11px] font-semibold text-blue-700 transition hover:bg-blue-700 hover:text-white"
                              >
                                <FileText size={11} />
                                <span>{cit.codeOrSection}</span>
                                <span className="max-w-[180px] truncate font-normal">
                                  · {cit.title}
                                </span>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                  </div>
                </div>
              ))}

              {isSending && (
                <div className="flex justify-start">
                  <div className="rounded-2xl border border-slate-200/90 bg-white px-4 py-2.5 text-xs text-slate-500">
                    Đang tổng hợp câu trả lời &amp; truy xuất nguồn...
                  </div>
                </div>
              )}

              <div ref={chatEndRef} />
            </div>

            <form onSubmit={handleChatSubmit} className="flex gap-2">
              <input
                type="text"
                disabled={isSending}
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Nhập câu hỏi về tài liệu, học phần hoặc quy định thư viện..."
                className="flex-1 rounded-xl border border-slate-200 bg-slate-50/60 px-4 py-2.5 text-sm text-slate-800 transition focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100 disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={isSending || !chatInput.trim()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white shadow-2xs transition hover:bg-blue-800 disabled:opacity-60"
              >
                <Send size={16} />
                <span>Gửi</span>
              </button>
            </form>
          </div>
        )}
      </div>

      {/* Modal xem chi tiết & trích dẫn tài liệu */}
      {inspectedDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[1px]">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="rounded-lg bg-blue-50 px-2.5 py-1 text-[11px] font-bold text-blue-700">
                  {inspectedDoc.category} · {inspectedDoc.authorOrCode}
                </span>
                <h3 className="mt-2 text-lg font-bold text-slate-900">
                  {inspectedDoc.title}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setInspectedDoc(null)}
                className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={18} />
              </button>
            </div>

            <div className="mt-4 space-y-2 rounded-xl border border-slate-200/80 bg-slate-50/80 p-4 text-xs text-slate-700">
              <div className="flex gap-2">
                <span className="w-28 shrink-0 font-semibold text-slate-500">
                  Nguồn học liệu:
                </span>
                <span>{inspectedDoc.sourceTag}</span>
              </div>
              <div className="flex gap-2">
                <span className="w-28 shrink-0 font-semibold text-slate-500">
                  Đơn vị / Xuất bản:
                </span>
                <span>{inspectedDoc.publisherOrUnit}</span>
              </div>
              <div className="flex gap-2">
                <span className="w-28 shrink-0 font-semibold text-slate-500">
                  Tóm tắt nội dung:
                </span>
                <span className="leading-relaxed">{inspectedDoc.summary}</span>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => void handleCopyCitation(inspectedDoc)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                {copiedCitation ? (
                  <>
                    <Check size={14} className="text-emerald-600" />
                    <span>Đã sao chép trích dẫn</span>
                  </>
                ) : (
                  <>
                    <Copy size={14} />
                    <span>Sao chép trích dẫn</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() =>
                  void handleAskLibraryAi(
                    `Cho tôi biết thêm về tài liệu: ${inspectedDoc.title}`
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-700 px-4 py-2 text-xs font-semibold text-white transition hover:bg-blue-800"
              >
                <Bot size={14} />
                <span>Hỏi trợ lý AI</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}