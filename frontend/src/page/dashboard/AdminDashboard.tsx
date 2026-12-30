import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BookOpen,
  Users,
  UserCheck,
  MessageSquareText,
  RefreshCw,
  ArrowRight,
  BarChart3,
  Sparkles,
} from "lucide-react";
import api from "../../services/api";
import {
  getAdminConversations,
  getAdminKnowledge,
  getAdminLeads,
  getAdminUsersSummary,
  subscribeAdminStore,
} from "../../utils/adminStore";

function extractArrayData<T>(payload: unknown): T[] {
  if (Array.isArray(payload)) return payload as T[];
  if (payload && typeof payload === "object") {
    const obj = payload as Record<string, unknown>;
    if (Array.isArray(obj.data)) return obj.data as T[];
    if (
      obj.data &&
      typeof obj.data === "object" &&
      Array.isArray((obj.data as Record<string, unknown>).data)
    ) {
      return (obj.data as Record<string, unknown>).data as T[];
    }
  }
  return [];
}

export default function AdminDashboard() {
  const navigate = useNavigate();

  const initialDocs = getAdminKnowledge();
  const initialUsers = getAdminUsersSummary();
  const initialLeads = getAdminLeads();
  const initialConvs = getAdminConversations();

  const [docCount, setDocCount] = useState<number>(initialDocs.length);
  const [chunkCount, setChunkCount] = useState<number>(() =>
    initialDocs.reduce((sum, item) => sum + (Number(item.chunkCount) || 0), 0)
  );
  const [userCount, setUserCount] = useState<number>(
    initialUsers.length > 0 ? initialUsers.length : 3
  );
  const [leadCount, setLeadCount] = useState<number>(initialLeads.length);
  const [conversationCount, setConversationCount] = useState<number>(
    initialConvs.length
  );
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [notice, setNotice] = useState<string>("");

  const syncFromLocalStore = useCallback(() => {
    const storeDocs = getAdminKnowledge();
    const storeUsers = getAdminUsersSummary();
    const storeLeads = getAdminLeads();
    const storeConvs = getAdminConversations();

    setDocCount(storeDocs.length);
    setChunkCount(
      storeDocs.reduce((sum, item) => sum + (Number(item.chunkCount) || 0), 0)
    );
    if (storeUsers.length > 0) {
      setUserCount(storeUsers.length);
    }
    setLeadCount(storeLeads.length);
    setConversationCount(storeConvs.length);
  }, []);

  const loadDashboardStats = useCallback(
    async (isManual = false) => {
      if (isManual) setRefreshing(true);
      setNotice("");
      syncFromLocalStore();

      try {
        const accessToken =
          localStorage.getItem("accessToken") || localStorage.getItem("token");
        const authHeaders = accessToken
          ? { Authorization: `Bearer ${accessToken}` }
          : undefined;

        const [usersRes, knowledgeRes] = await Promise.allSettled([
          accessToken
            ? api.get("/users", { headers: authHeaders })
            : Promise.resolve(null),
          api.get("/knowledge", { headers: authHeaders }),
        ]);

        let hasPartialWarning = false;

        if (usersRes.status === "fulfilled" && usersRes.value) {
          const users = extractArrayData<unknown>(usersRes.value?.data);
          if (users.length > 0) {
            setUserCount(users.length);
          }
        } else if (accessToken && usersRes.status === "rejected") {
          hasPartialWarning = true;
        }

        if (knowledgeRes.status === "fulfilled" && knowledgeRes.value) {
          const docs = extractArrayData<{ chunkCount?: number }>(
            knowledgeRes.value?.data
          );
          if (docs.length > 0) {
            setDocCount(docs.length);
            const totalChunks = docs.reduce(
              (sum, item) => sum + (Number(item?.chunkCount) || 0),
              0
            );
            setChunkCount(totalChunks);
          }
        } else if (knowledgeRes.status === "rejected") {
          hasPartialWarning = true;
        }

        if (hasPartialWarning && isManual) {
          setNotice(
            "Một số API chưa phản hồi, hệ thống đang hiển thị dữ liệu đồng bộ ổn định."
          );
        }
      } catch (error) {
        console.error("Load dashboard stats error:", error);
        if (isManual) {
          setNotice("Không thể làm mới từ API, đang giữ dữ liệu đồng bộ.");
        }
      } finally {
        setRefreshing(false);
      }
    },
    [syncFromLocalStore]
  );

  useEffect(() => {
    void loadDashboardStats(false);
    return subscribeAdminStore(syncFromLocalStore);
  }, [loadDashboardStats, syncFromLocalStore]);

  return (
    <div className="space-y-6">
      {/* Banner chào mừng */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-800 via-blue-700 to-indigo-800 p-6 text-white shadow-sm md:p-8">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-white/10 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-200">
              <Sparkles size={13} />
              <span>Đại học Nguyễn Trãi · NTU · Tuyển sinh 2026</span>
            </p>

            <h2 className="mt-1.5 text-2xl font-bold tracking-tight md:text-3xl">
              Chào mừng đến Admin Portal
            </h2>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-blue-100/95">
              Quản lý dữ liệu tri thức RAG, danh mục ngành đào tạo, hội thoại AI,
              thí sinh tiềm năng và tài khoản nhân sự tại Đại học Nguyễn Trãi.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => void loadDashboardStats(true)}
              disabled={refreshing}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-white/20 disabled:opacity-60"
            >
              <RefreshCw
                size={14}
                className={refreshing ? "animate-spin" : ""}
              />
              <span>{refreshing ? "Đang tải..." : "Làm mới dữ liệu"}</span>
            </button>

            <button
              type="button"
              onClick={() => navigate("/admindashboard/analytics")}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-white/20"
            >
              <BarChart3 size={14} />
              <span>Thống kê chi tiết</span>
            </button>

            <button
              type="button"
              onClick={() => navigate("/admin/knowledge")}
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2.5 text-xs font-bold text-slate-950 shadow-2xs transition hover:bg-amber-400"
            >
              <span>Quản lý Knowledge</span>
              <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </div>

      {notice && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-800">
          {notice}
        </div>
      )}

      {/* 4 THẺ CHỈ SỐ TỔNG QUAN (1 HÀNG 4 CỘT SẮC NÉT) */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <DashboardCard
          title="Knowledge RAG"
          badge="Dữ liệu PDF"
          value={String(docCount)}
          description={`${docCount} tài liệu PDF · ${chunkCount} vector chunks`}
          actionLabel="Xem kho tri thức"
          accent="blue"
          icon={BookOpen}
          onClick={() => navigate("/admin/knowledge")}
        />

        <DashboardCard
          title="Người dùng"
          badge="Nhân sự"
          value={String(userCount)}
          description="Tài khoản quản trị & tư vấn viên"
          actionLabel="Quản lý tài khoản"
          accent="indigo"
          icon={Users}
          onClick={() => navigate("/admin/users")}
        />

        <DashboardCard
          title="Thí sinh tiềm năng"
          badge="Leads 2026"
          value={String(leadCount)}
          description="Hồ sơ đang theo dõi & chăm sóc"
          actionLabel="Danh sách Leads"
          accent="amber"
          icon={UserCheck}
          onClick={() => navigate("/admindashboard/leads")}
        />

        <DashboardCard
          title="Lịch sử chat AI"
          badge="Trực tuyến"
          value={String(conversationCount)}
          description="Phiên hội thoại tư vấn tuyển sinh"
          actionLabel="Xem hội thoại"
          accent="teal"
          icon={MessageSquareText}
          onClick={() => navigate("/admindashboard/conversations")}
        />
      </div>

      {/* QUẢN LÝ NHANH (4 THẺ LỐI TẮT CÓ ICON & NHÃN CHỨC NĂNG) */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs">
        <div className="flex flex-col justify-between gap-1 border-b border-slate-100 pb-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Quản lý nhanh</h2>
            <p className="text-xs text-slate-500">
              Truy cập trực tiếp các phân hệ điều hành tuyển sinh &amp; trợ lý AI
            </p>
          </div>
          <span className="text-xs font-semibold text-blue-700">
            4 phân hệ chính
          </span>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <QuickAction
            tag="Tri thức RAG"
            title="Knowledge"
            description="Thêm, xem chunks hoặc xóa tài liệu PDF tuyển sinh."
            accent="blue"
            icon={BookOpen}
            onClick={() => navigate("/admin/knowledge")}
          />

          <QuickAction
            tag="Tuyển sinh"
            title="Thí sinh tiềm năng"
            description="Cập nhật trạng thái tư vấn và xuất danh sách CSV."
            accent="amber"
            icon={UserCheck}
            onClick={() => navigate("/admindashboard/leads")}
          />

          <QuickAction
            tag="Hỗ trợ AI"
            title="Lịch sử chat AI"
            description="Can thiệp trả lời thí sinh và chuyển hồ sơ sang Leads."
            accent="teal"
            icon={MessageSquareText}
            onClick={() => navigate("/admindashboard/conversations")}
          />

          <QuickAction
            tag="Phân quyền"
            title="Người dùng"
            description="Tạo, phân quyền và quản lý tài khoản nhân sự."
            accent="indigo"
            icon={Users}
            onClick={() => navigate("/admin/users")}
          />
        </div>
      </div>
    </div>
  );
}

type CardAccent = "blue" | "indigo" | "amber" | "teal";

const ACCENT_STYLES: Record<
  CardAccent,
  {
    topBorder: string;
    iconWrap: string;
    badge: string;
    valueText: string;
    linkText: string;
  }
> = {
  blue: {
    topBorder: "border-t-blue-700",
    iconWrap: "bg-blue-50 text-blue-700 ring-1 ring-blue-200/70",
    badge: "bg-blue-50 text-blue-700",
    valueText: "text-blue-800",
    linkText: "text-blue-700 group-hover:text-blue-900",
  },
  indigo: {
    topBorder: "border-t-indigo-700",
    iconWrap: "bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200/70",
    badge: "bg-indigo-50 text-indigo-700",
    valueText: "text-indigo-800",
    linkText: "text-indigo-700 group-hover:text-indigo-900",
  },
  amber: {
    topBorder: "border-t-amber-500",
    iconWrap: "bg-amber-50 text-amber-700 ring-1 ring-amber-200/80",
    badge: "bg-amber-50 text-amber-800",
    valueText: "text-amber-700",
    linkText: "text-amber-700 group-hover:text-amber-900",
  },
  teal: {
    topBorder: "border-t-teal-600",
    iconWrap: "bg-teal-50 text-teal-700 ring-1 ring-teal-200/70",
    badge: "bg-teal-50 text-teal-700",
    valueText: "text-teal-700",
    linkText: "text-teal-700 group-hover:text-teal-900",
  },
};

interface DashboardCardProps {
  title: string;
  badge: string;
  value: string;
  description: string;
  actionLabel: string;
  accent: CardAccent;
  icon: typeof BookOpen;
  onClick?: () => void;
}

function DashboardCard({
  title,
  badge,
  value,
  description,
  actionLabel,
  accent,
  icon: Icon,
  onClick,
}: DashboardCardProps) {
  const style = ACCENT_STYLES[accent];

  return (
    <button
      type="button"
      onClick={onClick}
      className={`group flex flex-col justify-between rounded-2xl border border-slate-200/90 border-t-4 ${style.topBorder} bg-white p-5 text-left shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md`}
    >
      <div>
        <div className="flex items-center justify-between gap-2">
          <div
            className={`flex h-10 w-10 items-center justify-center rounded-xl ${style.iconWrap}`}
          >
            <Icon size={19} />
          </div>
          <span
            className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${style.badge}`}
          >
            {badge}
          </span>
        </div>

        <div className="mt-4 flex items-baseline justify-between gap-2">
          <h3 className="text-sm font-bold text-slate-800">{title}</h3>
          <span className={`text-3xl font-extrabold tracking-tight ${style.valueText}`}>
            {value}
          </span>
        </div>

        <p className="mt-1.5 text-xs leading-5 text-slate-500">{description}</p>
      </div>

      <div
        className={`mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-semibold ${style.linkText}`}
      >
        <span>{actionLabel}</span>
        <ArrowRight
          size={14}
          className="transition-transform duration-150 group-hover:translate-x-0.5"
        />
      </div>
    </button>
  );
}

interface QuickActionProps {
  tag: string;
  title: string;
  description: string;
  accent: CardAccent;
  icon: typeof BookOpen;
  onClick?: () => void;
}

function QuickAction({
  tag,
  title,
  description,
  accent,
  icon: Icon,
  onClick,
}: QuickActionProps) {
  const style = ACCENT_STYLES[accent];

  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-slate-50/60 p-5 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:bg-white hover:shadow-md"
    >
      <div>
        <div className="flex items-center justify-between gap-2">
          <div
            className={`flex h-9 w-9 items-center justify-center rounded-xl ${style.iconWrap}`}
          >
            <Icon size={17} />
          </div>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            {tag}
          </span>
        </div>

        <h3 className="mt-3.5 text-base font-bold text-slate-900 transition-colors group-hover:text-blue-700">
          {title}
        </h3>

        <p className="mt-1.5 text-xs leading-5 text-slate-600">{description}</p>
      </div>

      <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-blue-700">
        <span>Truy cập</span>
        <ArrowRight
          size={13}
          className="transition-transform duration-150 group-hover:translate-x-0.5"
        />
      </div>
    </button>
  );
}