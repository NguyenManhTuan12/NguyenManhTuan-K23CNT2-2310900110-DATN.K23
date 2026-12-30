import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import {
  Users,
  ShieldCheck,
  UserCheck,
  Search,
  Filter,
  UserPlus,
  KeyRound,
  Trash2,
  X,
  RefreshCw,
} from "lucide-react";
import api from "../../services/api";

export type UserRole = "admin" | "advisor";
export type UserStatus = "active" | "locked";

export interface StaffAccount {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  createdAt: string;
  passwordNote?: string;
}

function getAuthConfig() {
  const token =
    localStorage.getItem("accessToken") || localStorage.getItem("token");
  return token
    ? { headers: { Authorization: `Bearer ${token}` } }
    : null;
}

function mapApiUser(u: any): StaffAccount {
  return {
    id: String(u._id || u.id),
    name: u.name || "Không rõ tên",
    email: u.email || "",
    role: u.role === "admin" ? "admin" : "advisor",
    status: u.isActive === false ? "locked" : "active",
    createdAt: u.createdAt ? String(u.createdAt).slice(0, 10) : "—",
  };
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<StaffAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [toastMsg, setToastMsg] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState<"ALL" | UserRole>("ALL");

  // Modal tạo tài khoản mới
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newRole, setNewRole] = useState<UserRole>("advisor");
  const [newStatus, setNewStatus] = useState<UserStatus>("active");
  const [newPassword, setNewPassword] = useState("");
  const [formError, setFormError] = useState("");

  // Modal đặt lại mật khẩu
  const [passwordTarget, setPasswordTarget] = useState<StaffAccount | null>(
    null
  );
  const [nextPassword, setNextPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState("");

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? "" : prev));
    }, 3000);
  };

  // =========================================
  // Tải danh sách user từ MongoDB
  // =========================================
  const fetchUsers = useCallback(async () => {
    const config = getAuthConfig();
    if (!config) {
      setUsers([]);
      setErrorMsg("Thiếu token đăng nhập. Vui lòng đăng nhập bằng tài khoản Admin.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setErrorMsg("");

      const res = await api.get("/users", {
        ...config,
        params: {
          role: roleFilter,
          ...(searchTerm.trim() ? { search: searchTerm.trim() } : {}),
        },
      });

      const rows = Array.isArray(res.data?.data) ? res.data.data : [];
      setUsers(rows.map(mapApiUser));
    } catch (err: any) {
      console.error("Load users error:", err);
      setUsers([]);
      setErrorMsg(
        err?.response?.data?.message ||
          err?.message ||
          "Không thể tải danh sách tài khoản từ server."
      );
    } finally {
      setLoading(false);
    }
  }, [roleFilter, searchTerm]);

  useEffect(() => {
    void fetchUsers();
  }, [fetchUsers]);

  // =========================================
  // Khóa / Mở khóa tài khoản
  // =========================================
  const handleToggleStatus = async (user: StaffAccount) => {
    const config = getAuthConfig();
    if (!config) {
      setErrorMsg("Thiếu token đăng nhập.");
      return;
    }

    const nextActive = user.status !== "active";

    try {
      setErrorMsg("");
      const res = await api.patch(
        `/users/${user.id}`,
        { isActive: nextActive },
        config
      );

      if (!res.data?.success) {
        throw new Error(res.data?.message || "Cập nhật trạng thái thất bại.");
      }

      setUsers((prev) =>
        prev.map((item) =>
          item.id === user.id
            ? { ...item, status: nextActive ? "active" : "locked" }
            : item
        )
      );
      showToast(
        `Đã ${nextActive ? "mở khóa" : "khóa"} tài khoản ${user.name}.`
      );
    } catch (err: any) {
      setErrorMsg(
        err?.response?.data?.message ||
          err?.message ||
          "Không thể cập nhật trạng thái tài khoản."
      );
    }
  };

  // =========================================
  // Xóa tài khoản
  // =========================================
  const handleDeleteUser = async (user: StaffAccount) => {
    const activeAdmins = users.filter(
      (u) => u.role === "admin" && u.status === "active"
    );
    if (
      user.role === "admin" &&
      user.status === "active" &&
      activeAdmins.length <= 1
    ) {
      showToast("Không thể xóa tài khoản Admin đang hoạt động cuối cùng.");
      return;
    }

    if (!window.confirm(`Bạn có chắc chắn muốn xóa tài khoản "${user.name}"?`)) {
      return;
    }

    const config = getAuthConfig();
    if (!config) {
      setErrorMsg("Thiếu token đăng nhập.");
      return;
    }

    try {
      setErrorMsg("");
      const res = await api.delete(`/users/${user.id}`, config);
      if (!res.data?.success) {
        throw new Error(res.data?.message || "Không thể xóa tài khoản.");
      }

      setUsers((prev) => prev.filter((item) => item.id !== user.id));
      showToast(`Đã xóa tài khoản ${user.name}.`);
    } catch (err: any) {
      setErrorMsg(
        err?.response?.data?.message ||
          err?.message ||
          "Không thể xóa tài khoản."
      );
    }
  };

  // =========================================
  // Tạo tài khoản mới (ghi thẳng MongoDB)
  // =========================================
  const handleCreateAccount = async (e: FormEvent) => {
    e.preventDefault();
    setFormError("");

    const trimmedName = newName.trim();
    const trimmedEmail = newEmail.trim().toLowerCase();

    if (!trimmedName || trimmedName.length < 2) {
      setFormError("Vui lòng nhập họ tên hợp lệ (tối thiểu 2 ký tự).");
      return;
    }
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setFormError("Vui lòng nhập địa chỉ email hợp lệ.");
      return;
    }
    if (newPassword.length < 8) {
      setFormError("Mật khẩu khởi tạo cần ít nhất 8 ký tự.");
      return;
    }

    const config = getAuthConfig();
    if (!config) {
      setFormError("Thiếu token đăng nhập. Vui lòng đăng nhập lại bằng tài khoản Admin.");
      return;
    }

    try {
      setCreating(true);
      const res = await api.post(
        "/users",
        {
          name: trimmedName,
          email: trimmedEmail,
          password: newPassword,
          role: newRole,
          isActive: newStatus === "active",
        },
        config
      );

      if (!res.data?.success) {
        throw new Error(res.data?.message || "Không thể tạo tài khoản.");
      }

      if (res.data?.data?._id) {
        setUsers((prev) => [mapApiUser(res.data.data), ...prev]);
      } else {
        await fetchUsers();
      }

      setNewName("");
      setNewEmail("");
      setNewRole("advisor");
      setNewStatus("active");
      setNewPassword("");
      setFormError("");
      setIsCreateOpen(false);
      showToast(`Đã tạo tài khoản cho ${trimmedName}.`);
    } catch (err: any) {
      console.error("Create user error:", err);
      setFormError(
        err?.response?.data?.message ||
          err?.message ||
          "Không thể tạo tài khoản."
      );
    } finally {
      setCreating(false);
    }
  };

  // =========================================
  // Đặt lại mật khẩu
  // =========================================
  const handleSavePassword = async (e: FormEvent) => {
    e.preventDefault();
    if (!passwordTarget) return;

    if (nextPassword.length < 8) {
      setPasswordError("Mật khẩu mới cần ít nhất 8 ký tự.");
      return;
    }

    const config = getAuthConfig();
    if (!config) {
      setPasswordError("Thiếu token đăng nhập.");
      return;
    }

    try {
      setSavingPassword(true);
      setPasswordError("");

      const res = await api.patch(
        `/users/${passwordTarget.id}/password`,
        { password: nextPassword },
        config
      );

      if (!res.data?.success) {
        throw new Error(res.data?.message || "Không thể cập nhật mật khẩu.");
      }

      const targetName = passwordTarget.name;
      setUsers((prev) =>
        prev.map((u) =>
          u.id === passwordTarget.id
            ? { ...u, passwordNote: "Vừa cập nhật mật khẩu" }
            : u
        )
      );
      setPasswordTarget(null);
      setNextPassword("");
      showToast(`Đã cập nhật mật khẩu cho ${targetName}.`);
    } catch (err: any) {
      setPasswordError(
        err?.response?.data?.message ||
          "Backend chưa hỗ trợ API PATCH /users/:id/password hoặc xảy ra lỗi."
      );
    } finally {
      setSavingPassword(false);
    }
  };

  const filteredUsers = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return users.filter((u) => {
      const matchesSearch =
        !q ||
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q);
      const matchesRole = roleFilter === "ALL" || u.role === roleFilter;
      return matchesSearch && matchesRole;
    });
  }, [users, searchTerm, roleFilter]);

  const totalAccounts = users.length;
  const adminCount = users.filter((u) => u.role === "admin").length;
  const activeAdvisorCount = users.filter(
    (u) => u.role === "advisor" && u.status === "active"
  ).length;

  return (
    <div className="min-h-screen space-y-6 bg-slate-50 p-6 sm:p-8">
      {/* Header trang */}
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <span className="inline-block rounded-md bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-blue-700">
            Đại học Nguyễn Trãi · Quản trị nhân sự
          </span>
          <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900">
            Quản trị Người dùng &amp; Nhân sự
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Quản lý tài khoản cán bộ tuyển sinh, phân quyền và cấp quyền truy
            cập hệ thống Đại học Nguyễn Trãi (NTU).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => void fetchUsers()}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-600 shadow-2xs transition hover:bg-slate-100 disabled:opacity-60"
          >
            <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
            <span>Làm mới</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setFormError("");
              setIsCreateOpen(true);
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            <UserPlus size={17} />
            <span>Tạo tài khoản mới</span>
          </button>
        </div>
      </div>

      {/* Thông báo thao tác / lỗi */}
      {toastMsg && (
        <div className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-2.5 text-xs font-semibold text-blue-800">
          {toastMsg}
        </div>
      )}

      {errorMsg && (
        <div className="flex items-center justify-between rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-700">
          <span>{errorMsg}</span>
          <button
            type="button"
            onClick={() => setErrorMsg("")}
            className="text-rose-600 hover:opacity-75"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* 3 thẻ thống kê */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Tổng số tài khoản
            </p>
            <h3 className="mt-1 text-2xl font-bold text-slate-900">
              {totalAccounts}
            </h3>
          </div>
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <Users size={22} />
          </div>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Quản trị viên (Admin)
            </p>
            <h3 className="mt-1 text-2xl font-bold text-indigo-700">
              {adminCount}
            </h3>
          </div>
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <ShieldCheck size={22} />
          </div>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Tư vấn viên hoạt động
            </p>
            <h3 className="mt-1 text-2xl font-bold text-emerald-600">
              {activeAdvisorCount}
            </h3>
          </div>
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <UserCheck size={22} />
          </div>
        </div>
      </div>

      {/* Bộ lọc & bảng nhân sự */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col items-center justify-between gap-4 border-b border-slate-100 bg-white p-5 sm:flex-row">
          <div className="relative w-full sm:w-80">
            <Search
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              size={17}
            />
            <input
              type="text"
              placeholder="Tìm theo tên hoặc email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full rounded-xl border border-slate-200 py-2 pl-10 pr-4 text-sm transition focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex w-full items-center gap-2.5 sm:w-auto">
            <Filter size={17} className="text-slate-400" />
            <select
              value={roleFilter}
              onChange={(e) =>
                setRoleFilter(e.target.value as "ALL" | UserRole)
              }
              className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="ALL">Tất cả vai trò</option>
              <option value="admin">Admin</option>
              <option value="advisor">Tư vấn viên</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                <th className="px-6 py-4">Thành viên</th>
                <th className="px-6 py-4">Vai trò</th>
                <th className="px-6 py-4">Trạng thái</th>
                <th className="px-6 py-4">Ngày tạo</th>
                <th className="px-6 py-4 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-400">
                    Đang tải danh sách tài khoản...
                  </td>
                </tr>
              ) : filteredUsers.length > 0 ? (
                filteredUsers.map((user) => (
                  <tr key={user.id} className="transition hover:bg-slate-50/70">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-sm font-bold uppercase text-slate-700">
                          {user.name.charAt(0)}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-900">
                            {user.name}
                          </p>
                          <p className="text-xs text-slate-400">{user.email}</p>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      {user.role === "admin" ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-purple-50 px-2.5 py-1 text-xs font-semibold text-purple-700 ring-1 ring-purple-200/70">
                          <ShieldCheck size={13} /> Admin
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 ring-1 ring-blue-200/70">
                          <UserCheck size={13} /> Tư vấn viên
                        </span>
                      )}
                    </td>

                    <td className="px-6 py-4">
                      <button
                        type="button"
                        onClick={() => void handleToggleStatus(user)}
                        title="Bấm để đổi trạng thái Hoạt động / Đã khóa"
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold transition ${
                          user.status === "active"
                            ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                            : "bg-slate-100 text-slate-500 hover:bg-slate-200"
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            user.status === "active"
                              ? "bg-emerald-500"
                              : "bg-slate-400"
                          }`}
                        />
                        <span>
                          {user.status === "active" ? "Hoạt động" : "Đã khóa"}
                        </span>
                      </button>
                    </td>

                    <td className="px-6 py-4 text-xs text-slate-500">
                      <div>{user.createdAt}</div>
                      {user.passwordNote && (
                        <div className="mt-0.5 text-[11px] text-blue-600">
                          {user.passwordNote}
                        </div>
                      )}
                    </td>

                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setPasswordTarget(user);
                            setNextPassword("");
                            setPasswordError("");
                          }}
                          title="Đặt lại mật khẩu"
                          className="rounded-lg p-1.5 text-slate-400 transition hover:bg-blue-50 hover:text-blue-600"
                        >
                          <KeyRound size={16} />
                        </button>

                        <button
                          type="button"
                          onClick={() => void handleDeleteUser(user)}
                          title="Xóa tài khoản"
                          className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-400">
                    Không tìm thấy tài khoản nào khớp điều kiện lọc.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal tạo tài khoản mới */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-2xs">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Tạo tài khoản nhân sự mới
                </h2>
                <p className="text-xs text-slate-500">
                  Cấp quyền truy cập cổng quản trị Đại học Nguyễn Trãi (NTU)
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsCreateOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={18} />
              </button>
            </div>

            <form
              noValidate
              onSubmit={handleCreateAccount}
              className="mt-4 space-y-3.5"
            >
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Họ và tên
                </label>
                <input
                  type="text"
                  placeholder="VD: Phạm Minh Tuấn"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Email đăng nhập
                </label>
                <input
                  type="email"
                  placeholder="VD: tuan.pm@ntu.edu.vn"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Vai trò
                  </label>
                  <select
                    value={newRole}
                    onChange={(e) => setNewRole(e.target.value as UserRole)}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="advisor">Tư vấn viên</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Trạng thái
                  </label>
                  <select
                    value={newStatus}
                    onChange={(e) =>
                      setNewStatus(e.target.value as UserStatus)
                    }
                    className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="active">Hoạt động</option>
                    <option value="locked">Đã khóa</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Mật khẩu khởi tạo (tối thiểu 8 ký tự)
                </label>
                <input
                  type="password"
                  placeholder="••••••••"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {formError && (
                <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-600">
                  {formError}
                </p>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {creating ? "Đang lưu..." : "Lưu tài khoản"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal đặt lại mật khẩu */}
      {passwordTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-2xs">
          <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  Đặt lại mật khẩu
                </h2>
                <p className="text-xs text-slate-500">{passwordTarget.email}</p>
              </div>
              <button
                type="button"
                onClick={() => setPasswordTarget(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={16} />
              </button>
            </div>

            <form
              noValidate
              onSubmit={handleSavePassword}
              className="mt-4 space-y-3"
            >
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Mật khẩu mới (tối thiểu 8 ký tự)
                </label>
                <input
                  type="password"
                  placeholder="Nhập mật khẩu mới..."
                  value={nextPassword}
                  onChange={(e) => setNextPassword(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {passwordError && (
                <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-600">
                  {passwordError}
                </p>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPasswordTarget(null)}
                  className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={savingPassword}
                  className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {savingPassword ? "Đang cập nhật..." : "Cập nhật"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
