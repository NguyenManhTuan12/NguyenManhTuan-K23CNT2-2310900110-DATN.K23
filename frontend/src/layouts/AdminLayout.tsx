import { useEffect, useMemo, useState } from "react";
import { Link, Navigate, Outlet, useLocation } from "react-router-dom";

import Sidebar from "../components/layout/Sidebar";
import useSessionTimeout from "../hooks/useSessionTimeout";

type BackendStatus = "checking" | "online" | "offline";
type StaffRole = "admin" | "advisor";

export interface StoredUser {
  id?: string;
  name?: string;
  email?: string;
  role?: string;
}

const ADMIN_ONLY_PATHS = [
  "/admindashboard/users",
  "/admin/users",
  "/admin/knowledge",
  "/admindashboard/knowledge",
  "/admin/majors",
  "/admin/settings",
  "/admindashboard/settings",
];

const routeTitleMap: Record<string, { title: string; subtitle: string }> = {
  "/admin": {
    title: "Trung tâm điều hành tuyển sinh",
    subtitle:
      "Theo dõi dữ liệu tuyển sinh 2026, tri thức RAG và hội thoại tư vấn · Đại học Nguyễn Trãi",
  },
  "/admin/dashboard": {
    title: "Trung tâm điều hành tuyển sinh",
    subtitle:
      "Theo dõi dữ liệu tuyển sinh 2026, tri thức RAG và hội thoại tư vấn · Đại học Nguyễn Trãi",
  },
  "/admindashboard": {
    title: "Trung tâm điều hành tuyển sinh",
    subtitle:
      "Theo dõi dữ liệu tuyển sinh 2026, tri thức RAG và hội thoại tư vấn · Đại học Nguyễn Trãi",
  },
  "/admin/knowledge": {
    title: "Quản lý tri thức tuyển sinh (RAG)",
    subtitle:
      "Cập nhật tài liệu, học phí, phương thức xét tuyển và 5 ngành đào tạo · Đại học Nguyễn Trãi",
  },
  "/admin/majors": {
    title: "Quản lý ngành & chương trình đào tạo",
    subtitle:
      "Cấu hình mã ngành, tổ hợp môn (A00, A01, D01, C00) và khung tín chỉ · Đại học Nguyễn Trãi",
  },
  "/admin/conversations": {
    title: "Lịch sử hội thoại trợ lý AI",
    subtitle:
      "Giám sát câu hỏi của thí sinh và chất lượng phản hồi streaming · Đại học Nguyễn Trãi",
  },
  "/admindashboard/leads": {
    title: "Quản lý thí sinh tiềm năng (Leads)",
    subtitle:
      "Theo dõi và hỗ trợ thí sinh đăng ký tư vấn tuyển sinh 2026 · Đại học Nguyễn Trãi",
  },
  "/admindashboard/users": {
    title: "Quản trị người dùng & nhân sự",
    subtitle:
      "Phân quyền tài khoản Admin và Tư vấn viên · Đại học Nguyễn Trãi",
  },
  "/admin/users": {
    title: "Quản trị người dùng & nhân sự",
    subtitle:
      "Phân quyền tài khoản Admin và Tư vấn viên · Đại học Nguyễn Trãi",
  },
};

function getStoredUser(): StoredUser | null {
  try {
    const raw = localStorage.getItem("user");
    return raw ? (JSON.parse(raw) as StoredUser) : null;
  } catch {
    return null;
  }
}

export default function AdminLayout() {
  useSessionTimeout();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [backendStatus, setBackendStatus] = useState<BackendStatus>("checking");
  const [currentUser, setCurrentUser] = useState<StoredUser | null>(() =>
    getStoredUser()
  );

  useEffect(() => {
    const syncUser = () => setCurrentUser(getStoredUser());
    window.addEventListener("storage", syncUser);
    window.addEventListener("auth-user-updated", syncUser);
    return () => {
      window.removeEventListener("storage", syncUser);
      window.removeEventListener("auth-user-updated", syncUser);
    };
  }, []);

  const role: StaffRole | null = useMemo(() => {
    const normalized = String(currentUser?.role || "").toLowerCase();
    return normalized === "admin" || normalized === "advisor"
      ? normalized
      : null;
  }, [currentUser]);

  const isAdmin = role === "admin";
  const effectiveRole: StaffRole = role ?? "advisor";

  const isAdminOnlyRoute = ADMIN_ONLY_PATHS.some(
    (path) =>
      location.pathname === path || location.pathname.startsWith(`${path}/`)
  );

  const currentMeta = routeTitleMap[location.pathname] || {
    title: isAdmin ? "Trang quản trị hệ thống" : "Khu vực tư vấn tuyển sinh",
    subtitle:
      "Cổng thông tin & trợ lý AI tuyển sinh 2026 — Đại học Nguyễn Trãi (NTU)",
  };

  const checkBackend = async () => {
    setBackendStatus("checking");
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 3000);
      const res = await fetch("http://localhost:3011/api/health", {
        signal: controller.signal,
      }).catch(() =>
        fetch("http://localhost:3011/api/chat", {
          method: "OPTIONS",
          signal: controller.signal,
        })
      );
      clearTimeout(timer);
      setBackendStatus(
        res && (res.ok || res.status < 500) ? "online" : "offline"
      );
    } catch {
      setBackendStatus("offline");
    }
  };

  useEffect(() => {
    void checkBackend();
    const interval = setInterval(() => {
      void checkBackend();
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  // Nếu không phải admin thì không cho vào phần quản trị
  if (!isAdmin && isAdminOnlyRoute) {
    return <Navigate to="/admindashboard" replace />;
  }

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      {/* Desktop Sidebar */}
      <div className="hidden lg:block">
        <Sidebar
          role={effectiveRole}
          user={currentUser}
          canManageAdmin={isAdmin}
        />
      </div>

      {/* Mobile Sidebar Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 w-64 max-w-[80vw] bg-white shadow-xl">
            <Sidebar
              role={effectiveRole}
              user={currentUser}
              canManageAdmin={isAdmin}
            />
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="min-h-screen lg:pl-64">
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 lg:hidden"
                aria-label="Mở menu quản trị"
              >
                ☰
              </button>

              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-md px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-white ${
                      isAdmin ? "bg-blue-600" : "bg-emerald-600"
                    }`}
                  >
                    {isAdmin ? "NTU Admin" : "NTU Advisor"}
                  </span>
                  <h1 className="truncate text-base font-bold text-slate-900 sm:text-lg">
                    {currentMeta.title}
                  </h1>
                </div>
                <p className="truncate text-xs text-slate-500">
                  {currentMeta.subtitle}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2.5">
              {(currentUser?.name || currentUser?.email) && (
                <div className="hidden text-right md:block">
                  {currentUser?.name && (
                    <p className="text-xs font-semibold text-slate-700">
                      {currentUser.name}
                    </p>
                  )}
                  {currentUser?.email && (
                    <p className="text-[11px] text-slate-500">
                      {currentUser.email}
                    </p>
                  )}
                </div>
              )}

              {/* Trạng thái Server 3011 */}
              <button
                type="button"
                onClick={() => void checkBackend()}
                title="Bấm để kiểm tra lại kết nối Backend (port 3011)"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold transition hover:bg-slate-100"
              >
                <span
                  className={`h-2.5 w-2.5 rounded-full ${
                    backendStatus === "online"
                      ? "bg-emerald-500"
                      : backendStatus === "checking"
                      ? "animate-pulse bg-amber-400"
                      : "bg-rose-500"
                  }`}
                />
                <span className="hidden sm:inline">
                  {backendStatus === "online"
                    ? "API :3011 Online"
                    : backendStatus === "checking"
                    ? "Đang kiểm tra..."
                    : "API :3011 Offline"}
                </span>
              </button>

              {/* Xem nhanh cổng tuyển sinh */}
              <Link
                to="/admissions"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-blue-700"
              >
                <span>Cổng tuyển sinh</span>
                <span>↗</span>
              </Link>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
