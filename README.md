# Cổng thông tin & Tư vấn tuyển sinh AI – Trường Đại học Nguyễn Trãi

Hệ thống gồm Cổng thông tin & Tư vấn tuyển sinh cho thí sinh/khách truy cập và khu vực quản trị/tư vấn viên (RBAC), hỗ trợ hỏi đáp có truy xuất ngữ cảnh từ kho tài liệu tuyển sinh PDF kèm nguồn trích dẫn.

## Thông tin sinh viên thực hiện
- Họ và tên: Nguyễn Mạnh Tuấn
- Mã sinh viên: 2310900110 — Lớp: K23CNT2
- Trường: Đại học Nguyễn Trãi

## Công nghệ & Phiên bản đã kiểm chứng
- Runtime / Package Manager: Node.js `v24.14.1`, npm `11.11.0`, Git `2.51.0.windows.1`, Postman `11.90.0`
- Frontend: React `^19.2.8`, Vite `^8.3.0`, Tailwind CSS `^4.3.3`
- Backend API: Express `^5.2.1` (entry hiện tại: `backend/sever.js`, port `3011`)
- Cơ sở dữ liệu: MongoDB `8.0.40-patch-1d3ae863dea` (database `auth_api`, hỗ trợ MongoDB Atlas / local)
- AI / Truy xuất ngữ cảnh (môi trường cục bộ): Ollama `0.40.8` (`qwen2:1.5b`, `nomic-embed-text`)

## Cấu trúc thư mục
- `backend/`: Express API (`sever.js`, `src/controllers`, `src/middleware`, `src/models`, `src/routes`, `data/`, `.env.example`)
- `frontend/`: Giao diện React + Vite (`src/layouts`, `src/pages`, `src/contexts`, `src/hooks`, bản build `dist/`)
- `README.md`: Giới thiệu dự án và hướng dẫn chạy cục bộ
- `DEPLOY.md`: Hướng dẫn build, triển khai và kiểm thử sau deploy

## Chạy môi trường phát triển (Local)
1. Chuẩn bị biến môi trường: sao chép `backend/.env.example` thành `backend/.env` và điền thông tin kết nối MongoDB, khóa xác thực và cấu hình dịch vụ AI/embedding. Không đưa `.env` thật vào gói nộp.
2. Khởi động dịch vụ AI cục bộ (nếu chạy local):
   ```powershell
   ollama pull qwen2:1.5b
   ollama pull nomic-embed-text
   ```
3. Chạy Backend (port `3011`):
   ```powershell
   cd E:\doantotnghiep\DATN\backend
   npm install
   npm run dev
   ```
4. Chạy Frontend (ở terminal khác, Vite dev `http://localhost:5173/`):
   ```powershell
   cd E:\doantotnghiep\DATN\frontend
   npm install
   npm run dev
   ```

## Tài liệu triển khai
Xem chi tiết quy trình build và triển khai tại `DEPLOY.md`.
