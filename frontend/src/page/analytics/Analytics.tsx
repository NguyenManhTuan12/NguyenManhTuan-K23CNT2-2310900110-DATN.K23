import { useCallback, useEffect, useState } from "react";
import {
  TrendingUp,
  FileText,
  Layers,
  Calendar,
  ArrowUpRight,
  PieChart,
  BarChart3,
  Bot,
  RefreshCw,
} from "lucide-react";
import api from "../../services/api";
import {
  getAdminConversations,
  getAdminKnowledge,
  getAdminLeads,
  subscribeAdminStore,
} from "../../utils/adminStore";

interface MajorStat {
  name: string;
  code: string;
  mentions: number;
  percent: number;
}

interface QuestionTopicStat {
  topic: string;
  count: number;
  share: string;
}

const CORE_MAJORS: Array<{ name: string; code: string; baseMentions: number }> = [
  { name: "Công nghệ thông tin", code: "7480201", baseMentions: 14 },
  { name: "Kỹ thuật phần mềm", code: "7480103", baseMentions: 9 },
  { name: "Trí tuệ nhân tạo", code: "7480107", baseMentions: 8 },
  { name: "Quản trị kinh doanh", code: "7340101", baseMentions: 5 },
  { name: "Kỹ thuật điện", code: "7520201", baseMentions: 4 },
];

const BASE_TOPICS = [
  {
    topic: "Học phí và tín chỉ năm 2026",
    baseCount: 16,
    keywords: ["học phí", "tín chỉ", "học kỳ", "triệu"],
  },
  {
    topic: "Phương thức & tổ hợp xét tuyển",
    baseCount: 12,
    keywords: ["xét tuyển", "tổ hợp", "a00", "a01", "d01", "c00", "học bạ"],
  },
  {
    topic: "Chương trình đào tạo & mã ngành",
    baseCount: 8,
    keywords: ["ngành", "mã ngành", "môn học", "chương trình", "7480201"],
  },
  {
    topic: "Hồ sơ đăng ký xét tuyển",
    baseCount: 4,
    keywords: ["hồ sơ", "giấy tờ", "nhập học", "thủ tục"],
  },
];

function buildMajorStats(): MajorStat[] {
  const leads = getAdminLeads();
  const conversations = getAdminConversations();

  const rawItems = CORE_MAJORS.map((m) => {
    const extraFromLeads = leads.filter(
      (l) => l.majorCode === m.code || l.majorName.includes(m.name)
    ).length;
    const extraFromConvs = conversations.filter(
      (c) => c.majorCode === m.code || c.majorName?.includes(m.name)
    ).length;

    return {
      name: m.name,
      code: m.code,
      mentions: m.baseMentions + extraFromLeads + extraFromConvs,
    };
  });

  const totalMentions =
    rawItems.reduce((sum, item) => sum + item.mentions, 0) || 1;

  return rawItems.map((item) => ({
    ...item,
    percent: Math.round((item.mentions / totalMentions) * 100),
  }));
}

function buildTopQuestions(): QuestionTopicStat[] {
  const conversations = getAdminConversations();
  const studentTexts = conversations.flatMap((c) =>
    c.messages
      .filter((m) => m.sender === "student")
      .map((m) => m.text.toLowerCase())
  );

  const rawCounts = BASE_TOPICS.map((item) => {
    const extra = studentTexts.filter((txt) =>
      item.keywords.some((kw) => txt.includes(kw))
    ).length;
    return {
      topic: item.topic,
      count: item.baseCount + extra,
    };
  });

  const total = rawCounts.reduce((sum, item) => sum + item.count, 0) || 1;

  return rawCounts.map((item) => ({
    ...item,
    share: `${Math.round((item.count / total) * 100)}%`,
  }));
}

export default function Analytics() {
  const [timeRange, setTimeRange] = useState("all");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [docCount, setDocCount] = useState<number>(() => {
    const localDocs = getAdminKnowledge();
    return localDocs.length;
  });
  const [chunkCount, setChunkCount] = useState<number>(() => {
    const localDocs = getAdminKnowledge();
    return localDocs.reduce(
      (sum, d) => sum + (Number(d.chunkCount) || 0),
      0
    );
  });
  const [conversationCount, setConversationCount] = useState<number>(
    () => getAdminConversations().length
  );
  const [messageCount, setMessageCount] = useState<number>(() =>
    getAdminConversations().reduce((sum, c) => sum + c.messages.length, 0)
  );
  const [majorStats, setMajorStats] = useState<MajorStat[]>(() =>
    buildMajorStats()
  );
  const [topQuestions, setTopQuestions] = useState<QuestionTopicStat[]>(() =>
    buildTopQuestions()
  );

  const loadStats = useCallback(async () => {
    setIsRefreshing(true);

    const localDocs = getAdminKnowledge();
    const localDocCount = localDocs.length;
    const localChunkCount = localDocs.reduce(
      (sum, d) => sum + (Number(d.chunkCount) || 0),
      0
    );
    const localConvs = getAdminConversations();
    const localMsgs = localConvs.reduce(
      (sum, c) => sum + c.messages.length,
      0
    );

    setDocCount((prev) => Math.max(prev, localDocCount));
    setChunkCount((prev) => Math.max(prev, localChunkCount));
    setConversationCount((prev) => Math.max(prev, localConvs.length));
    setMessageCount((prev) => Math.max(prev, localMsgs));
    setMajorStats(buildMajorStats());
    setTopQuestions(buildTopQuestions());

    try {
      const accessToken = localStorage.getItem("accessToken");
      const headers = accessToken
        ? { Authorization: `Bearer ${accessToken}` }
        : undefined;

      const [knowledgeRes, convRes] = await Promise.allSettled([
        api.get("/knowledge", { headers }),
        api.get("/conversations", { headers }),
      ]);

      if (knowledgeRes.status === "fulfilled") {
        const docs = knowledgeRes.value?.data?.data || [];
        if (Array.isArray(docs) && docs.length > 0) {
          setDocCount(docs.length);
          const totalChunks = docs.reduce(
            (sum: number, d: any) => sum + (Number(d?.chunkCount) || 0),
            0
          );
          if (totalChunks > 0) {
            setChunkCount(totalChunks);
          }
        }
      }

      if (convRes.status === "fulfilled") {
        const payload = convRes.value?.data;
        const convs = Array.isArray(payload?.data)
          ? payload.data
          : Array.isArray(payload)
          ? payload
          : [];

        const apiConvTotal =
          typeof payload?.total === "number" ? payload.total : convs.length;

        if (apiConvTotal > 0) {
          setConversationCount(apiConvTotal);
        }

        const directMsgs = convs.reduce((sum: number, c: any) => {
          if (Array.isArray(c?.messages)) return sum + c.messages.length;
          if (typeof c?.messageCount === "number") return sum + c.messageCount;
          if (typeof c?.totalMessages === "number") return sum + c.totalMessages;
          return sum;
        }, 0);

        if (directMsgs > 0) {
          setMessageCount(directMsgs);
        } else if (convs.length > 0) {
          const detailResults = await Promise.allSettled(
            convs.map((c: any) =>
              api.get(`/conversations/${c._id || c.id}`, { headers })
            )
          );

          const fetchedMsgs = detailResults.reduce((sum: number, res) => {
            if (res.status !== "fulfilled") return sum;
            const msgs = res.value?.data?.data?.messages;
            return sum + (Array.isArray(msgs) ? msgs.length : 0);
          }, 0);

          if (fetchedMsgs > 0) {
            setMessageCount(fetchedMsgs);
          }
        }
      }
    } catch (err) {
      console.error("Load analytics error:", err);
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadStats();
    return subscribeAdminStore(() => {
      void loadStats();
    });
  }, [loadStats]);

  return (
    <div className="min-h-screen space-y-6 bg-slate-50/90 p-6 sm:p-8">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <span className="inline-block rounded-md bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-blue-700 ring-1 ring-blue-200/70">
            Đại học Nguyễn Trãi · Phân tích dữ liệu 2026
          </span>
          <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900">
            Thống kê &amp; Phân tích Tuyển sinh 2026
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Báo cáo tổng hợp cơ sở tri thức RAG, lượt tương tác Chatbot AI và
            xu hướng ngành học tại Đại học Nguyễn Trãi.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => void loadStats()}
            disabled={isRefreshing}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition hover:border-blue-200 hover:bg-blue-50/60 hover:text-blue-700 disabled:opacity-60"
          >
            <RefreshCw
              size={14}
              className={isRefreshing ? "animate-spin text-blue-700" : ""}
            />
            <span>Làm mới</span>
          </button>

          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 shadow-2xs">
            <Calendar size={15} className="text-blue-700" />
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              className="cursor-pointer bg-transparent focus:outline-none"
            >
              <option value="all">Toàn bộ dữ liệu hiện tại</option>
              <option value="month">Đợt tuyển sinh 2026</option>
              <option value="week">7 ngày gần nhất</option>
            </select>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Tài liệu tri thức
            </span>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
              <FileText size={20} />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-2xl font-bold text-slate-900">{docCount}</h3>
            <span className="mt-1 inline-flex items-center gap-0.5 text-xs font-semibold text-emerald-700">
              <ArrowUpRight size={14} /> File PDF đã lập chỉ mục
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Tổng Vector Chunks
            </span>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700">
              <Layers size={20} />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-2xl font-bold text-slate-900">{chunkCount}</h3>
            <span className="mt-1 inline-flex items-center gap-0.5 text-xs font-semibold text-indigo-700">
              <ArrowUpRight size={14} /> Lưu trong MongoDB
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Phiên hội thoại AI
            </span>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
              <Bot size={20} />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-2xl font-bold text-slate-900">
              {conversationCount}
            </h3>
            <span className="mt-1 inline-flex items-center text-xs font-semibold text-slate-500">
              {messageCount} tin nhắn ghi nhận
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Trạng thái RAG
            </span>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-700 ring-1 ring-amber-200/70">
              <TrendingUp size={20} />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-2xl font-bold text-slate-900">
              {chunkCount > 0 ? "Sẵn sàng" : "Chưa có vector"}
            </h3>
            <span className="mt-1 inline-flex items-center text-xs font-semibold text-amber-800">
              Ollama + Vector Retrieval
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-5 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs lg:col-span-7">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BarChart3 className="text-blue-700" size={20} />
              <h3 className="text-base font-bold text-slate-900">
                Mức độ quan tâm theo Ngành đào tạo 2026
              </h3>
            </div>
            <span className="text-xs text-slate-400">5 ngành trọng điểm</span>
          </div>

          <div className="space-y-4 pt-2">
            {majorStats.map((item) => (
              <div key={item.code} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700">
                    {item.name}{" "}
                    <span className="font-mono font-normal text-slate-400">
                      ({item.code})
                    </span>
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-slate-400">{item.mentions} lượt</span>
                    <span className="font-bold text-slate-900">
                      {item.percent}%
                    </span>
                  </div>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-2.5 rounded-full bg-blue-700 transition-all duration-500"
                    style={{ width: `${item.percent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-5 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs lg:col-span-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <PieChart className="text-blue-700" size={20} />
              <h3 className="text-base font-bold text-slate-900">
                Chủ đề câu hỏi phổ biến
              </h3>
            </div>
          </div>

          <div className="divide-y divide-slate-100">
            {topQuestions.map((q, idx) => (
              <div
                key={q.topic}
                className="flex items-center justify-between py-3.5 first:pt-0 last:pb-0"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-700">
                    {idx + 1}
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-slate-800">
                      {q.topic}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      {q.count} lượt hỏi
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-800 ring-1 ring-blue-200/70">
                  {q.share}
                </span>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-blue-200/70 bg-blue-50/60 p-4 text-xs leading-relaxed text-blue-900">
            <strong>Ghi chú đồng bộ:</strong> Số liệu tài liệu, vector chunks và
            tin nhắn được lấy từ MongoDB và đồng bộ dữ liệu tương tác trong hệ
            thống Đại học Nguyễn Trãi.
          </div>
        </div>
      </div>
    </div>
  );
}