export type LeadStatus = "NEW" | "CONTACTED" | "SUBMITTED";

export interface AdmissionLead {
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

export interface ChatMessageItem {
  id: string;
  sender: "student" | "bot" | "advisor";
  text: string;
  time: string;
}

export interface AdminConversation {
  id: string;
  studentName: string;
  contactInfo: string;
  lastTime: string;
  status: "RESOLVED" | "NEEDS_SUPPORT";
  majorCode?: string;
  majorName?: string;
  messages: ChatMessageItem[];
}

export interface KnowledgeDocItem {
  id: string;
  fileName: string;
  description: string;
  format: string;
  chunkCount: number;
  status: "READY" | "INDEXING";
  updatedAt: string;
}

export interface StaffSummaryItem {
  id: string;
  name: string;
  email: string;
  role: "admin" | "advisor";
  status: "active" | "locked";
  createdAt: string;
}

const LEADS_STORAGE_KEY = "ntu_admin_leads_2026";
const CONVERSATIONS_STORAGE_KEY = "ntu_admin_conversations_2026";
const KNOWLEDGE_STORAGE_KEY = "ntu_admin_knowledge_2026";
const KNOWLEDGE_SEED_FLAG = "ntu_admin_knowledge_seeded_v1";
const USERS_STORAGE_KEY = "ntu_admin_users_2026";
const ADMIN_SYNC_EVENT = "ntu-admin-store-updated";

const DEFAULT_LEADS: AdmissionLead[] = [
  {
    id: "lead-1",
    name: "Trần Bảo Nam",
    note: "Quan tâm xét tuyển học bạ và mức học phí dự kiến 2026 tại Đại học Nguyễn Trãi.",
    phone: "0912 345 689",
    email: "baonam.tran@gmail.com",
    majorCode: "7480201",
    majorName: "Công nghệ thông tin",
    status: "NEW",
    submittedAt: "2026-11-21 09:40",
  },
  {
    id: "lead-2",
    name: "Lê Hoàng Yến",
    note: "Đã trao đổi về tổ hợp A00, A01, D01 và quy đổi chứng chỉ Tiếng Anh.",
    phone: "0988 776 554",
    email: "hoangyen.le@gmail.com",
    majorCode: "7480107",
    majorName: "Trí tuệ nhân tạo",
    status: "CONTACTED",
    submittedAt: "2026-11-22 15:20",
  },
  {
    id: "lead-3",
    name: "Nguyễn Minh Đức",
    note: "Đã xác nhận hồ sơ đăng ký xét tuyển theo nguyện vọng.",
    phone: "0904 123 998",
    email: "minhduc.nguyen@gmail.com",
    majorCode: "7340101",
    majorName: "Quản trị kinh doanh",
    status: "SUBMITTED",
    submittedAt: "2026-11-21 11:05",
  },
  {
    id: "lead-4",
    name: "Phạm Thu Thảo",
    note: "Hỏi thêm về nội dung đào tạo phần mềm và đồ án thực hành.",
    phone: "0971 889 002",
    email: "thuthao.pham@gmail.com",
    majorCode: "7480103",
    majorName: "Kỹ thuật phần mềm",
    status: "NEW",
    submittedAt: "2026-11-20 16:45",
  },
];

const DEFAULT_CONVERSATIONS: AdminConversation[] = [
  {
    id: "conv-1042",
    studentName: "Thí sinh ẩn danh #1042",
    contactInfo: "SĐT: 0912***321 · Thời gian: 14:25 - 29/09/2026",
    lastTime: "14:25",
    status: "RESOLVED",
    majorCode: "7480201",
    majorName: "Công nghệ thông tin",
    messages: [
      {
        id: "m-1",
        sender: "student",
        text: "Học phí ngành Công nghệ thông tin năm 2026 tại Đại học Nguyễn Trãi là bao nhiêu ạ?",
        time: "14:22",
      },
      {
        id: "m-2",
        sender: "bot",
        text: "Chào bạn! Theo thông báo tuyển sinh năm 2026 tại Đại học Nguyễn Trãi, mức học phí dự kiến khoảng 500.000 – 800.000đ/tín chỉ (tương đương khoảng 10 triệu đồng/học kỳ), tùy chương trình đào tạo và số tín chỉ đăng ký.",
        time: "14:23",
      },
      {
        id: "m-3",
        sender: "student",
        text: "Có phương thức xét tuyển nào ngoài thi THPT không ad?",
        time: "14:24",
      },
      {
        id: "m-4",
        sender: "bot",
        text: "Có bạn nhé! Đại học Nguyễn Trãi áp dụng xét tuyển theo kết quả thi tốt nghiệp THPT, xét tuyển theo học bạ và xét tuyển thẳng theo quy định tuyển sinh của nhà trường.",
        time: "14:25",
      },
    ],
  },
  {
    id: "conv-1041",
    studentName: "Thí sinh ẩn danh #1041",
    contactInfo: "Chưa cung cấp SĐT · Thời gian: 11:18 - 29/09/2026",
    lastTime: "11:18",
    status: "RESOLVED",
    majorCode: "7340101",
    majorName: "Quản trị kinh doanh",
    messages: [
      {
        id: "m-5",
        sender: "student",
        text: "Trường có ký túc xá và hỗ trợ cho sinh viên năm nhất không?",
        time: "11:17",
      },
      {
        id: "m-6",
        sender: "bot",
        text: "Bạn có thể theo dõi thông báo hỗ trợ sinh viên và thủ tục nhập học chính thức của Đại học Nguyễn Trãi (NTU) để cập nhật thông tin chỗ ở và hồ sơ liên quan.",
        time: "11:18",
      },
    ],
  },
  {
    id: "conv-1043",
    studentName: "Trần Bảo Nam",
    contactInfo: "SĐT: 0912***689 · Thời gian: 09:42 - 21/11/2026",
    lastTime: "09:42",
    status: "NEEDS_SUPPORT",
    majorCode: "7480201",
    majorName: "Công nghệ thông tin",
    messages: [
      {
        id: "m-7",
        sender: "student",
        text: "Em muốn hỏi thêm về hồ sơ xét tuyển học bạ và tổ hợp A01 cho ngành Công nghệ thông tin.",
        time: "09:42",
      },
    ],
  },
];

export const DEFAULT_KNOWLEDGE_DOCS: KnowledgeDocItem[] = [
  {
    id: "doc-1",
    fileName: "admission 2026.pdf",
    description: "Dữ liệu được import từ file PDF admission 2026.pdf",
    format: "PDF Document",
    chunkCount: 11,
    status: "READY",
    updatedAt: "2026-11-17",
  },
  {
    id: "doc-2",
    fileName: "tuyensinh2026.pdf",
    description: "Dữ liệu được import từ file PDF tuyensinh2026.pdf",
    format: "PDF Document",
    chunkCount: 2,
    status: "READY",
    updatedAt: "2026-10-15",
  },
  {
    id: "doc-3",
    fileName: "NguyenManhTuan_2310900110_K23CNT2.pdf",
    description:
      "Dữ liệu được import từ file PDF NguyenManhTuan_2310900110_K23CNT2.pdf",
    format: "PDF Document",
    chunkCount: 1,
    status: "READY",
    updatedAt: "2026-08-29",
  },
];

function emitAdminStoreUpdated() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(ADMIN_SYNC_EVENT));
  }
}

export function subscribeAdminStore(listener: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(ADMIN_SYNC_EVENT, listener);
  window.addEventListener("storage", listener);
  return () => {
    window.removeEventListener(ADMIN_SYNC_EVENT, listener);
    window.removeEventListener("storage", listener);
  };
}

export function getAdminLeads(): AdmissionLead[] {
  if (typeof window === "undefined") return DEFAULT_LEADS;
  try {
    const raw = localStorage.getItem(LEADS_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(LEADS_STORAGE_KEY, JSON.stringify(DEFAULT_LEADS));
      return DEFAULT_LEADS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : DEFAULT_LEADS;
  } catch {
    return DEFAULT_LEADS;
  }
}

export function saveAdminLeads(leads: AdmissionLead[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(LEADS_STORAGE_KEY, JSON.stringify(leads));
  emitAdminStoreUpdated();
}

export function promoteConversationToLead(
  conv: AdminConversation
): AdmissionLead {
  const leads = getAdminLeads();
  const existing = leads.find(
    (item) => item.name.toLowerCase() === conv.studentName.toLowerCase()
  );
  if (existing) return existing;

  const firstStudentMsg =
    conv.messages.find((m) => m.sender === "student")?.text ||
    "Cần tư vấn viên hỗ trợ thêm qua hội thoại AI.";

  const created: AdmissionLead = {
    id: `lead-${Date.now()}`,
    name: conv.studentName,
    note: `Từ chat AI: ${firstStudentMsg}`,
    phone: "Chưa cập nhật",
    email: "chua.capnhat@ntu.edu.vn",
    majorCode: conv.majorCode || "7480201",
    majorName: conv.majorName || "Công nghệ thông tin",
    status: "NEW",
    submittedAt: new Date().toISOString().slice(0, 16).replace("T", " "),
  };

  saveAdminLeads([created, ...leads]);
  return created;
}

export function getAdminConversations(): AdminConversation[] {
  if (typeof window === "undefined") return DEFAULT_CONVERSATIONS;
  try {
    const raw = localStorage.getItem(CONVERSATIONS_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(
        CONVERSATIONS_STORAGE_KEY,
        JSON.stringify(DEFAULT_CONVERSATIONS)
      );
      return DEFAULT_CONVERSATIONS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : DEFAULT_CONVERSATIONS;
  } catch {
    return DEFAULT_CONVERSATIONS;
  }
}

export function saveAdminConversations(conversations: AdminConversation[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(
    CONVERSATIONS_STORAGE_KEY,
    JSON.stringify(conversations)
  );
  emitAdminStoreUpdated();
}

export function getAdminKnowledge(): KnowledgeDocItem[] {
  if (typeof window === "undefined") return DEFAULT_KNOWLEDGE_DOCS;
  try {
    const seeded = localStorage.getItem(KNOWLEDGE_SEED_FLAG);
    const raw = localStorage.getItem(KNOWLEDGE_STORAGE_KEY);
    if (!seeded || !raw) {
      localStorage.setItem(KNOWLEDGE_SEED_FLAG, "1");
      localStorage.setItem(
        KNOWLEDGE_STORAGE_KEY,
        JSON.stringify(DEFAULT_KNOWLEDGE_DOCS)
      );
      return DEFAULT_KNOWLEDGE_DOCS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : DEFAULT_KNOWLEDGE_DOCS;
  } catch {
    return DEFAULT_KNOWLEDGE_DOCS;
  }
}

export function saveAdminKnowledge(docs: KnowledgeDocItem[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(KNOWLEDGE_SEED_FLAG, "1");
  localStorage.setItem(KNOWLEDGE_STORAGE_KEY, JSON.stringify(docs));
  emitAdminStoreUpdated();
}

export function getAdminUsersSummary(): StaffSummaryItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(USERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveAdminUsersSummary(users: StaffSummaryItem[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
  emitAdminStoreUpdated();
}

export function exportLeadsToCsv(
  leads: AdmissionLead[],
  filename = "danh-sach-thi-sinh-tiem-nang-ntu-2026.csv"
) {
  const statusLabelMap: Record<LeadStatus, string> = {
    NEW: "Mới - Chưa gọi",
    CONTACTED: "Đã liên hệ",
    SUBMITTED: "Đã nộp hồ sơ",
  };

  const headers = [
    "Họ tên",
    "Số điện thoại",
    "Email",
    "Mã ngành",
    "Ngành quan tâm",
    "Trạng thái",
    "Thời gian gửi",
    "Ghi chú",
  ];

  const escapeCsv = (val: string) =>
    `"${String(val ?? "").replace(/"/g, '""')}"`;

  const rows = leads.map((lead) =>
    [
      lead.name,
      lead.phone,
      lead.email,
      lead.majorCode,
      lead.majorName,
      statusLabelMap[lead.status] ?? lead.status,
      lead.submittedAt,
      lead.note,
    ]
      .map(escapeCsv)
      .join(",")
  );

  const csvContent =
    "\uFEFF" + [headers.map(escapeCsv).join(","), ...rows].join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}