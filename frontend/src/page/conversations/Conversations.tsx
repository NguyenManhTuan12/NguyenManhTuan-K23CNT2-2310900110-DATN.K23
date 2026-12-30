import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  User,
  Bot,
  Trash2,
  Send,
  CheckCircle2,
  HelpCircle,
  UserPlus,
  GraduationCap,
  Sparkles,
} from "lucide-react";
import {
  type AdminConversation,
  type ChatMessageItem,
  getAdminConversations,
  saveAdminConversations,
  subscribeAdminStore,
  promoteConversationToLead,
} from "../../utils/adminStore";

const INITIAL_CONVERSATIONS: AdminConversation[] = [
  {
    id: "conv-1",
    studentName: "Thí sinh ẩn danh #1042",
    contactInfo: "0982***321",
    lastTime: "14:26 - 29/09/2026",
    status: "RESOLVED",
    majorCode: "7480201",
    majorName: "Công nghệ thông tin",
    messages: [
      {
        id: "m1",
        sender: "student",
        text: "Học phí ngành Công nghệ thông tin năm 2026 là bao nhiêu ạ?",
        time: "14:25",
      },
      {
        id: "m2",
        sender: "bot",
        text: "Chào bạn! Theo thông báo tuyển sinh năm 2026 tại Đại học Nguyễn Trãi, mức học phí dự kiến khoảng 500.000 – 800.000đ/tín chỉ (tương đương khoảng 10 triệu đồng/học kỳ), tùy chương trình đào tạo và số tín chỉ đăng ký.",
        time: "14:25",
      },
      {
        id: "m3",
        sender: "student",
        text: "Có phương thức xét học bạ không ad?",
        time: "14:26",
      },
      {
        id: "m4",
        sender: "bot",
        text: "Có bạn nhé! Đại học Nguyễn Trãi áp dụng xét tuyển theo kết quả thi tốt nghiệp THPT, xét tuyển theo học bạ và xét tuyển thẳng theo quy định tuyển sinh của nhà trường.",
        time: "14:26",
      },
    ],
  },
  {
    id: "conv-2",
    studentName: "Thí sinh ẩn danh #1041",
    contactInfo: "Chưa cung cấp",
    lastTime: "11:10 - 29/09/2026",
    status: "RESOLVED",
    majorCode: "7340101",
    majorName: "Quản trị kinh doanh",
    messages: [
      {
        id: "m5",
        sender: "student",
        text: "Trường có xét tuyển tổ hợp A00, A01, D01 và C00 không?",
        time: "11:10",
      },
      {
        id: "m6",
        sender: "bot",
        text: "Bạn có thể theo dõi thông báo tuyển sinh chính thức của Đại học Nguyễn Trãi (NTU) để đối chiếu tổ hợp môn và hồ sơ xét tuyển phù hợp với ngành Quản trị kinh doanh.",
        time: "11:10",
      },
    ],
  },
  {
    id: "conv-3",
    studentName: "Trần Bảo Nam",
    contactInfo: "0912***889",
    lastTime: "09:40 - 29/09/2026",
    status: "NEEDS_SUPPORT",
    majorCode: "7480201",
    majorName: "Công nghệ thông tin",
    messages: [
      {
        id: "m7",
        sender: "student",
        text: "Em muốn hỏi thêm về hồ sơ xét tuyển học bạ và tổ hợp A01 cho ngành Công nghệ thông tin.",
        time: "09:40",
      },
      {
        id: "m8",
        sender: "bot",
        text: "Cảm ơn bạn đã quan tâm! Tư vấn viên tuyển sinh Đại học Nguyễn Trãi sẽ hỗ trợ chi tiết về hồ sơ và tổ hợp A01 cho bạn.",
        time: "09:40",
      },
    ],
  },
];

const CONV_SEED_FLAG = "ntu_conversations_seeded_2026";

function loadInitialConversations(): AdminConversation[] {
  if (typeof window === "undefined") return INITIAL_CONVERSATIONS;
  const existing = getAdminConversations();
  const seeded = localStorage.getItem(CONV_SEED_FLAG);
  if (!seeded && existing.length === 0) {
    localStorage.setItem(CONV_SEED_FLAG, "1");
    saveAdminConversations(INITIAL_CONVERSATIONS);
    return INITIAL_CONVERSATIONS;
  }
  return existing.length > 0 ? existing : INITIAL_CONVERSATIONS;
}

export default function Conversations() {
  const navigate = useNavigate();

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "ALL" | "RESOLVED" | "NEEDS_SUPPORT"
  >("ALL");
  const [majorFilter, setMajorFilter] = useState<string>("ALL");
  const [conversations, setConversations] = useState<AdminConversation[]>(() =>
    loadInitialConversations()
  );
  const [activeChatId, setActiveChatId] = useState<string>(
    () => loadInitialConversations()[0]?.id || ""
  );
  const [replyText, setReplyText] = useState("");
  const [feedbackMsg, setFeedbackMsg] = useState("");

  useEffect(() => {
    const syncConversations = () => {
      const latest = getAdminConversations();
      if (latest.length > 0) {
        setConversations(latest);
        if (!latest.some((c) => c.id === activeChatId)) {
          setActiveChatId(latest[0].id);
        }
      }
    };
    return subscribeAdminStore(syncConversations);
  }, [activeChatId]);

  const activeChat =
    conversations.find((c) => c.id === activeChatId) || conversations[0];

  const majorOptions = useMemo(() => {
    const map = new Map<string, string>();
    for (const c of conversations) {
      if (c.majorCode) {
        map.set(
          c.majorCode,
          `${c.majorName || "Ngành đào tạo"} (${c.majorCode})`
        );
      }
    }
    return Array.from(map.entries());
  }, [conversations]);

  const getFirstQuestion = (conv: AdminConversation) =>
    conv.messages.find((m) => m.sender === "student")?.text ||
    "Hội thoại tư vấn tuyển sinh";

  const showNotice = (msg: string) => {
    setFeedbackMsg(msg);
    setTimeout(() => {
      setFeedbackMsg((prev) => (prev === msg ? "" : prev));
    }, 3000);
  };

  const handleSendManualReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim() || !activeChat) return;

    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, "0")}:${String(
      now.getMinutes()
    ).padStart(2, "0")}`;

    const newMsg: ChatMessageItem = {
      id: `msg-${Date.now()}`,
      sender: "advisor",
      text: replyText.trim(),
      time: timeStr,
    };

    const next = conversations.map((c) =>
      c.id === activeChat.id
        ? {
            ...c,
            lastTime: `${timeStr} - Hôm nay`,
            status: "RESOLVED" as const,
            messages: [...c.messages, newMsg],
          }
        : c
    );

    setConversations(next);
    saveAdminConversations(next);
    setReplyText("");
    showNotice("Đã gửi phản hồi hỗ trợ và cập nhật trạng thái hội thoại.");
  };

  const handleToggleStatus = (conv: AdminConversation) => {
    const nextStatus =
      conv.status === "RESOLVED"
        ? ("NEEDS_SUPPORT" as const)
        : ("RESOLVED" as const);
    const next = conversations.map((c) =>
      c.id === conv.id ? { ...c, status: nextStatus } : c
    );
    setConversations(next);
    saveAdminConversations(next);
    showNotice(
      nextStatus === "RESOLVED"
        ? "Đã đánh dấu phiên hội thoại là Đã giải đáp."
        : "Đã chuyển phiên hội thoại sang Cần tư vấn hỗ trợ."
    );
  };

  const handleDeleteConversation = (id: string) => {
    if (window.confirm("Bạn có chắc chắn muốn xóa hội thoại này?")) {
      const remaining = conversations.filter((c) => c.id !== id);
      setConversations(remaining);
      saveAdminConversations(remaining);
      if (activeChatId === id) {
        setActiveChatId(remaining[0]?.id || "");
      }
      showNotice("Đã xóa phiên hội thoại.");
    }
  };

  const handlePromoteToLead = (conv: AdminConversation) => {
    promoteConversationToLead(conv);
    navigate("/admindashboard/leads");
  };

  const handleReplayOnAiWidget = (conv: AdminConversation) => {
    const q = getFirstQuestion(conv);
    window.dispatchEvent(
      new CustomEvent("open-ai-chat", {
        detail: { question: q, autoSend: true },
      })
    );
  };

  const filteredConversations = conversations.filter((c) => {
    const keyword = searchTerm.trim().toLowerCase();
    const firstQ = getFirstQuestion(c).toLowerCase();
    const majorText = `${c.majorName || ""} ${c.majorCode || ""}`.toLowerCase();
    const matchesSearch =
      !keyword ||
      c.studentName.toLowerCase().includes(keyword) ||
      c.contactInfo.toLowerCase().includes(keyword) ||
      firstQ.includes(keyword) ||
      majorText.includes(keyword);
    const matchesStatus = statusFilter === "ALL" || c.status === statusFilter;
    const matchesMajor = majorFilter === "ALL" || c.majorCode === majorFilter;
    return matchesSearch && matchesStatus && matchesMajor;
  });

  const resolvedCount = conversations.filter(
    (c) => c.status === "RESOLVED"
  ).length;
  const unresolvedCount = conversations.filter(
    (c) => c.status === "NEEDS_SUPPORT"
  ).length;

  return (
    <div className="min-h-screen space-y-6 bg-slate-50 p-6 sm:p-8">
      {/* Tiêu đề */}
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <span className="inline-block rounded-md bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-blue-700">
            Đại học Nguyễn Trãi · Giám sát hội thoại AI
          </span>
          <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900">
            Lịch sử tư vấn &amp; Hỏi đáp AI
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Theo dõi tương tác trực tiếp của thí sinh với Trợ lý AI NTU, can
            thiệp giải đáp và chuyển hồ sơ sang Leads.
          </p>
        </div>

        {/* Thống kê nhanh */}
        <div className="flex flex-wrap gap-3">
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 shadow-sm">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
            <span className="text-xs font-semibold text-slate-600">
              Đã trả lời:
            </span>
            <span className="text-sm font-bold text-slate-900">
              {resolvedCount}
            </span>
          </div>
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 shadow-sm">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
            <span className="text-xs font-semibold text-slate-600">
              Cần hỗ trợ:
            </span>
            <span className="text-sm font-bold text-amber-600">
              {unresolvedCount}
            </span>
          </div>
        </div>
      </div>

      {feedbackMsg && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800">
          {feedbackMsg}
        </div>
      )}

      {/* Khung chat chia 2 cột */}
      <div className="grid h-[680px] grid-cols-1 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:grid-cols-12">
        {/* ================= CỘT TRÁI: DANH SÁCH CUỘC HỘI THOẠI ================= */}
        <div className="flex h-full flex-col border-r border-slate-100 bg-slate-50/50 lg:col-span-5">
          {/* Tìm kiếm & Lọc */}
          <div className="space-y-3 border-b border-slate-100 bg-white p-4">
            <div className="relative">
              <Search
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                size={16}
              />
              <input
                type="text"
                placeholder="Tìm hội thoại, SĐT, câu hỏi hoặc ngành..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setStatusFilter("ALL")}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  statusFilter === "ALL"
                    ? "bg-blue-600 text-white shadow-sm"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                Tất cả ({conversations.length})
              </button>
              <button
                type="button"
                onClick={() => setStatusFilter("NEEDS_SUPPORT")}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  statusFilter === "NEEDS_SUPPORT"
                    ? "bg-amber-600 text-white shadow-sm"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                Cần can thiệp ({unresolvedCount})
              </button>

              {majorOptions.length > 0 && (
                <select
                  value={majorFilter}
                  onChange={(e) => setMajorFilter(e.target.value)}
                  className="ml-auto rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="ALL">Mọi ngành</option>
                  {majorOptions.map(([code, label]) => (
                    <option key={code} value={code}>
                      {label}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>

          {/* List items */}
          <div className="flex-1 divide-y divide-slate-100 overflow-y-auto">
            {filteredConversations.length > 0 ? (
              filteredConversations.map((item) => {
                const isSelected = item.id === activeChat?.id;
                const firstQuestion = getFirstQuestion(item);
                return (
                  <div
                    key={item.id}
                    onClick={() => setActiveChatId(item.id)}
                    className={`cursor-pointer p-4 transition ${
                      isSelected
                        ? "border-l-4 border-blue-600 bg-white shadow-sm"
                        : "hover:bg-slate-100/70"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-200 text-xs font-bold text-slate-700">
                          {item.studentName.charAt(0)}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-slate-800">
                            {item.studentName}
                          </p>
                          <p className="truncate text-[11px] text-slate-400">
                            {item.contactInfo}
                          </p>
                        </div>
                      </div>
                      <span className="shrink-0 text-[10px] text-slate-400">
                        {item.lastTime.split(" - ")[0]}
                      </span>
                    </div>

                    <p className="mt-2 line-clamp-2 text-xs text-slate-600">
                      {firstQuestion}
                    </p>

                    <div className="mt-2.5 flex items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        {item.status === "RESOLVED" ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600">
                            <CheckCircle2 size={13} /> Đã giải đáp
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-600">
                            <HelpCircle size={13} /> Cần tư vấn hỗ trợ
                          </span>
                        )}

                        {item.majorCode && (
                          <span className="inline-flex items-center gap-1 rounded-md bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-blue-700">
                            <GraduationCap size={11} />
                            {item.majorCode}
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteConversation(item.id);
                        }}
                        className="p-1 text-slate-300 transition hover:text-red-500"
                        title="Xóa đoạn chat"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="p-8 text-center text-xs text-slate-400">
                Không tìm thấy phiên trò chuyện nào.
              </div>
            )}
          </div>
        </div>

        {/* ================= CỘT PHẢI: CHI TIẾT NỘI DUNG CHAT ================= */}
        <div className="flex h-full flex-col bg-white lg:col-span-7">
          {activeChat ? (
            <>
              {/* Header đoạn chat */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/40 p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-sm font-bold text-white">
                    {activeChat.studentName.charAt(0)}
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      {activeChat.studentName}
                    </h3>
                    <p className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span>Liên hệ: {activeChat.contactInfo}</span>
                      <span>•</span>
                      <span>Thời gian: {activeChat.lastTime}</span>
                      {activeChat.majorName && (
                        <>
                          <span>•</span>
                          <span className="font-medium text-blue-700">
                            {activeChat.majorName} ({activeChat.majorCode})
                          </span>
                        </>
                      )}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleReplayOnAiWidget(activeChat)}
                    className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100"
                    title="Hỏi lại câu hỏi này trên Trợ lý AI"
                  >
                    <Sparkles size={13} />
                    <span>Hỏi lại AI</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handlePromoteToLead(activeChat)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
                  >
                    <UserPlus size={13} />
                    <span>Chuyển thành Lead</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleToggleStatus(activeChat)}
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold transition ${
                      activeChat.status === "RESOLVED"
                        ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-200"
                        : "bg-amber-100 text-amber-700 hover:bg-amber-200"
                    }`}
                    title="Bấm để đổi trạng thái hội thoại"
                  >
                    {activeChat.status === "RESOLVED"
                      ? "Tự động hoàn thành"
                      : "Cần tư vấn hỗ trợ"}
                  </button>
                </div>
              </div>

              {/* Khung tin nhắn */}
              <div className="flex-1 space-y-4 overflow-y-auto bg-slate-50/30 p-5">
                {activeChat.messages.map((msg) => {
                  const isStudent = msg.sender === "student";
                  return (
                    <div
                      key={msg.id}
                      className={`flex items-start gap-3 ${
                        isStudent ? "flex-row-reverse" : "flex-row"
                      }`}
                    >
                      <div
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs ${
                          isStudent
                            ? "bg-slate-800 text-white"
                            : "bg-blue-600 text-white shadow-sm"
                        }`}
                      >
                        {isStudent ? <User size={14} /> : <Bot size={14} />}
                      </div>

                      <div
                        className={`max-w-[75%] rounded-2xl p-3.5 text-xs leading-relaxed shadow-sm ${
                          isStudent
                            ? "rounded-tr-none bg-blue-600 text-white"
                            : "rounded-tl-none border border-slate-200 bg-white text-slate-800"
                        }`}
                      >
                        {msg.sender === "advisor" && (
                          <span className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-blue-600">
                            Tư vấn viên hỗ trợ
                          </span>
                        )}
                        <p>{msg.text}</p>
                        <span
                          className={`mt-1 block text-right text-[10px] ${
                            isStudent ? "text-blue-100" : "text-slate-400"
                          }`}
                        >
                          {msg.time}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Khung gửi phản hồi can thiệp */}
              <form
                onSubmit={handleSendManualReply}
                className="flex items-center gap-2 border-t border-slate-100 bg-white p-3"
              >
                <input
                  type="text"
                  placeholder="Nhập câu trả lời can thiệp từ tư vấn viên..."
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  className="flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  type="submit"
                  className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-medium text-white shadow-sm transition hover:bg-blue-700"
                >
                  <Send size={14} />
                  <span>Gửi hỗ trợ</span>
                </button>
              </form>
            </>
          ) : (
            <div className="flex flex-1 items-center justify-center text-xs text-slate-400">
              Chọn một phiên hội thoại bên trái để xem nội dung.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}