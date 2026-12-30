# Hướng dẫn Deploy – Hệ thống Tư vấn tuyển sinh AI (NTU)

- Sinh viên thực hiện: Nguyễn Mạnh Tuấn (MSSV: 2310900110 — Lớp: K23CNT2)
- Phạm vi mã nguồn: `backend/` (Express API, `sever.js`, port `3011`) và `frontend/` (React + Vite, xuất bản tĩnh `dist/`)

## 1. Chuẩn bị môi trường
- Node.js `v24.14.1`, npm `11.11.0`, Git `2.51.0.windows.1`, Postman `11.90.0`
- MongoDB `8.0.40-patch-1d3ae863dea` (database `auth_api` trên MongoDB Atlas hoặc máy chủ nội bộ)
- Ollama `0.40.8` (nếu dùng mô hình cục bộ): `qwen2:1.5b` và `nomic-embed-text`

## 2. Cấu hình biến môi trường
- Backend (`backend/.env`): tạo từ `backend/.env.example`, khai báo `MONGO_URI`, `PORT=3011`, `CORS_ORIGIN` (nếu cần mở rộng ngoài `http://localhost:5173` và `http://localhost:4173`), khóa JWT/RBAC và cấu hình SMTP/dịch vụ AI. Không đóng gói file `.env` chứa thông tin nhạy cảm vào bản nộp.
- Frontend: cấu hình biến trỏ API (nếu có) trước khi chạy lệnh build.

## 3. Build & kiểm tra Frontend (`dist/`)
```powershell
cd E:\doantotnghiep\DATN\frontend
npm install
npm run build
npm run preview
