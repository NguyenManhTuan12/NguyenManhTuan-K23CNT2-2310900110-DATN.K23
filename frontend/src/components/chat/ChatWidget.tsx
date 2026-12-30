import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bot,
  RotateCcw,
  X,
  Send,
  FileText,
  Sparkles,
  MessageCircle,
} from "lucide-react";

interface CitationItem {
  id: string;
  title: string;
  tag: string;
  route: string;
}

interface Message {
  id: number | string;
  role: "user" | "assistant";
  content: string;
  citations?: CitationItem[];
}

const initialMessage: Message = {
  id: 1,
  role: "assistant",
  content:
    "Xin chào! Tôi là trợ lý tuyển sinh Đại học Nguyễn Trãi. Bạn muốn tìm hiểu về ngành học, học phí, phương thức xét tuyển hay hồ sơ?",
  citations: [
    {
      id: "cit-welcome-1",
      title: "admission 2026.pdf",
      tag: "Tuyển sinh 2026",
      route: "/admissions",
    },
  ],
};

const suggestedQuestions = [
  "Các ngành đào tạo năm 2026 gồm những ngành nào?",
  "Ngành Công nghệ thông tin học những gì?",
  "Các phương thức xét tuyển năm 2026 là gì?",
  "Hồ sơ đăng ký xét tuyển cần những gì?",
];

function buildRetrievalQuery(rawQuestion: string): string {
  const trimmed = rawQuestion.trim();
  const normalized = trimmed.toLowerCase();

  const majorHints: { match: string[]; context: string }[] = [
    {
      match: ["7480201", "công nghệ thông tin", "cntt"],
      context: "ngành Công nghệ thông tin (mã 7480201)",
    },
    {
      match: ["7480103", "kỹ thuật phần mềm", "phần mềm", "kt phần mềm"],
      context: "ngành Kỹ thuật phần mềm (mã 7480103)",
    },
    {
      match: ["7480107", "trí tuệ nhân tạo", "ai"],
      context: "ngành Trí tuệ nhân tạo (mã 7480107)",
    },
    {
      match: [
        "7340101",
        "quản trị kinh doanh",
        "qtkt",
        "qt kinh doanh",
        "kinh doanh",
      ],
      context: "ngành Quản trị kinh doanh (mã 7340101)",
    },
    {
      match: ["7520201", "kỹ thuật điện", "ktđ", "điện"],
      context: "ngành Kỹ thuật điện (mã 7520201)",
    },
  ];

  if (trimmed.length <= 28) {
    const matchedHint = majorHints.find((item) =>
      item.match.some((kw) => normalized.includes(kw))
    );
    if (matchedHint) {
      return `Thông tin tuyển sinh, mã ngành, tổ hợp xét tuyển, chương trình học và học phí của ${matchedHint.context} tại Đại học Nguyễn Trãi năm 2026 (${trimmed}).`;
    }
  }

  return trimmed;
}

function inferCitations(question: string, answerText: string): CitationItem[] {
  const combined = `${question} ${answerText}`.toLowerCase();
  const list: CitationItem[] = [];

  const majorRoutes: { match: string[]; title: string; route: string }[] = [
    {
      match: ["7480201", "công nghệ thông tin"],
      title: "Chi tiết ngành CNTT (7480201)",
      route: "/majors/7480201",
    },
    {
      match: ["7480103", "kỹ thuật phần mềm"],
      title: "Chi tiết ngành KT phần mềm (7480103)",
      route: "/majors/7480103",
    },
    {
      match: ["7480107", "trí tuệ nhân tạo"],
      title: "Chi tiết ngành Trí tuệ nhân tạo (7480107)",
      route: "/majors/7480107",
    },
    {
      match: ["7340101", "quản trị kinh doanh"],
      title: "Chi tiết ngành QTKD (7340101)",
      route: "/majors/7340101",
    },
    {
      match: ["7520201", "kỹ thuật điện"],
      title: "Chi tiết ngành Kỹ thuật điện (7520201)",
      route: "/majors/7520201",
    },
  ];

  for (const m of majorRoutes) {
    if (m.match.some((kw) => combined.includes(kw))) {
      list.push({
        id: `cit-major-${m.route}`,
        title: m.title,
        tag: "Chi tiết ngành",
        route: m.route,
      });
      break;
    }
  }

  if (
    combined.includes("xét tuyển") ||
    combined.includes("tổ hợp") ||
    combined.includes("hồ sơ") ||
    combined.includes("học phí") ||
    combined.includes("điểm")
  ) {
    list.push({
      id: "cit-adm-2026",
      title: "admission 2026.pdf",
      tag: "Đề án & Quy chế",
      route: "/admissions",
    });
    list.push({
      id: "cit-ts-2026",
      title: "tuyensinh2026.pdf",
      tag: "Thông tin tuyển sinh",
      route: "/admissions",
    });
  }

  if (
    combined.includes("ngành") ||
    combined.includes("công nghệ thông tin") ||
    combined.includes("phần mềm") ||
    combined.includes("trí tuệ nhân tạo") ||
    combined.includes("kinh doanh") ||
    combined.includes("điện")
  ) {
    list.push({
      id: "cit-majors",
      title: "Danh mục Ngành đào tạo NTU 2026",
      tag: "Chương trình đào tạo",
      route: "/majors",
    });
  }

  if (
    combined.includes("thư viện") ||
    combined.includes("học liệu") ||
    combined.includes("giáo trình") ||
    combined.includes("đồ án")
  ) {
    list.push({
      id: "cit-lib",
      title: "Cẩm nang & Học liệu Thư viện NTU",
      tag: "Thư viện số",
      route: "/library",
    });
  }

  if (list.length === 0) {
    list.push({
      id: "cit-default",
      title: "admission 2026.pdf",
      tag: "Dữ liệu tuyển sinh",
      route: "/admissions",
    });
  }

  const deduped = new Map<string, CitationItem>();
  for (const item of list) {
    deduped.set(item.title, item);
  }
  return Array.from(deduped.values()).slice(0, 3);
}

function parseHeaderCitations(response: Response): CitationItem[] | null {
  const rawHeader =
    response.headers.get("X-Citations") || response.headers.get("X-Sources");
  if (!rawHeader) return null;

  try {
    const parsed: unknown = JSON.parse(rawHeader);
    if (Array.isArray(parsed) && parsed.length > 0) {
      const items: CitationItem[] = [];
      parsed.forEach((entry, idx) => {
        if (typeof entry === "string" && entry.trim()) {
          items.push({
            id: `hdr-${idx}`,
            title: entry.trim(),
            tag: "Nguồn RAG",
            route: "/admissions",
          });
        } else if (entry && typeof entry === "object") {
          const rec = entry as Record<string, unknown>;
          const title = String(
            rec.title ?? rec.fileName ?? rec.source ?? ""
          ).trim();
          if (title) {
            items.push({
              id: `hdr-${idx}`,
              title,
              tag: String(rec.tag ?? "Nguồn RAG").trim(),
              route: String(rec.route ?? "/admissions").trim(),
            });
          }
        }
      });
      if (items.length > 0) return items.slice(0, 3);
    }
  } catch {
    const splitNames = rawHeader
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (splitNames.length > 0) {
      return splitNames.slice(0, 3).map((title, idx) => ({
        id: `hdr-csv-${idx}`,
        title,
        tag: "Nguồn RAG",
        route: "/admissions",
      }));
    }
  }

  return null;
}

export default function ChatWidget() {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [messages, setMessages] = useState<Message[]>([initialMessage]);

  const [conversationId, setConversationId] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const handleSendRef = useRef<(messageContent?: string) => Promise<void>>(
    async () => {}
  );

  useEffect(() => {
    const savedConversationId = localStorage.getItem("guestConversationId");

    if (savedConversationId) {
      setConversationId(savedConversationId);
    }
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, loading, isOpen]);

  const requestChatStream = async (
    displayContent: string,
    activeConversationId: string | null,
    includeAuthToken: boolean
  ) => {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };

    if (includeAuthToken) {
      const accessToken = localStorage.getItem("accessToken");
      if (accessToken) {
        headers.Authorization = `Bearer ${accessToken}`;
      }
    }

    const retrievalContent = buildRetrievalQuery(displayContent);

    return fetch("http://localhost:3011/api/chat", {
      method: "POST",
      headers,
      body: JSON.stringify({
        conversationId: activeConversationId,
        content: retrievalContent,
      }),
    });
  };

  const handleSend = async (messageContent?: string) => {
    const content = (
      messageContent !== undefined ? messageContent : input
    ).trim();

    if (!content || loading) return;

    setInput("");
    setError("");

    const userMessage: Message = {
      id: Date.now(),
      role: "user",
      content,
    };

    const assistantMessageId = Date.now() + 1;
    setMessages((prev) => [
      ...prev,
      userMessage,
      { id: assistantMessageId, role: "assistant", content: "" },
    ]);

    setLoading(true);

    try {
      let response = await requestChatStream(content, conversationId, true);

      if (
        (response.status === 401 || response.status === 403) &&
        localStorage.getItem("accessToken")
      ) {
        localStorage.removeItem("accessToken");
        response = await requestChatStream(content, conversationId, false);
      }

      if (!response.ok) {
        let serverMessage = "";
        try {
          const errData = await response.json();
          serverMessage = errData?.message || errData?.error || "";
        } catch {
          serverMessage = await response.text().catch(() => "");
        }
        throw new Error(
          serverMessage || `Lỗi kết nối đến server (${response.status}).`
        );
      }

      const returnedConversationId = response.headers.get("X-Conversation-Id");
      if (returnedConversationId && returnedConversationId !== conversationId) {
        setConversationId(returnedConversationId);
        localStorage.setItem("guestConversationId", returnedConversationId);
      }

      const headerCitations = parseHeaderCitations(response);
      const reader = response.body?.getReader();
      const decoder = new TextDecoder("utf-8");
      let accumulatedText = "";

      if (reader) {
        while (true) {
          const { value, done } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value, { stream: true });
          accumulatedText += chunk;

          setMessages((prev) =>
            prev.map((msg) =>
              msg.id === assistantMessageId
                ? { ...msg, content: accumulatedText }
                : msg
            )
          );
        }
      }

      const finalCitations =
        headerCitations || inferCitations(content, accumulatedText);

      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === assistantMessageId
            ? { ...msg, content: accumulatedText, citations: finalCitations }
            : msg
        )
      );
    } catch (err: any) {
      console.error("Chat error:", err);
      setMessages((prev) =>
        prev.filter(
          (msg) => !(msg.id === assistantMessageId && msg.content === "")
        )
      );
      const message =
        err?.message || "Lỗi kết nối đến server. Vui lòng thử lại.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  handleSendRef.current = handleSend;

  useEffect(() => {
    const handleOpenChat = (event: Event) => {
      setIsOpen(true);

      const customEvent = event as CustomEvent<{
        question?: string;
        autoSend?: boolean;
      }>;
      const question = customEvent.detail?.question?.trim();

      if (question) {
        if (customEvent.detail?.autoSend) {
          void handleSendRef.current(question);
        } else {
          setInput(question);
        }
      }
    };

    window.addEventListener("open-ai-chat", handleOpenChat);

    return () => {
      window.removeEventListener("open-ai-chat", handleOpenChat);
    };
  }, []);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      void handleSend();
    }
  };

  const handleNewChat = () => {
    setMessages([
      {
        ...initialMessage,
        id: Date.now(),
      },
    ]);

    setConversationId(null);
    localStorage.removeItem("guestConversationId");
    setInput("");
    setError("");
  };

  const showSuggestedQuestions = messages.length === 1 && !loading;

  return (
    <>
      {isOpen && (
        <div className="fixed bottom-24 right-4 z-50 flex h-[560px] w-[calc(100vw-2rem)] max-w-[385px] flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-2xl sm:right-6">
          {/* HEADER */}
          <div className="flex shrink-0 items-center justify-between bg-gradient-to-r from-blue-800 via-blue-700 to-indigo-800 px-4 py-3.5 text-white">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-400/20 text-amber-300 ring-1 ring-amber-300/35">
                <Bot size={19} />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <p className="text-sm font-bold tracking-tight">
                    Trợ lý tuyển sinh NTU
                  </p>
                  <span className="h-2 w-2 rounded-full bg-emerald-400" />
                </div>
                <p className="text-[11px] text-blue-100/90">
                  Hỏi đáp tuyển sinh &amp; RAG 2026
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleNewChat}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-blue-100 transition hover:bg-white/15 hover:text-white"
                title="Cuộc trò chuyện mới"
              >
                <RotateCcw size={15} />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-blue-100 transition hover:bg-white/15 hover:text-white"
                title="Đóng"
              >
                <X size={16} />
              </button>
            </div>
          </div>

          {/* MESSAGES */}
          <div className="flex-1 overflow-y-auto bg-slate-50/80 px-3.5 py-4">
            <div className="space-y-3">
              {messages.map((message) => {
                const isUser = message.role === "user";

                return (
                  <div
                    key={message.id}
                    className={`flex ${
                      isUser ? "justify-end" : "justify-start"
                    }`}
                  >
                    {!isUser && (
                      <div className="mr-2 mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-700 ring-1 ring-blue-200/70">
                        <Bot size={14} />
                      </div>
                    )}

                    <div
                      className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-xs leading-5 whitespace-pre-wrap shadow-2xs ${
                        isUser
                          ? "rounded-br-md bg-blue-700 text-white"
                          : "rounded-bl-md border border-slate-200/90 bg-white text-slate-700"
                      }`}
                    >
                      <div>{message.content}</div>

                      {!isUser &&
                        message.citations &&
                        message.citations.length > 0 && (
                          <div className="mt-2.5 border-t border-slate-100 pt-2">
                            <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                              Nguồn tham khảo (RAG)
                            </p>
                            <div className="flex flex-wrap gap-1.5">
                              {message.citations.map((cit) => (
                                <button
                                  key={cit.id}
                                  type="button"
                                  onClick={() => {
                                    setIsOpen(false);
                                    navigate(cit.route);
                                  }}
                                  className="group/cit inline-flex flex-col items-start rounded-lg border border-blue-200/80 bg-blue-50/75 px-2.5 py-1 text-left transition hover:border-blue-700 hover:bg-blue-700 hover:text-white"
                                  title={`Mở trang tham khảo: ${cit.title}`}
                                >
                                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-800 group-hover/cit:text-white">
                                    <FileText size={11} />
                                    <span>{cit.title}</span>
                                  </span>
                                  <span className="text-[9px] font-medium text-amber-700 group-hover/cit:text-amber-200">
                                    {cit.tag}
                                  </span>
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                    </div>
                  </div>
                );
              })}

              {showSuggestedQuestions && (
                <div className="pt-2">
                  <p className="mb-2 flex items-center gap-1 px-1 text-[11px] font-semibold text-slate-500">
                    <Sparkles size={12} className="text-amber-500" />
                    <span>Bạn có thể hỏi:</span>
                  </p>
                  <div className="space-y-1.5">
                    {suggestedQuestions.map((question) => (
                      <button
                        key={question}
                        type="button"
                        onClick={() => void handleSend(question)}
                        disabled={loading}
                        className="w-full rounded-xl border border-slate-200/90 bg-white px-3 py-2 text-left text-xs leading-5 text-slate-700 shadow-2xs transition hover:border-blue-300 hover:bg-blue-50/70 hover:text-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {question}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {loading && messages[messages.length - 1]?.content === "" && (
                <div className="flex items-center gap-2">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-blue-700 ring-1 ring-blue-200/70">
                    <Bot size={14} />
                  </div>
                  <div className="rounded-2xl rounded-bl-md border border-slate-200/90 bg-white px-4 py-3 shadow-2xs">
                    <div className="flex gap-1">
                      <span className="h-2 w-2 animate-bounce rounded-full bg-blue-600" />
                      <span
                        className="h-2 w-2 animate-bounce rounded-full bg-blue-600"
                        style={{ animationDelay: "150ms" }}
                      />
                      <span
                        className="h-2 w-2 animate-bounce rounded-full bg-amber-500"
                        style={{ animationDelay: "300ms" }}
                      />
                    </div>
                  </div>
                </div>
              )}

              {error && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                  {error}
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>
          </div>

          {/* INPUT */}
          <div className="shrink-0 border-t border-slate-100 bg-white p-3">
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/80 p-1.5 transition focus-within:border-blue-600 focus-within:bg-white focus-within:ring-2 focus-within:ring-blue-100">
              <input
                value={input}
                disabled={
                  loading && messages[messages.length - 1]?.content !== ""
                }
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Nhập câu hỏi..."
                className="min-w-0 flex-1 bg-transparent px-2.5 py-1.5 text-xs text-slate-800 outline-none placeholder:text-slate-400 sm:text-sm"
              />

              <button
                type="button"
                onClick={() => void handleSend()}
                disabled={loading || !input.trim()}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-500 text-slate-950 shadow-2xs transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-40"
                title="Gửi"
              >
                <Send size={15} />
              </button>
            </div>

            <p className="mt-1.5 text-center text-[10px] text-slate-400">
              Thông tin được cung cấp dựa trên dữ liệu tuyển sinh Đại học Nguyễn
              Trãi.
            </p>
          </div>
        </div>
      )}

      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="group fixed bottom-6 right-4 z-50 flex items-center gap-2.5 rounded-full bg-gradient-to-r from-blue-800 via-blue-700 to-indigo-800 px-4 py-2.5 text-white shadow-xl shadow-blue-950/25 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-2xl sm:right-6"
          aria-label="Hỏi AI"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-400/20 text-amber-300 ring-1 ring-amber-300/40">
            <MessageCircle size={17} />
          </span>
          <span className="text-sm font-bold tracking-tight">Hỏi AI</span>
        </button>
      )}
    </>
  );
}