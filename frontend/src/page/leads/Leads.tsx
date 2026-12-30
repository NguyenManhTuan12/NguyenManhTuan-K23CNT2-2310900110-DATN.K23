import { useEffect, useMemo, useState } from "react";
import {
  UserCheck,
  Search,
  Filter,
  Phone,
  Mail,
  GraduationCap,
  CheckCircle2,
  Clock,
  PhoneCall,
  Trash2,
  FileSpreadsheet,
  StickyNote,
  X,
} from "lucide-react";
import {
  type AdmissionLead,
  type LeadStatus,
  getAdminLeads,
  saveAdminLeads,
  subscribeAdminStore,
  exportLeadsToCsv,
} from "../../utils/adminStore";

type BackendLeadStatus = "new" | "contacted" | "enrolled";

interface BackendLeadDto {
  _id?: string;
  id?: string;
  fullName?: string;
  name?: string;
  phone: string;
  email: string;
  majorCode: string;
  majorName: string;
  notes?: string;
  note?: string;
  status: BackendLeadStatus | LeadStatus;
  submittedAt?: string;
  createdAt?: string;
}

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:3011"
).replace(/\/+$/, "");

const LEADS_STORAGE_KEY = "tt_admin_leads_2026";

function toUiStatus(status: BackendLeadDto["status"]): LeadStatus {
  switch (status) {
    case "new":
    case "NEW":
      return "NEW";
    case "contacted":
    case "CONTACTED":
      return "CONTACTED";
    case "enrolled":
    case "SUBMITTED":
    default:
      return "SUBMITTED";
  }
}

function toBackendStatus(status: LeadStatus): BackendLeadStatus {
  switch (status) {
    case "NEW":
      return "new";
    case "CONTACTED":
      return "contacted";
    case "SUBMITTED":
      return "enrolled";
  }
}

function formatSubmittedAt(raw?: string): string {
  if (!raw) return "";
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) return raw;
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate()
  )} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function mapBackendLead(item: BackendLeadDto): AdmissionLead {
  return {
    id: String(item._id || item.id || ""),
    name: (item.fullName || item.name || "").trim(),
    phone: item.phone || "",
    email: item.email || "",
    majorCode: item.majorCode || "",
    majorName: item.majorName || "",
    status: toUiStatus(item.status),
    submittedAt: formatSubmittedAt(item.submittedAt || item.createdAt),
    note: item.notes ?? item.note ?? "",
  };
}

function getAuthHeaders(): HeadersInit {
  const token =
    localStorage.getItem("token") || localStorage.getItem("accessToken");
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export default function Leads() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | LeadStatus>("ALL");
  const [majorFilter, setMajorFilter] = useState<string>("ALL");
  const [leads, setLeads] = useState<AdmissionLead[]>(() =>
    typeof window === "undefined" ? [] : getAdminLeads()
  );
  const [selectedLead, setSelectedLead] = useState<AdmissionLead | null>(null);
  const [editingNote, setEditingNote] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [dataSource, setDataSource] = useState<"api" | "local">("local");

  const fetchLeadsFromApi = async () => {
    setIsLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/leads`, {
        headers: getAuthHeaders(),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const payload = await res.json();
      const rawList: BackendLeadDto[] = Array.isArray(payload)
        ? payload
        : payload.data || payload.leads || [];
      const mapped = rawList.map(mapBackendLead);
      setLeads(mapped);
      saveAdminLeads(mapped);
      setDataSource("api");
    } catch {
      setLeads(getAdminLeads());
      setDataSource("local");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLeadsFromApi();

    const syncLocal = () => {
      if (dataSource === "local") {
        setLeads(getAdminLeads());
      }
    };

    const handleStorage = (event: StorageEvent) => {
      if (event.key === LEADS_STORAGE_KEY) {
        syncLocal();
      }
    };

    const unsubscribe = subscribeAdminStore(syncLocal);
    window.addEventListener("storage", handleStorage);

    return () => {
      unsubscribe();
      window.removeEventListener("storage", handleStorage);
    };
  }, [dataSource]);

  const majorOptions = useMemo(() => {
    const map = new Map<string, string>();
    for (const lead of leads) {
      map.set(lead.majorCode, `${lead.majorName} (${lead.majorCode})`);
    }
    return Array.from(map.entries());
  }, [leads]);

  const handleUpdateStatus = async (id: string, newStatus: LeadStatus) => {
    const next = leads.map((lead) =>
      lead.id === id ? { ...lead, status: newStatus } : lead
    );
    setLeads(next);
    saveAdminLeads(next);
    if (selectedLead?.id === id) {
      setSelectedLead({ ...selectedLead, status: newStatus });
    }

    try {
      await fetch(`${API_BASE_URL}/api/leads/${id}`, {
        method: "PATCH",
        headers: getAuthHeaders(),
        body: JSON.stringify({ status: toBackendStatus(newStatus) }),
      });
    } catch {
      // Giữ trạng thái optimistic local nếu offline
    }
  };

  const handleOpenNoteModal = (lead: AdmissionLead) => {
    setSelectedLead(lead);
    setEditingNote(lead.note || "");
  };

  const handleSaveNote = async () => {
    if (!selectedLead) return;
    const trimmedNote = editingNote.trim();
    const next = leads.map((lead) =>
      lead.id === selectedLead.id ? { ...lead, note: trimmedNote } : lead
    );
    setLeads(next);
    saveAdminLeads(next);

    try {
      await fetch(`${API_BASE_URL}/api/leads/${selectedLead.id}`, {
        method: "PATCH",
        headers: getAuthHeaders(),
        body: JSON.stringify({ notes: trimmedNote }),
      });
    } catch {
      // Giữ bản lưu local nếu offline
    }

    setSelectedLead(null);
  };

  const handleDeleteLead = async (id: string) => {
    if (!window.confirm("Bạn có chắc chắn muốn xóa hồ sơ thí sinh này?")) return;
    const next = leads.filter((l) => l.id !== id);
    setLeads(next);
    saveAdminLeads(next);
    if (selectedLead?.id === id) {
      setSelectedLead(null);
    }

    try {
      await fetch(`${API_BASE_URL}/api/leads/${id}`, {
        method: "DELETE",
        headers: getAuthHeaders(),
      });
    } catch {
      // Đã cập nhật local
    }
  };

  const filteredLeads = leads.filter((lead) => {
    const keyword = searchTerm.trim().toLowerCase();
    const majorDisplay = `${lead.majorName} (${lead.majorCode})`.toLowerCase();
    const matchesSearch =
      !keyword ||
      lead.name.toLowerCase().includes(keyword) ||
      lead.phone.toLowerCase().includes(keyword) ||
      lead.email.toLowerCase().includes(keyword) ||
      majorDisplay.includes(keyword) ||
      (lead.note || "").toLowerCase().includes(keyword);
    const matchesStatus = statusFilter === "ALL" || lead.status === statusFilter;
    const matchesMajor = majorFilter === "ALL" || lead.majorCode === majorFilter;
    return matchesSearch && matchesStatus && matchesMajor;
  });

  const handleExportCSV = () => {
    const targetList = filteredLeads.length > 0 ? filteredLeads : leads;
    exportLeadsToCsv(targetList, "danh-sach-thi-sinh-ntu-2026.csv");
  };

  return (
    <div className="min-h-screen space-y-6 bg-slate-50 p-6 sm:p-8">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <span className="inline-block rounded-md bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-blue-700">
            Đại học Nguyễn Trãi · Quản trị tuyển sinh 2026
          </span>
          <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900">
            Quản lý Thí sinh tiềm năng (Leads)
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Đồng bộ dữ liệu đăng ký tư vấn từ MongoDB collection{" "}
            <code className="rounded bg-slate-200/70 px-1.5 py-0.5 text-xs text-slate-700">
              leads
            </code>{" "}
            ({dataSource === "api" ? "API trực tuyến" : "Cache cục bộ"}
            {isLoading ? " · Đang đồng bộ..." : ""}).
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCSV}
          className="flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm shadow-emerald-200 transition hover:bg-emerald-700"
        >
          <FileSpreadsheet size={18} />
          <span>Xuất danh sách Excel / CSV</span>
        </button>
      </div>

      {/* Thống kê nhanh */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Tổng số thí sinh liên hệ
            </p>
            <h3 className="mt-1 text-2xl font-bold text-slate-800">
              {leads.length}
            </h3>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <UserCheck size={24} />
          </div>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Cần liên hệ tư vấn
            </p>
            <h3 className="mt-1 text-2xl font-bold text-amber-600">
              {leads.filter((l) => l.status === "NEW").length}
            </h3>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
            <Clock size={24} />
          </div>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Đã hoàn tất nộp hồ sơ
            </p>
            <h3 className="mt-1 text-2xl font-bold text-emerald-600">
              {leads.filter((l) => l.status === "SUBMITTED").length}
            </h3>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <CheckCircle2 size={24} />
          </div>
        </div>
      </div>

      {/* Bộ lọc & bảng dữ liệu */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-slate-100 bg-white p-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:w-80">
            <Search
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              size={18}
            />
            <input
              type="text"
              placeholder="Tìm theo tên, SĐT, ngành học hoặc ghi chú..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full rounded-xl border border-slate-200 py-2 pl-10 pr-4 text-sm transition focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <GraduationCap size={17} className="text-slate-400" />
              <select
                value={majorFilter}
                onChange={(e) => setMajorFilter(e.target.value)}
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="ALL">Tất cả ngành học</option>
                {majorOptions.map(([code, label]) => (
                  <option key={code} value={code}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <Filter size={17} className="text-slate-400" />
              <select
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(e.target.value as "ALL" | LeadStatus)
                }
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="ALL">Tất cả trạng thái</option>
                <option value="NEW">Mới - Chưa gọi</option>
                <option value="CONTACTED">Đã liên hệ tư vấn</option>
                <option value="SUBMITTED">Đã nộp hồ sơ</option>
              </select>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                <th className="px-6 py-4">Thí sinh</th>
                <th className="px-6 py-4">Thông tin liên hệ</th>
                <th className="px-6 py-4">Ngành quan tâm</th>
                <th className="px-6 py-4">Trạng thái tư vấn</th>
                <th className="px-6 py-4">Thời gian gửi</th>
                <th className="px-6 py-4 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filteredLeads.length > 0 ? (
                filteredLeads.map((lead) => (
                  <tr key={lead.id} className="transition hover:bg-slate-50/70">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-100 text-sm font-bold uppercase text-blue-600">
                          {lead.name.charAt(0)}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-800">
                            {lead.name}
                          </p>
                          <p className="mt-0.5 line-clamp-1 max-w-xs text-xs text-slate-400">
                            {lead.note || "Chưa có ghi chú tư vấn."}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="space-y-1 px-6 py-4">
                      <div className="flex items-center gap-1.5 text-xs font-medium text-slate-700">
                        <Phone size={13} className="text-blue-600" />
                        <span>{lead.phone}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-slate-400">
                        <Mail size={13} />
                        <span>{lead.email}</span>
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                        <GraduationCap size={14} />
                        {lead.majorName} ({lead.majorCode})
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <select
                        value={lead.status}
                        onChange={(e) =>
                          handleUpdateStatus(
                            lead.id,
                            e.target.value as LeadStatus
                          )
                        }
                        className={`rounded-lg border px-2.5 py-1 text-xs font-semibold focus:outline-none ${
                          lead.status === "NEW"
                            ? "border-amber-200 bg-amber-50 text-amber-700"
                            : lead.status === "CONTACTED"
                            ? "border-blue-200 bg-blue-50 text-blue-700"
                            : "border-emerald-200 bg-emerald-50 text-emerald-700"
                        }`}
                      >
                        <option value="NEW">Mới - Chưa gọi</option>
                        <option value="CONTACTED">Đã liên hệ</option>
                        <option value="SUBMITTED">Đã nộp hồ sơ</option>
                      </select>
                    </td>

                    <td className="px-6 py-4 text-xs text-slate-500">
                      {lead.submittedAt}
                    </td>

                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          title="Xem / cập nhật ghi chú"
                          onClick={() => handleOpenNoteModal(lead)}
                          className="rounded-lg p-1.5 text-slate-400 transition hover:bg-blue-50 hover:text-blue-600"
                        >
                          <StickyNote size={16} />
                        </button>
                        <a
                          href={`tel:${lead.phone.replace(/\s+/g, "")}`}
                          title="Gọi điện ngay"
                          className="rounded-lg p-1.5 text-slate-400 transition hover:bg-emerald-50 hover:text-emerald-600"
                        >
                          <PhoneCall size={16} />
                        </a>
                        <button
                          type="button"
                          title="Xóa hồ sơ"
                          onClick={() => handleDeleteLead(lead.id)}
                          className="rounded-lg p-1.5 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    Chưa có hồ sơ thí sinh nào.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal xem & cập nhật ghi chú thí sinh */}
      {selectedLead && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-2xs">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                  Ghi chú tư vấn thí sinh
                </p>
                <h2 className="mt-1 text-lg font-bold text-slate-900">
                  {selectedLead.name}
                </h2>
                <p className="text-xs text-slate-500">
                  {selectedLead.majorName} ({selectedLead.majorCode}) ·{" "}
                  {selectedLead.phone}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedLead(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X size={18} />
              </button>
            </div>

            <textarea
              rows={4}
              value={editingNote}
              onChange={(e) => setEditingNote(e.target.value)}
              placeholder="Nhập nội dung trao đổi, tổ hợp quan tâm hoặc hồ sơ thí sinh..."
              className="mt-4 w-full rounded-xl border border-slate-200 p-3 text-sm text-slate-700 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />

            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSelectedLead(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={handleSaveNote}
                className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
              >
                Lưu ghi chú
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
