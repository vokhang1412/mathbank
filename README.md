# Math Bank

Math Bank là ứng dụng quản lý câu hỏi Toán chạy hoàn toàn local. Frontend sử dụng Vue + Vite, backend là Express API lưu dữ liệu vào `questions.json`.

## Tính năng chính

- Tạo, sửa, xóa câu hỏi
- Lọc theo lớp, chương, dạng câu hỏi
- Hỗ trợ LaTeX trong nội dung câu hỏi
- Lưu ảnh minh họa dạng data URL để dùng offline

## Yêu cầu

- Node.js LTS (kèm npm)
- npm install; npm --prefix frontend install

## Chạy nhanh (Windows)

1. Mở file `START_MATH_BANK.bat`.
2. Truy cập http://localhost:5173.
3. Giữ 2 cửa sổ terminal mở trong quá trình sử dụng.

## Chạy thủ công

### Backend

```bash
npm install
npm start
```

Backend chạy tại http://localhost:3000.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend chạy tại http://localhost:5173.

## Biến môi trường

Frontend đọc `VITE_API_URL` để gọi API. Mặc định là `http://localhost:3000/api/questions`.

Nếu cần đổi, tạo file `frontend/.env`:

```env
VITE_API_URL=http://localhost:3000/api/questions
```

## Dữ liệu

- Dữ liệu được lưu tại `questions.json` ở thư mục gốc.
- File này sẽ được tạo tự động nếu chưa tồn tại.

## Sự cố thường gặp

- Port 3000 hoặc 5173 đang được sử dụng: tắt tiến trình đang chiếm port hoặc chạy `npx kill-port 3000` / `npx kill-port 5173`.
- Nếu mở lại batch file, hãy đóng các terminal cũ để tránh trùng port.
