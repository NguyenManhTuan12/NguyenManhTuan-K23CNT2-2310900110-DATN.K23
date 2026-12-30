import { Navigate, Outlet } from "react-router-dom";

interface AdminRouteProps {
  allowedRoles?: Array<"admin" | "advisor">;
}

export default function AdminRoute({
  allowedRoles = ["admin", "advisor"],
}: AdminRouteProps) {
  const accessToken = localStorage.getItem("accessToken");
  const userString = localStorage.getItem("user");

  // Chưa đăng nhập
  if (!accessToken || !userString) {
    return <Navigate to="/login" replace />;
  }

  let user: { role?: string } | null = null;

  try {
    user = JSON.parse(userString);
  } catch {
    localStorage.removeItem("user");
    localStorage.removeItem("accessToken");
    return <Navigate to="/login" replace />;
  }

  const role = String(user?.role || "").toLowerCase();

  // Không có quyền vào nhóm route này
  if (!allowedRoles.includes(role as "admin" | "advisor")) {
    // Nếu là advisor lỡ vào route chỉ dành cho admin thì đẩy về dashboard
    if (role === "advisor") {
      return <Navigate to="/admindashboard" replace />;
    }
    return <Navigate to="/chat" replace />;
  }

  return <Outlet />;
}
