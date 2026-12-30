import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  BookOpen,
  Users,
  LogOut,
  MessageSquareText,
  BarChart3,
  UserCheck,
  ShieldCheck,
  Layers,
  Sparkles,
  Settings2,
} from "lucide-react";

type IconTone = "blue" | "indigo" | "teal" | "amber" | "sky" | "violet";
type StaffRole = "admin" | "advisor";

export interface SidebarUser {
  id?: string;
  name?: string;
  email?: string;
  role?: string;
}

interface SidebarProps {
  role?: StaffRole;
  user?: SidebarUser | null;
  canManageAdmin?: boolean;
}

const TONE_CLASSES: Record<IconTone, string> = {
  blue: "bg-blue-100/80 text-blue-700 ring-1 ring-blue-200/70",
  indigo: "bg-indigo-100/80 text-indigo-700 ring-1 ring-indigo-200/70",
  teal: "bg-teal-100/80 text-teal-700 ring-1 ring-teal-200/70",
  amber: "bg-amber-100/85 text-amber-700 ring-1 ring-amber-200/80",
  sky: "bg-sky-100/85 text-sky-700 ring-1 ring-sky-200/70",
  violet: "bg-violet-100/80 text-violet-700 ring-1 ring-violet-200/70",
};

function readStoredUser(): SidebarUser | null {
  try {
    const raw = localStorage.getItem("user");
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? (parsed as SidebarUser) : null;
  } catch {
    return null;
  }
}

export default function Sidebar({ role, user, canManageAdmin }: SidebarProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const [storedUser, setStoredUser] = useState<SidebarUser | null>(() =>
    readStoredUser()
  );

  useEffect(() => {
    const syncUser = () => setStoredUser(readStoredUser());
    window.addEventListener("storage", syncUser);
    window.addEventListener("auth-user-updated", syncUser);
    return () => {
      window.removeEventListener("storage", syncUser);
      window.removeEventListener("auth-user-updated", syncUser);
    };
  }, []);

  const activeUser = user ?? storedUser;

  const resolvedRole: StaffRole = useMemo(() => {
    const rawRole = String(role || activeUser?.role || "").toLowerCase();
    return rawRole === "admin" ? "admin" : "advisor";
  }, [role, activeUser?.role]);

  const isAdmin =
    typeof canManageAdmin === "boolean"
      ? canManageAdmin
      : resolvedRole === "admin";

  const displayName = activeUser?.name?.trim() || "Cán bộ tuyển sinh NTU";
  const displayEmail =
    activeUser?.email?.trim() || "chua-cap-nhat@ntu.edu.vn";

  const navigationGroups = useMemo(() => {
    const groups = [
      {
        group: "TỔNG QUAN",
        groupIcon: Layers,
        adminOnly: false,
        items: [
          {
            label: "Tổng quan",
            path: "/admindashboard",
            icon: LayoutDashboard,
            tone: "blue" as IconTone,
          },
          {
            label: "Thống kê tuyển sinh",
            path: "/admindashboard/analytics",
            icon: BarChart3,
            tone: "sky" as IconTone,
          },
        ],
      },
      {
        group: "AI & TUYỂN SINH",
        groupIcon: Sparkles,
        adminOnly: false,
        items: [
          {
            label: "Lịch sử chat AI",
            path: "/admindashboard/conversations",
            icon: MessageSquareText,
            tone: "teal" as IconTone,
            badge: "Mới",
          },
          {
            label: "Tài liệu (Knowledge)",
            path: "/admin/knowledge",
            icon: BookOpen,
            tone: "indigo" as IconTone,
          },
          {
            label: "Thí sinh tiềm năng",
            path: "/admindashboard/leads",
            icon: UserCheck,
            tone: "amber" as IconTone,
          },
        ],
      },
      {
        group: "QUẢN TRỊ",
        groupIcon: Settings2,
        adminOnly: true,
        items: [
          {
            label: "Người dùng & Nhân sự",
            path: "/admin/users",
            icon: Users,
            tone: "violet" as IconTone,
          },
        ],
      },
    ];

    return groups.filter((g) => !g.adminOnly || isAdmin);
  }, [isAdmin]);

  const handleLogout = () => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("user");
    window.dispatchEvent(new Event("auth-user-updated"));
    navigate("/");
  };

  return (
    <aside className="fixed left-0 top-0 z-40 flex h-screen w-64 flex-col border-r border-slate-200/90 bg-white shadow-xs">
      {/* =========================
          LOGO & BRAND
      ========================= */}
      <div className="flex h-16 items-center border-b border-slate-100 px-4">
        <button
          type="button"
          onClick={() => navigate("/admindashboard")}
          className="flex w-full items-center gap-3 rounded-xl px-1.5 py-1.5 text-left transition hover:bg-slate-50"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-700 to-indigo-700 text-xs font-extrabold tracking-wide text-white shadow-sm shadow-blue-200/80">
            NTU
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold tracking-tight text-slate-900">
              Đại học Nguyễn Trãi
            </p>
            <p className="truncate text-xs font-medium text-slate-400">
              {isAdmin ? "Admin Portal · NTU" : "Advisor Portal · NTU"}
            </p>
          </div>
        </button>
      </div>

      {/* =========================
          NAVIGATION MENU (KHỐI THẺ + HỘP ICON MÀU)
      ========================= */}
      <nav className="custom-scrollbar flex-1 space-y-3.5 overflow-y-auto p-3.5">
        {navigationGroups.map((group) => {
          const GroupIcon = group.groupIcon;

          return (
            <div
              key={group.group}
              className="rounded-2xl border border-slate-200/80 bg-slate-50/75 p-2.5"
            >
              <div className="mb-2 flex items-center gap-1.5 px-2 pt-0.5 text-[11px] font-bold tracking-wider text-blue-800/80">
                <GroupIcon size={13} className="text-blue-700" />
                <span>{group.group}</span>
              </div>

              <div className="space-y-1.5">
                {group.items.map((item) => {
                  const isActive = location.pathname === item.path;
                  const Icon = item.icon;

                  return (
                    <button
                      key={item.path}
                      type="button"
                      onClick={() => navigate(item.path)}
                      className={`group flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-[13px] font-semibold transition-all duration-150 ${
                        isActive
                          ? "bg-gradient-to-r from-blue-700 to-indigo-700 text-white shadow-sm shadow-blue-200/80"
                          : "text-slate-700 hover:bg-white hover:text-blue-800 hover:shadow-2xs"
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors ${
                            isActive
                              ? "bg-white/20 text-white ring-1 ring-white/25"
                              : TONE_CLASSES[item.tone]
                          }`}
                        >
                          <Icon size={16} strokeWidth={2} />
                        </span>
                        <span className="truncate">{item.label}</span>
                      </div>

                      {item.badge && (
                        <span
                          className={`ml-1.5 shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                            isActive
                              ? "bg-amber-400 text-slate-950"
                              : "bg-blue-100 text-blue-700"
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>

      {/* =========================
          USER PROFILE & LOGOUT
      ========================= */}
      <div className="space-y-2 border-t border-slate-100 p-3.5">
        <div className="flex items-center gap-3 rounded-xl border border-slate-200/70 bg-slate-50/90 px-2.5 py-2">
          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ring-1 ${
              isAdmin
                ? "bg-blue-100/80 text-blue-700 ring-blue-200/70"
                : "bg-emerald-100/80 text-emerald-700 ring-emerald-200/70"
            }`}
          >
            <ShieldCheck size={18} />
          </div>
          <div className="min-w-0 overflow-hidden">
            <p className="truncate text-xs font-bold text-slate-800">
              {displayName}
            </p>
            <p className="truncate text-[11px] text-slate-400">
              {displayEmail}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="group flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-slate-500 transition hover:bg-rose-50 hover:text-rose-600"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 text-slate-500 transition group-hover:bg-rose-100 group-hover:text-rose-600">
            <LogOut size={15} strokeWidth={2} />
          </span>
          <span>Đăng xuất</span>
        </button>
      </div>
    </aside>
  );
}
